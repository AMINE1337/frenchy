import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyProgress, type ProgressState } from "../lib/storage";
import {
  QUEST_GIVERS, STREET_BUILDINGS, STREET_PLACES, questForDay, streetWorldState,
} from "../lib/street-world";

const state = (patch: Partial<ProgressState> = {}): ProgressState => ({ ...emptyProgress, ...patch });
const LATIN = /[A-Za-z]/;

describe("street world places", () => {
  it("seven places on a winding road, pure Darija names and lines", () => {
    expect(STREET_PLACES).toHaveLength(7);
    expect(STREET_PLACES.map((p) => p.id)).toEqual(
      ["houma", "cafe-marche", "metro", "travail", "banque", "amis", "paris"]);
    for (const p of STREET_PLACES) {
      expect(LATIN.test(p.nameDarija), p.nameDarija).toBe(false);
      expect(LATIN.test(p.lineDarija), p.lineDarija).toBe(false);
      expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(100);
      expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(100);
    }
    // winding: x direction changes along the road, y climbs overall
    const xs = STREET_PLACES.map((p) => p.x);
    expect(xs[1]).toBeGreaterThan(xs[0]);
    expect(xs[4]).toBeLessThan(xs[3]);
    expect(STREET_PLACES[6].y).toBeLessThan(STREET_PLACES[0].y);
  });

  it("fresh learner stands in الحومة, the rest is fog", () => {
    const w = streetWorldState(state());
    expect(w.current.place.id).toBe("houma");
    expect(w.current.status).toBe("current");
    expect(w.next?.place.id).toBe("cafe-marche");
    expect(w.places.filter((p) => p.status === "locked")).toHaveLength(6);
    expect(w.doneCount).toBe(0);
  });

  it("exactly one current place, done places coloured behind", () => {
    const seen = Array.from({ length: 60 }, (_, i) => `p${i}`);
    const w = streetWorldState(state({ streetSeen: seen }));
    expect(w.places.filter((p) => p.status === "current")).toHaveLength(1);
    expect(w.doneCount).toBeGreaterThan(0);
    expect(w.currentIndex).toBe(w.doneCount);
    expect(w.pct).toBe(Math.round((w.doneCount / 7) * 100));
  });

  it("quest giver rotates by day, deterministic, pure Darija line", () => {
    expect(questForDay("2026-12-22")).toEqual(questForDay("2026-12-22"));
    const givers = new Set(
      Array.from({ length: 14 }, (_, i) => questForDay(`2026-12-${10 + i}`).giver));
    expect(givers.size).toBeGreaterThan(1);
    for (const g of QUEST_GIVERS) {
      const q = questForDay("2026-12-22");
      expect(q.rewardXp).toBe(30);
      expect(LATIN.test(q.line.darija)).toBe(false);
      void g;
    }
  });

  it("six buildings, pure Darija, library first", () => {
    expect(STREET_BUILDINGS.map((b) => b.id)).toEqual(
      ["library", "market", "cafe", "school", "arena", "post"]);
    for (const b of STREET_BUILDINGS) {
      expect(LATIN.test(b.nameDarija), b.nameDarija).toBe(false);
      expect(LATIN.test(b.insideDarija), b.insideDarija).toBe(false);
    }
  });
});

describe("street world presentation is wired", () => {
  const street = readFileSync("components/Street.tsx", "utf8");
  const world = readFileSync("components/StreetWorld.tsx", "utf8");
  const method = readFileSync("components/StreetMethod.tsx", "utf8");
  const css = readFileSync("app/globals.css", "utf8");

  it("home is a scene + quest + buildings, not segmented panels", () => {
    for (const s of ["StreetScene", "QuestCard", "BuildingsGrid", "StreetHud"]) {
      expect(street, s).toContain(s);
    }
    expect(world).toContain("ابدا حصة اليوم");
    expect(street).not.toContain('hub === "today"');
    expect(street).not.toContain("groupRow");
    // every old destination still reachable behind a door
    for (const view of ["book", "season", "stories", "deep", "category", "simulations",
      "dialogues", "register-map", "quick", "right-level", "fast", "missions", "path", "session"]) {
      expect(street, view).toContain(`name: "${view}"`);
    }
  });

  it("scene has fog, traveller, character bubble; no emoji clutter", () => {
    for (const s of ["street-fog", "street-traveller", "SoulFox", "CharacterFace", "anim-node-pulse"]) {
      expect(world, s).toContain(s);
    }
    expect(world).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    expect(street.slice(street.indexOf("home: a living game world"))).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });

  it("lesson flow is a journey with celebration and reward scene", () => {
    for (const s of ["JourneyStops", "Celebration", "RewardScene", "CompanionReaction"]) {
      expect(method, s).toContain(s);
    }
  });

  it("animations respect reduced motion", () => {
    expect(css).toContain(".street-particle");
    const reduced = css.slice(css.lastIndexOf("prefers-reduced-motion"));
    expect(reduced).toContain(".street-node");
    expect(reduced).toContain(".street-particle");
  });
});
