[Back to the documentation index](README.md)

# JSON Resume and testing

## JSON Resume

[JSON Resume](https://jsonresume.org/schema/) is an open format that many resume tools read and write.

| Function | Description |
| :--- | :--- |
| `fromJsonResume(jsonResume)` | Convert JSON Resume to Reactive Resume `ResumeData` |
| `toJsonResume(resume)` | Convert a `Resume` or `ResumeData` to JSON Resume |
| `validateJsonResume(data)` | Return `{ valid, errors }` |

```typescript
import { fromJsonResume, toJsonResume, validateJsonResume } from "reactive-resume-api-client-js";

const data = fromJsonResume({
  basics: { name: "Ada Lovelace", label: "Mathematician", email: "ada@example.com" },
  work: [{ name: "Analytical Engine", position: "Programmer" }],
});

const exported = toJsonResume(data);
const { valid, errors } = validateJsonResume(exported);
```

`validateJsonResume` checks structure only: that `basics` is an object, that its email looks like an email, and that list fields are arrays. It is not a full JSON Schema validator.

### Field mapping

| JSON Resume | Reactive Resume | Import | Export |
| :--- | :--- | :---: | :---: |
| `basics` | `basics`, `summary` | Yes | Yes |
| `basics.profiles` | `sections.profiles` | Yes | Yes |
| `work` | `sections.experience` | Yes | Yes |
| `education` | `sections.education` | Yes | Yes |
| `skills` | `sections.skills` | Yes | Yes |
| `projects` | `sections.projects` | Yes | Yes |
| `languages` | `sections.languages` | No | Yes |
| `awards` | `sections.awards` | No | Yes |
| `certificates` | `sections.certifications` | No | Yes |
| `publications` | `sections.publications` | No | Yes |
| `volunteer` | `sections.volunteer` | No | Yes |
| `interests` | `sections.interests` | No | Yes |
| `references` | `sections.references` | No | Yes |

A round trip loses some data:

- **Dates** are not converted in either direction.
- **`highlights`** and `courses` lists are dropped.
- **`location`** becomes a single string. The address is used, or the city if there is no address.
- **Skill levels** import as the skill's description, so exporting does not restore them.
- **Images** and work and project URLs import but are not exported.

Keep the original file if you need these fields.

## `MockRxResumeClient`

`MockRxResumeClient` extends `RxResumeClient` and stores documents in memory. Pass it to any code that takes a client.

```typescript
import { describe, expect, it } from "vitest";
import { MockRxResumeClient, type RxResumeClient } from "reactive-resume-api-client-js";

async function countDocuments(client: RxResumeClient) {
  const { resumes, coverLetters } = await client.documents.getCounts();
  return resumes + coverLetters;
}

describe("countDocuments", () => {
  it("adds resumes and cover letters", async () => {
    const client = new MockRxResumeClient();
    await client.resumes.create({ title: "Platform Engineer" });
    await client.coverLetters.create({ title: "Letter to Acme" });

    expect(await countDocuments(client)).toBe(2);
  });
});
```

### What it simulates

| Module | Methods |
| :--- | :--- |
| `system` | `getHealth`, always `ok` with version `6.1.1-mock` |
| `resumes` | `list`, `get`, `create`, `update`, `delete` |
| `coverLetters` | `list`, `get`, `create`, `update`, `delete` |
| `documents` | `getCounts`, `trash`, `restore`, `purge` |

Know these differences from a real server:

- **Other methods still use the network.** They call `http://localhost:3000`, or the address you pass to the constructor.
- **Missing documents throw a plain `Error`**, not `NotFoundError`.
- **Trashed documents** still appear in `list()` and in the document counts.
- **Resume names** come from `basics.name`, not `title`. Without it, the name is `Untitled Resume`.
- **IDs are predictable.** The first resume is `mock-resume-1`. Resumes and cover letters share one counter.

To test error handling or other modules, give a normal client a fake `fetch`:

```typescript
import { NotFoundError, RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "http://test.local",
  fetch: async () => Response.json({ message: "Not found" }, { status: 404 }),
});

await expect(client.resumes.get("missing")).rejects.toBeInstanceOf(NotFoundError);
```
