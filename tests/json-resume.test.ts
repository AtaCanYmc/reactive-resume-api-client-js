import { describe, it, expect } from "vitest";
import { validateJsonResume, toJsonResume, fromJsonResume } from "../src/index.js";

describe("JSON Resume Interoperability", () => {
  it("validates valid and invalid JSON Resume objects", () => {
    expect(validateJsonResume({ basics: { name: "Ada", email: "ada@example.com" }, work: [] }).valid).toBe(true);
    expect(validateJsonResume({ basics: { email: "bad-email" } }).valid).toBe(false);
    expect(validateJsonResume("not-an-object").valid).toBe(false);
  });

  it("converts between JSON Resume and Reactive Resume ResumeData", () => {
    const jr = {
      basics: {
        name: "Ada Lovelace",
        label: "Mathematician",
        email: "ada@example.com",
        summary: "Pioneer of computing",
      },
      work: [{ name: "Analytical Engine", position: "Lead", summary: "Wrote first algorithm" }],
      skills: [{ name: "Math", level: "Expert", keywords: ["Logic"] }],
    };

    const resumeData = fromJsonResume(jr);
    const roundTrip = toJsonResume(resumeData);
    expect(roundTrip.basics?.name).toBe("Ada Lovelace");
    expect(roundTrip.basics?.email).toBe("ada@example.com");
    expect(roundTrip.work).toHaveLength(1);
    expect(roundTrip.skills).toHaveLength(1);
  });
});
