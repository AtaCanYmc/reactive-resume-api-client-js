[Back to Documentation Index](README.md)

# API Reference

All API modules are mounted as properties on `RxResumeClient` (also exported as `ReactiveResumeClient`).

## Client Initialization

```typescript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: process.env.RXRESUME_URL || "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
  timeout: 30000,
});
```

### `RxResumeClientOptions`

| Option | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `baseUrl` | `string` | Yes | None | Base URL of the Reactive Resume instance |
| `apiKey` | `string` | No | None | API key sent in `x-api-key` (or `Authorization` if prefixed with `Bearer `) |
| `token` | `string` | No | None | Bearer token sent in `Authorization: Bearer <token>` |
| `timeout` | `number` | No | `30000` | Request timeout in milliseconds |
| `headers` | `Record<string, string>` | No | `{}` | Additional default headers |
| `fetch` | `typeof fetch` | No | `globalThis.fetch` | Custom `fetch` implementation |

### Client Helper Methods

- `client.health(options?)`: Shortcut for `client.system.getHealth(options)`.
- `client.setToken(token)` / `client.set_token(token)`: Sets `Authorization: Bearer <token>` and removes `x-api-key`.
- `client.setApiKey(apiKey)` / `client.set_api_key(apiKey)`: Sets `x-api-key` (or `Authorization` if prefixed with `Bearer `) and clears the other header.
- `client.headers`: Read-only view of active default headers.
- `client.request<T>(path, options?)`: Executes a JSON/text HTTP request with automatic error mapping.
- `client.requestBinary(path, options?)`: Executes an HTTP request and returns `Promise<Uint8Array>`.

Snake_case module aliases are also available: `client.ai_providers`, `client.cover_letters`, and `client.custom_domain`.

---

## Error Hierarchy

| Class | HTTP Status | Extra Properties |
| :--- | :--- | :--- |
| `ReactiveResumeError` | N/A | Base error for network/timeout/client errors |
| `ValidationError` | N/A | Client-side validation error |
| `ReactiveResumeAPIError` | Any non-2xx | `statusCode?: number`, `responseBody?: unknown` |
| `AuthenticationError` | `401`, `403` | Inherits `statusCode`, `responseBody` |
| `NotFoundError` | `404` | Inherits `statusCode`, `responseBody` |

```typescript
import {
  AuthenticationError,
  NotFoundError,
  ReactiveResumeAPIError,
  ReactiveResumeError,
} from "reactive-resume-api-client-js";

try {
  await client.resumes.get("non-existent-id");
} catch (err) {
  if (err instanceof AuthenticationError) {
    console.error("Invalid credentials:", err.statusCode);
  } else if (err instanceof NotFoundError) {
    console.error("Resume not found:", err.message);
  } else if (err instanceof ReactiveResumeAPIError) {
    console.error("API error:", err.statusCode, err.responseBody);
  } else if (err instanceof ReactiveResumeError) {
    console.error("Client or network error:", err.message);
  }
}
```

---

## API Modules

### `client.system`
| Method | Description |
| :--- | :--- |
| `getHealth(options?)` | `GET /api/health` returning `SystemHealth` (`service`, `version`, `status`, `database`, `storage`, `redis`) |

### `client.resumes`
| Method | Description |
| :--- | :--- |
| `list()` | List all resumes for the authenticated user |
| `get(resumeId)` | Get a resume by ID |
| `create(data)` | Create a new resume |
| `importResume(data)` | Import a resume payload |
| `update(resumeId, data)` | Partially update a resume (`PATCH`) |
| `updatePut(resumeId, data)` | Replace a resume (`PUT`) |
| `delete(resumeId)` | Delete a resume |
| `tags()` | List all resume tags |
| `setPassword(resumeId, password)` | Protect a resume with a password |
| `removePassword(resumeId)` | Remove password protection |
| `verifyPassword(resumeId, password)` | Verify a resume password |
| `getPublicResume(username, slug)` | Fetch a public resume by username and slug |
| `getLatestAnalysis(resumeId)` | Get latest ATS/AI analysis for a resume |
| `getVersions(resumeId)` | List saved versions of a resume |
| `duplicate(resumeId, options?)` | Duplicate an existing resume |
| `lock(resumeId, isLocked)` | Lock or unlock a resume |
| `downloadPdf(resumeId)` | Download resume PDF as `Uint8Array` |
| `getStatistics(resumeId)` | Get resume view/download statistics |
| `getDailyStatistics(resumeId, day?)` | Get daily statistics (default `day = 30`) |

