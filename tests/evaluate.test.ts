import { describe, expect, it } from "vitest";
import {
  evaluateAddressAnswer,
  evaluatePronounFlip,
  evaluateRecipientAnswer,
  evaluateWhenAnswer,
  matchesSentence,
  normalize,
} from "../lib/evaluate";

describe("normalize", () => {
  it("strips accents and unifies apostrophes", () => {
    expect(normalize("Je te l’ai envoyée hier !")).toBe("je te l ai envoyee hier");
    expect(normalize("T’as envoyé l’adresse ?")).toBe("t as envoye l adresse");
  });
});

describe("evaluateAddressAnswer", () => {
  it("sent yesterday (passé composé, double pronoun)", () => {
    const r = evaluateAddressAnswer("Oui, je te l’ai envoyée hier.", "sent");
    expect(r.branch).toBe("sent");
    expect(r.meaningReached).toBe(true);
    expect(r.targetUsed).toBe(true);
    expect(r.negated).toBe(false);
  });

  it("sending now (présent)", () => {
    const r = evaluateAddressAnswer("Je te l’envoie là, maintenant.", "sending_now");
    expect(r.branch).toBe("sending_now");
    expect(r.meaningReached).toBe(true);
    expect(r.targetUsed).toBe(true);
  });

  it("will send after work (futur simple)", () => {
    const r = evaluateAddressAnswer("Je te l’enverrai après le boulot.", "will_send");
    expect(r.branch).toBe("will_send");
    expect(r.meaningReached).toBe(true);
    expect(r.targetUsed).toBe(true);
  });

  it("present + future marker reads as a promise", () => {
    expect(evaluateAddressAnswer("Je t’envoie ça ce soir.", "will_send").branch).toBe("will_send");
  });

  it("negation is never counted as sent", () => {
    for (const answer of [
      "Je ne l’ai pas envoyé.",
      "J’ai rien envoyé.",
      "Non, je te l’ai pas encore envoyée.",
      "Pas encore.",
    ]) {
      const r = evaluateAddressAnswer(answer, "sent");
      expect(r.branch, answer).toBe("not_yet");
      expect(r.meaningReached, answer).toBe(false);
      expect(r.negated, answer).toBe(true);
    }
  });

  it("negation is the right meaning when the card says not yet", () => {
    const r = evaluateAddressAnswer("Pas encore, je te l’enverrai ce soir.", "not_yet");
    // "pas encore" wins: it has not been sent yet.
    expect(r.branch).toBe("not_yet");
    expect(r.meaningReached).toBe(true);
  });

  it("wrong tense is detected as a different branch", () => {
    const r = evaluateAddressAnswer("Je te l’enverrai demain.", "sent");
    expect(r.branch).toBe("will_send");
    expect(r.meaningReached).toBe(false);
    expect(r.reason).toBe("wrong_tense");
  });

  it("short answers work: oui / c’est fait", () => {
    expect(evaluateAddressAnswer("Oui, c’est fait.", "sent").meaningReached).toBe(true);
    expect(evaluateAddressAnswer("Oui.", "sent").branch).toBe("sent");
  });

  it("empty and unclear answers", () => {
    expect(evaluateAddressAnswer("", "sent").reason).toBe("empty");
    expect(evaluateAddressAnswer("Euh… le tram ?", "sent").branch).toBe("unclear");
  });
});

describe("evaluatePronounFlip", () => {
  it("full target: Elle me l’envoie.", () => {
    const r = evaluatePronounFlip("Elle me l’envoie.");
    expect(r.meaningReached).toBe(true);
    expect(r.targetUsed).toBe(true);
  });

  it("stepping stone: Elle m’envoie l’adresse.", () => {
    const r = evaluatePronounFlip("Elle m’envoie l’adresse.");
    expect(r.meaningReached).toBe(true);
    expect(r.targetUsed).toBe(false);
    expect(r.steppingStone).toBe(true);
  });

  it("wrong direction is flagged", () => {
    const r = evaluatePronounFlip("Je la lui envoie.");
    expect(r.meaningReached).toBe(false);
    expect(r.wrongDirection).toBe(true);
  });
});

describe("follow-ups", () => {
  it("recipient answer", () => {
    expect(evaluateRecipientAnswer("À Samir. Je te l’envoie aussi.").meaningReached).toBe(true);
    expect(evaluateRecipientAnswer("Euh…").meaningReached).toBe(false);
  });

  it("when answer", () => {
    expect(evaluateWhenAnswer("Vers six heures.").meaningReached).toBe(true);
    expect(evaluateWhenAnswer("Après le boulot.").meaningReached).toBe(true);
    expect(evaluateWhenAnswer("Je sais pas.").meaningReached).toBe(false);
  });
});

describe("matchesSentence (pronoun drill)", () => {
  it("accepts accent/apostrophe variants", () => {
    expect(matchesSentence("j’ai pris le tram", "J’ai pris le tram.")).toBe(true);
    expect(matchesSentence("Nous prenons le tram", "nous prenons le tram")).toBe(true);
    expect(matchesSentence("je prends le bus", "je prends le tram")).toBe(false);
  });
});
