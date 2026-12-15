import test from 'node:test';
import assert from 'node:assert/strict';
import { getGamePageTheme, isThemeMedia } from '../worker/game-page-theme.ts';
const make=(id,kind='image',caption='')=>({id,kind,caption});
const getUrl=row=>'/media/'+row.id;
test('builds a typed theme without mistaking screenshots for branded art',()=>{
  const media=[make('ordinary-0001'),make('theme-hero-serif-d6ad62-211413-title'),make('theme-wordmark-game-a'),make('theme-avatar-game-a'),make('theme-logo-game-a')];
  const theme=getGamePageTheme(media,getUrl);
  assert.equal(theme.hero,getUrl(media[1]));
  assert.equal(theme.wordmark,getUrl(media[2]));
  assert.equal(theme.avatar,getUrl(media[3]));
  assert.equal(theme.logo,getUrl(media[4]));
  assert.deepEqual([theme.font,theme.accent,theme.background],['serif','#d6ad62','#211413']);
  assert.deepEqual(media.filter(x=>!isThemeMedia(x.id)).map(x=>x.id),['ordinary-0001']);
});
test('pairs posters by both aspect and group, dedupes IDs and ignores wrong media types',()=>{
  const media=[make('theme-hero-wrong','video'),make('theme-clip-wide-02-game','video','Trailer scene'),make('theme-clip-wide-02-dupe','video'),make('theme-clip-tall-02-game','video'),make('theme-poster-wide-02-game'),make('theme-poster-tall-03-game'),make('theme-clip-wide-03-wrong-type')];
  const theme=getGamePageTheme(media,getUrl);
  assert.equal(theme.hero,undefined);
  assert.deepEqual(theme.clips.map(c=>[c.group,c.aspect,c.title,c.poster]),[['02','wide','Trailer scene',getUrl(media[4])],['02','tall','Clip 2',undefined]]);
});
test('old titles get no theme; invalid styles are ignored without losing art',()=>{
  assert.equal(getGamePageTheme([make('screenshot')],getUrl),undefined);
  assert.equal(getGamePageTheme([make('theme-hero-serif-red-211413-test')],getUrl).font,undefined);
  assert.equal(getGamePageTheme([make('theme-hero-serif-red-211413-test')],getUrl).hero,'/media/theme-hero-serif-red-211413-test');
});