### `client.coverLetters`
| Method | Description |
| :--- | :--- |
| `list(params?, options?)` | List standalone cover letters |
| `get(letterId, options?)` | Get a cover letter by ID |
| `create(data, options?)` | Create a new cover letter |
| `update(letterId, data, options?)` | Update a cover letter |
| `delete(letterId, options?)` | Delete a cover letter |
| `export(letterId, format, options?)` | Export cover letter (`Uint8Array`) |

### `client.documents`
| Method | Description |
| :--- | :--- |
| `getCounts(options?)` | Get counts of resumes, cover letters, and trashed items |
| `trash(docType, docId, options?)` | Move a document to trash |
| `restore(docId, docType, options?)` | Restore a document from trash |
| `purge(docId, docType?, options?)` | Permanently delete a document |

### `client.customDomain`
| Method | Description |
| :--- | :--- |
| `get(options?)` | Get configured custom domain |
| `set(hostname, options?)` | Set a custom domain hostname |
| `verify(options?)` | Trigger DNS verification |
| `delete(options?)` | Remove custom domain configuration |

### `client.applications`
| Method | Description |
| :--- | :--- |
| `list()` | List job applications |
| `get(appId)` | Get a job application by ID |
| `create(data)` | Create a job application |
| `delete(appId)` | Delete a job application |
| `listTags()` | List application tags |
| `getPipelineStats()` | Get pipeline stage statistics |
| `bulkImport(items)` | Bulk import job applications |

### `client.files`
| Method | Description |
| :--- | :--- |
| `upload(file, filename, contentType?, options?)` | Upload an asset (avatar, attachment) |
| `delete(filename, options?)` | Delete an uploaded file |

### `client.career`
| Method | Description |
| :--- | :--- |
| `getProfile(options?)` | Get global career profile |
| `updateProfile(data, options?)` | Update global career profile |
| `listFacts(applicationId?, options?)` | List career facts |
| `createFact(factData, options?)` | Create a career fact |
| `deleteFact(factId, options?)` | Delete a career fact |

### `client.auth`
| Method | Description |
| :--- | :--- |
| `listProviders()` | List enabled authentication providers |
| `exportAccount()` | Export full account data |
| `deleteAccount()` | Permanently delete the account |

### `client.statistics`
| Method | Description |
| :--- | :--- |
| `getUsersCount()` | Get total user count |
| `getGithubStars()` | Get GitHub star count |
| `getResumesCount()` | Get total resume count |

### `client.agent`
| Method | Description |
| :--- | :--- |
| `listThreads()` | List AI agent threads |
| `getThread(threadId)` | Get thread details |
| `deleteThread(threadId)` | Delete a thread |
| `createThread(options?)` | Create a new thread |
| `getOrCreateThreadForResume(options?)` | Get or create thread for a resume |
| `sendMessage(threadId, ...)` | Send a message to a thread |
| `archiveThread(threadId, ...)` | Archive a thread |
| `stopRun(threadId, ...)` | Stop an active agent run |
| `resumeMessageStream(threadId)` | Resume an active message stream |
| `createAttachment(options)` | Attach a file or context to a thread |
| `deleteAttachment(attachmentId)` | Delete a thread attachment |
| `revertAction(actionId)` | Revert an agent action |

### `client.aiProviders`
| Method | Description |
| :--- | :--- |
| `list()` | List configured AI providers |
| `create(options)` | Create an AI provider |
| `update(providerId, ...)` | Update an AI provider |
| `delete(providerId)` | Delete an AI provider |
| `test(providerId)` | Test an AI provider connection |

### `client.ai`
| Method | Description |
| :--- | :--- |
| `parsePdf(...)` | Parse a PDF resume using AI |
| `parseDocx(...)` | Parse a DOCX resume using AI |
| `chat(payload)` | Send an AI chat request |
| `analyzeResume(...)` | Run AI analysis on a resume |

### `client.flags`
| Method | Description |
| :--- | :--- |
| `list()` | List server-side feature flags |
