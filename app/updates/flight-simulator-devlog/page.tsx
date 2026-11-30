import type { Metadata } from "next";
import { JournalShell } from "../../components/JournalShell";
import { flightDevlog } from "../flight-simulator";

export const metadata: Metadata = {
  title: flightDevlog.title,
  description: flightDevlog.summary,
};

export default function FlightSimulatorDevlog() {
  return (
    <JournalShell eyebrow="NOV 30, 2026 · DEVLOG" title={flightDevlog.title}>
      <article className="journal-card">
        <p><strong>Playable prototype · In development</strong></p>
        <p>{flightDevlog.summary}</p>
        <figure style={{ margin: "1.5rem 0" }}>
          <video controls playsInline preload="metadata" poster={flightDevlog.poster}
            src={flightDevlog.video} aria-label="Spawn Flight Simulator development footage"
            style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: "#151c26" }}>
            <a href={flightDevlog.video}>Watch the development clip</a>
          </video>
          <figcaption>From the in-game runway to the map tools behind the prototype.</figcaption>
        </figure>
        <h2>Why start at Meigs?</h2>
        <p>Meigs Field puts a small trainer, a short runway, and the Chicago lakefront in the same view. Take off and the city is right there. It makes for a satisfying first flight without asking you to learn a whole flight simulator first.</p>
        <h2>From map to cockpit</h2>
        <p>The prototype uses OpenStreetMap data to build Chicago. The clip shows both sides of that work: what the runway looks like from behind the plane and how the map looks while building the world.</p>
        <h2>What I’m testing next</h2>
        <p>I want the first circuit to feel good end to end: rolling down the runway, getting airborne, finding your way back, and lining up for a landing. Flight handling and the first-time experience are still in progress.</p>
        <p><a href={flightDevlog.play}>Try the current build on Spawn ↗</a></p>
      </article>
    </JournalShell>
  );
}
