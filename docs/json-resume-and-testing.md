[Back to Documentation Index](README.md)

# JSON Resume & Offline Testing

## JSON Resume Interoperability

`reactive-resume-api-client-js` exports three utilities for converting and validating against the standard [JSON Resume](https://jsonresume.org/schema/) v1.0.0 schema:

- `validateJsonResume(data: unknown): { valid: boolean; errors: string[] }`
- `toJsonResume(resume: Resume | ResumeData): JsonResume`
- `fromJsonResume(jsonResume: JsonResume): ResumeData`

### Example

```typescript
import { validateJsonResume, toJsonResume, fromJsonResume } from "reactive-resume-api-client-js";

const data = fromJsonResume({
  basics: {
    name: "Ada Lovelace",
    label: "Mathematician",
    email: "ada@example.com",
  },
  work: [{ name: "Analytical Engine", position: "Lead" }],
});

const exported = toJsonResume(data);
const { valid, errors } = validateJsonResume(exported);
```

### Section Mapping

| JSON Resume Field | Reactive Resume `ResumeData` Path | Notes |
| :--- | :--- | :--- |
| `basics` | `basics` & `summary` | Maps `name`, `label` (to `headline`), `email`, `phone`, `url`, `location`, `image`, `summary` |
| `basics.profiles` | `sections.profiles.items` | Maps `network`, `username`, `url` |
| `work` | `sections.experience.items` | Maps `name` (to `company`), `position`, `summary`, `location` |
| `education` | `sections.education.items` | Maps `institution`, `area`, `studyType`, `score` |
| `skills` | `sections.skills.items` | Maps `name`, `level`, `keywords` |
| `projects` | `sections.projects.items` | Maps `name`, `description`, `keywords`, `url` |
| `languages` | `sections.languages.items` | Exported by `toJsonResume` (`language`, `fluency`) |
| `awards` | `sections.awards.items` | Exported by `toJsonResume` (`title`, `awarder`, `summary`) |
| `certificates` | `sections.certifications.items` | Exported by `toJsonResume` (`name`, `issuer`) |
| `publications` | `sections.publications.items` | Exported by `toJsonResume` (`name`, `publisher`, `summary`) |
| `volunteer` | `sections.volunteer.items` | Exported by `toJsonResume` (`organization`, `position`, `summary`) |
| `interests` | `sections.interests.items` | Exported by `toJsonResume` (`name`, `keywords`) |
| `references` | `sections.references.items` | Exported by `toJsonResume` (`name`, `reference`) |

---

## Offline Testing with `MockRxResumeClient`

`MockRxResumeClient` extends `RxResumeClient` with in-memory implementations of:
- `system.getHealth()` (returns `status: "ok"`, `version: "6.1.1-mock"`, and `up` statuses for `database`, `storage`, and `redis`)
- `resumes` (`list`, `get`, `create`, `update`, `delete`)
- `coverLetters` (`list`, `get`, `create`, `update`, `delete`)
- `documents` (`getCounts`, `trash`, `restore`, `purge`)

### Vitest Example

```typescript
import { describe, it, expect } from "vitest";
import { MockRxResumeClient } from "reactive-resume-api-client-js";

describe("resume workflow", () => {
  it("creates and counts documents offline", async () => {
    const client = new MockRxResumeClient();
    const health = await client.health();
    expect(health.status).toBe("ok");

    const resume = await client.resumes.create({ basics: { name: "Test User" } });
    const counts = await client.documents.getCounts();
    expect(counts.resumes).toBe(1);
    expect(resume.id).toBe("mock-resume-1");
  });
});
```
