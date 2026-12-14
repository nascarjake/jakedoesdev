import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const source = readFileSync(new URL("../worker/games-api.ts", import.meta.url), "utf8");
const sql = source.split("export const REORDER_GAMES_SQL = `")[1].split("`;")[0];
const newRank = source.match(/sort_order = CASE WHEN \? THEN \((SELECT COALESCE\(MIN\(sort_order\), 1\)-1 FROM games WHERE published = 1 AND archived_at IS NULL)\)/)[1];
function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE games (id TEXT PRIMARY KEY, sort_order INTEGER, version INTEGER, published INTEGER, archived_at TEXT);
    INSERT INTO games VALUES ('one',0,2,1,NULL),('two',5,3,1,NULL),('draft',-50,1,0,NULL),('archive',-40,1,1,'old')`);
  const list = () => db.prepare("SELECT id,sort_order,version FROM games WHERE published=1 AND archived_at IS NULL ORDER BY sort_order").all().map(Object.values);
  const order = (...entries) => db.prepare(sql).run(JSON.stringify(entries.map(([id,version])=>({id,version}))));
  return { db, list, order };
}
test("moves the entire live shelf atomically and leaves drafts untouched", () => {
  const { db, list, order } = fixture();
  assert.equal(order(["two",3],["one",2]).changes,2);
  assert.deepEqual(list(),[["two",0,4],["one",10,3]]);
  assert.equal(db.prepare("SELECT sort_order FROM games WHERE id='draft'").get().sort_order,-50);
});
test("refuses a stale or incomplete shelf without partial writes", () => {
  const { list, order } = fixture();
  const baseline=list();
  assert.equal(order(["two",3],["one",1]).changes,0);
  assert.equal(order(["two",3]).changes,0);
  assert.deepEqual(list(),baseline);
});
test("new releases go before the first published game, not a draft or archive", () => {
  const { db } = fixture();
  assert.equal(Object.values(db.prepare(newRank).get())[0],-1);
  db.exec("INSERT INTO games VALUES ('new',-1,1,1,NULL)");
  assert.equal(Object.values(db.prepare(newRank).get())[0],-2);
});
