[Back to the documentation index](README.md)

# Recipes

Each recipe assumes this client:

```typescript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: process.env.RXRESUME_URL ?? "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});
```

- [Back up every resume](#back-up-every-resume)
- [Download a PDF](#download-a-pdf)
- [Import a JSON Resume file](#import-a-json-resume-file)
- [Duplicate and lock a resume](#duplicate-and-lock-a-resume)
- [Delete with a way back](#delete-with-a-way-back)
- [Retry failed requests](#retry-failed-requests)
- [Call an endpoint the SDK does not wrap](#call-an-endpoint-the-sdk-does-not-wrap)

## Back up every resume

Save each resume as JSON. `list()` may return summaries, so fetch each one by ID.

```typescript
import { mkdir, writeFile } from "node:fs/promises";

await mkdir("backup", { recursive: true });

for (const { id } of await client.resumes.list()) {
  const resume = await client.resumes.get(id);
  await writeFile(`backup/${id}.json`, JSON.stringify(resume, null, 2));
}
```

## Download a PDF

```typescript
import { writeFile } from "node:fs/promises";

const pdf = await client.resumes.downloadPdf("resume-id");
await writeFile("resume.pdf", pdf);
```

PDF rendering can be slow. If it times out, create the client with a higher `timeout`.

## Import a JSON Resume file

```typescript
import { readFile } from "node:fs/promises";
import { fromJsonResume, validateJsonResume } from "reactive-resume-api-client-js";

const source = JSON.parse(await readFile("resume.json", "utf8"));
const { valid, errors } = validateJsonResume(source);
if (!valid) throw new Error(errors.join("\n"));

const { basics, sections } = fromJsonResume(source);
await client.resumes.importResume({ title: "Imported resume", basics, sections });
```

Dates and some sections are not converted. See the [field mapping](json-resume-and-testing.md#field-mapping).

## Duplicate and lock a resume

Keep a frozen copy of the version you sent to an employer.

```typescript
const copy = await client.resumes.duplicate("resume-id", "Sent to Acme", "sent-to-acme");
await client.resumes.lock(copy.id, true);
```

## Delete with a way back

`resumes.delete()` deletes right away. Moving a document to the trash lets you restore it for 30 days.

```typescript
await client.documents.trash("resume", "resume-id");
await client.documents.restore("resume-id", "resume");
```

The argument order differs: `trash` takes the type first, `restore` and `purge` take the ID first.

## Retry failed requests

Pass your own `fetch`. This one retries `GET` requests that return 429 or a 5xx status, up to three attempts.

```typescript
const retryingFetch: typeof fetch = async (input, init) => {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(input, init);
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || init?.method !== "GET" || attempt === 3) return response;
    await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
  }
};

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
  fetch: retryingFetch,
});
```

The client's `timeout` covers all attempts together, not each one.

## Call an endpoint the SDK does not wrap

`request` and `requestBinary` add authentication and map errors for any path.

```typescript
const result = await client.request<Record<string, unknown>>("/api/openapi/your/endpoint", {
  method: "POST",
  params: { page: 1 }, // appended to the query string
  body: { name: "value" }, // sent as JSON
  timeout: 5_000,
});
```

An absolute URL also works, and it receives your credentials too. Only pass URLs you trust.
