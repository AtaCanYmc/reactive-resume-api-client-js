[Back to the documentation index](README.md)

# API reference

[Client options](#client-options) | [Client methods](#client-methods) | [Request options](#request-options) | [Errors](#errors)

**Documents:** [resumes](#clientresumes), [coverLetters](#clientcoverletters), [documents](#clientdocuments), [files](#clientfiles)<br>
**Job search:** [applications](#clientapplications), [career](#clientcareer)<br>
**AI:** [agent](#clientagent), [aiProviders](#clientaiproviders), [ai](#clientai)<br>
**Instance:** [auth](#clientauth), [customDomain](#clientcustomdomain), [system](#clientsystem), [statistics](#clientstatistics), [flags](#clientflags)

Every method returns a promise unless noted. Types such as `Resume` and `CoverLetter` are exported from the package.

## Client options

```typescript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
  timeout: 30_000,
});
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `baseUrl` | `string` | Required | Address of the Reactive Resume instance. Trailing slashes are removed |
| `apiKey` | `string` | None | Sent as `x-api-key`. A value that starts with `Bearer ` is sent as `Authorization` instead |
| `token` | `string` | None | Sent as `Authorization: Bearer <token>`. Ignored when `apiKey` is set |
| `timeout` | `number` | `30000` | Request timeout in milliseconds |
| `headers` | `Record<string, string>` | `{}` | Extra headers for every request |
| `fetch` | `typeof fetch` | `globalThis.fetch` | Replacement `fetch`, for retries, proxies, or tests |

`ReactiveResumeClient` is an alias of `RxResumeClient`.

## Client methods

| Member | Description |
| :--- | :--- |
| `health(options?)` | Shortcut for `system.getHealth(options)` |
| `setApiKey(apiKey)` | Switch to an API key and remove the bearer token. Not async |
| `setToken(token)` | Switch to a bearer token and remove the API key. Not async |
| `headers` | Current default headers, read-only |
| `request<T>(path, options?)` | Send a request to any path. Returns parsed JSON, or `Uint8Array` when the response is not JSON |
| `requestBinary(path, options?)` | Send a request and return the body as `Uint8Array` |

A `204` response resolves to `undefined`.

For parity with the Python SDK, these snake_case aliases exist: `set_api_key`, `set_token`, `ai_providers`, `cover_letters`, and `custom_domain`.

## Request options

`request`, `requestBinary`, and methods with an `options` parameter accept:

| Option | Type | Description |
| :--- | :--- | :--- |
| `timeout` | `number` | Override the client timeout for this request |
| `headers` | `Record<string, string>` | Extra headers for this request. They override client headers |
| `params` | `Record<string, string \| number \| boolean \| null \| undefined>` | Query parameters. `null` and `undefined` are skipped |
| `method` | `string` | HTTP method. Only for `request` and `requestBinary` |
| `body` | `unknown` | Objects are sent as JSON. Strings, `FormData`, `Blob`, `ArrayBuffer`, and `Uint8Array` are sent as they are |

## Errors

```text
Error
└── ReactiveResumeError            network failure or timeout
    ├── ValidationError            exported for your own checks, never thrown by the client
    └── ReactiveResumeAPIError     any other response outside 2xx
        ├── AuthenticationError    401 or 403
        └── NotFoundError          404
```

`ReactiveResumeAPIError` and its subclasses add:

| Property | Type | Description |
| :--- | :--- | :--- |
| `statusCode` | `number \| undefined` | HTTP status |
| `responseBody` | `unknown` | Parsed JSON body, or text if the body is not JSON |

Creating a client without `baseUrl` throws a plain `Error`. See [Handle errors](getting-started.md#handle-errors) for an example.

## `client.resumes`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `list()` | `Resume[]` | List your resumes |
| `get(resumeId)` | `Resume` | Get one resume |
| `create(data)` | `Resume` | Create a resume. `data.title` is required |
| `importResume(data)` | `Resume` | Import a resume from the same shape as `create` |
| `update(resumeId, data)` | `Resume` | Change the given fields (`PATCH`) |
| `updatePut(resumeId, data)` | `Resume` | Replace the resume (`PUT`) |
| `delete(resumeId)` | `void` | Delete a resume. To keep a way back, use [`documents.trash`](#clientdocuments) |
| `duplicate(resumeId, name, slug, tags?)` | `Resume` | Copy a resume under a new name and slug |
| `lock(resumeId, isLocked)` | `void` | Lock or unlock a resume |
| `downloadPdf(resumeId)` | `Uint8Array` | Download the PDF |
| `getPdfUrl(resumeId)` | `string` | Build the PDF URL. Not async, sends no request |
| `tags()` | `string[]` | List resume tags |
| `getVersions(resumeId)` | `Record<string, unknown>[]` | List saved versions |
| `getLatestAnalysis(resumeId)` | `Record<string, unknown>` | Get the most recent AI analysis |
| `getStatistics(resumeId)` | `ResumeStats` | Get views and downloads |
| `getDailyStatistics(resumeId, day?)` | `ResumeStats` | Get daily statistics. `day` defaults to `30` |
| `getPublicResume(username, slug)` | `Resume` | Get a public resume |
| `setPassword(resumeId, password)` | `void` | Require a password |
| `verifyPassword(resumeId, password)` | `boolean` | Check a password |
| `removePassword(resumeId)` | `void` | Remove the password |

## `client.coverLetters`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `list({ limit?, offset? }?, options?)` | `CoverLetter[]` | List cover letters |
| `get(letterId, options?)` | `CoverLetter` | Get one cover letter |
| `create(data, options?)` | `CoverLetter` | Create a cover letter. `data.title` is required |
| `update(letterId, data, options?)` | `CoverLetter` | Change the given fields |
| `delete(letterId, options?)` | `void` | Delete a cover letter |
| `export(letterId, format?, options?)` | `ArrayBuffer` | Export as `pdf` (default), `docx`, `markdown`, or `json` |

## `client.documents`

`docType` is `"resume"` or `"cover-letter"`. It defaults to `"resume"` in `restore` and `purge`.

| Method | Returns | Description |
| :--- | :--- | :--- |
| `getCounts(options?)` | `DocumentCounts` | Count resumes, cover letters, and trashed documents |
| `trash(docType, docId, options?)` | `void` | Move a document to the trash for 30 days |
| `restore(docId, docType?, options?)` | `void` | Restore a document from the trash |
| `purge(docId, docType?, options?)` | `void` | Delete a document permanently |

## `client.files`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `upload(file, filename?, contentType?, options?)` | `UploadedFile` | Upload a `Blob`, `Uint8Array`, or `ArrayBuffer`. Defaults to `picture.png` and `image/png` |
| `delete(filename, options?)` | `void` | Delete a file by name or storage path |

## `client.applications`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `list()` | `Application[]` | List job applications |
| `get(appId)` | `Application` | Get one application |
| `create(data)` | `Application` | Add an application. `company` and `position` are required |
| `delete(appId)` | `void` | Delete an application |
| `listTags()` | `string[]` | List application tags |
| `getPipelineStats()` | `Record<string, unknown>` | Get statistics by pipeline stage |
| `bulkImport(items)` | `Record<string, unknown>` | Import several applications |

## `client.career`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `getProfile(options?)` | `CareerProfile` | Get your career profile |
| `updateProfile(data, options?)` | `CareerProfile` | Update your career profile |
| `listFacts(applicationId?, options?)` | `CareerFact[]` | List career facts, optionally for one application |
| `createFact(data, options?)` | `CareerFact` | Add a fact. `data.content` is required |
| `deleteFact(factId, options?)` | `void` | Delete a fact |

## `client.agent`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `listThreads()` | `AgentThread[]` | List threads |
| `getThread(threadId)` | `AgentThread` | Get one thread |
| `createThread(options?)` | `AgentThread` | Start a thread |
| `getOrCreateThreadForResume(options?)` | `AgentThread` | Get a resume's thread, or start one |
| `archiveThread(threadId, options?)` | `Record<string, unknown>` | Archive a thread |
| `deleteThread(threadId)` | `void` | Delete a thread |
| `sendMessage(threadId, message, attachmentIds?)` | `Record<string, unknown>` | Send a message |
| `stopRun(threadId, partialMessage?)` | `Record<string, unknown>` | Stop the active run |
| `resumeMessageStream(threadId)` | `unknown` | Fetch the active message stream. The response is buffered, not streamed |
| `createAttachment(options)` | `Record<string, unknown>` | Attach a file to a thread |
| `deleteAttachment(attachmentId)` | `void` | Delete an attachment |
| `revertAction(actionId)` | `Record<string, unknown>` | Undo a change the agent made |

## `client.aiProviders`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `list()` | `AiProvider[]` | List configured providers |
| `create({ label, model, apiKey, baseURL? })` | `AiProvider` | Add a provider |
| `update(providerId, data)` | `AiProvider` | Change a provider |
| `delete(providerId)` | `void` | Remove a provider |
| `test(providerId)` | `boolean` | Test the connection |

## `client.ai`

These methods need the ID of a [configured provider](#clientaiproviders).

| Method | Returns | Description |
| :--- | :--- | :--- |
| `parsePdf(fileName, fileData, providerId)` | `Record<string, unknown>` | Extract resume data from a PDF. `fileData` is a Base64 string |
| `parseDocx(fileName, fileData, providerId)` | `Record<string, unknown>` | Extract resume data from a DOCX file. `fileData` is a Base64 string |
| `chat(payload)` | `Record<string, unknown>` | Ask the AI to change a resume |
| `analyzeResume(resumeId, providerId)` | `Record<string, unknown>` | Analyze a resume and save the result |

## `client.auth`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `listProviders()` | `string[]` | List enabled sign-in providers |
| `exportAccount()` | `Record<string, unknown>` | Export all account data |
| `deleteAccount()` | `void` | Delete the account permanently |

## `client.customDomain`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `get(options?)` | `CustomDomain` | Get the configured domain |
| `set(hostname, options?)` | `CustomDomain` | Set the domain |
| `verify(options?)` | `CustomDomainVerifyResult` | Check the DNS records |
| `delete(options?)` | `void` | Remove the domain |

## `client.system`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `getHealth(options?)` | `SystemHealth` | Get the version, uptime, and state of the database, storage, and Redis |

## `client.statistics`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `getUsersCount()` | `unknown` | Count users on the instance |
| `getResumesCount()` | `unknown` | Count resumes on the instance |
| `getGithubStars()` | `unknown` | Get the Reactive Resume star count |

## `client.flags`

| Method | Returns | Description |
| :--- | :--- | :--- |
| `list()` | `Record<string, unknown>` | List server feature flags |
