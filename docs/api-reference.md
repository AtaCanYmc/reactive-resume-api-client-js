# API Reference

All API modules are accessible as properties on `RxResumeClient`.

```typescript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});
```

## Modules

- **`client.system` / `client.health()`**: `getHealth()` — Calls `GET /api/health` and returns `SystemHealth` (service, version, database, storage, redis).
- **`client.resumes`**: `list()`, `get(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `import(data)`, `downloadPdf(id)`, `lock(id)`, `unlock(id)`.
- **`client.coverLetters`**: `list(params?)`, `get(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `export(id, format)`.
- **`client.documents`**: `getCounts()`, `trash(docType, docId)`, `restore(docId, docType)`, `purge(docId, docType)`.
- **`client.customDomain`**: `get()`, `set(hostname)`, `verify()`, `delete()`.
- **`client.applications`**: `list()`, `get(id)`, `create(data)`, `update(id, data)`, `delete(id)`.
- **`client.files`**: `upload(file, filename, contentType)`, `delete(filename)`.
- **`client.career`**: `getProfile()`, `updateProfile(data)`, `listFacts(applicationId?)`, `createFact(data)`, `deleteFact(id)`.
- **`client.auth`**: `listProviders()`, `exportAccount()`, `deleteAccount()`.
- **`client.statistics`**: `getOverview()`, `getUsersCount()`, `getResumesCount()`.
- **`client.agent`**: `listThreads()`, `createThread()`, `getThread(id)`, `deleteThread(id)`.
- **`client.aiProviders`**: `list()`, `create(data)`, `update(id, data)`, `delete(id)`, `test(id)`.
- **`client.ai`**: `parsePdf()`, `parseDocx()`, `chat()`, `analyzeResume()`.
- **`client.flags`**: `list()`.
