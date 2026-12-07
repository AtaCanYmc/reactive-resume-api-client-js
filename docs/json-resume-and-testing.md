# JSON Resume & Offline Testing

## JSON Resume Interoperability

Convert between Reactive Resume `ResumeData` and the standard [JSON Resume](https://jsonresume.org/schema/) schema:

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

---

## Offline Testing with `MockRxResumeClient`

`MockRxResumeClient` extends `RxResumeClient` with in-memory implementations of `system`, `resumes`, `coverLetters`, and `documents`:

```typescript
import { MockRxResumeClient } from "reactive-resume-api-client-js";

const client = new MockRxResumeClient();
const health = await client.health();
const resume = await client.resumes.create({ basics: { name: "Test" } });
```
