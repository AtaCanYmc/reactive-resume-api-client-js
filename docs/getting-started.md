[Back to the documentation index](README.md)

# Getting started

## 1. Install

```bash
npm install reactive-resume-api-client-js
```

Node.js 20.12 or later is required. Type declarations are included.

## 2. Get an API key

In Reactive Resume, open **Settings, API Keys** and create a key. On the hosted service, that page is <https://rxresu.me/dashboard/settings/api-keys>.

Keep the key out of source control. This guide reads it from an environment variable:

```bash
export RXRESUME_API_KEY="your-api-key"
```

## 3. Make a request

Save this as `list.mjs`:

```javascript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});

const resumes = await client.resumes.list();
console.log(resumes.map((resume) => resume.name));
```

```bash
node list.mjs
```

For a self-hosted instance, set `baseUrl` to its address, for example `http://localhost:3000`. Leave out the `/api` part. The client adds it.

## Authentication

| You have | Pass | Header sent |
| :--- | :--- | :--- |
| An API key | `apiKey: "key"` | `x-api-key: key` |
| A bearer token | `token: "token"` | `Authorization: Bearer token` |

If you pass both, `apiKey` wins. To change credentials on an existing client, call `client.setApiKey(key)` or `client.setToken(token)`. Each one removes the other header.

## Handle errors

Any response outside the 2xx range throws. So do timeouts and network failures.

```typescript
import {
  NotFoundError,
  ReactiveResumeAPIError,
  ReactiveResumeError,
} from "reactive-resume-api-client-js";

try {
  await client.resumes.get("resume-id");
} catch (error) {
  if (error instanceof NotFoundError) {
    console.error("No resume has that ID.");
  } else if (error instanceof ReactiveResumeAPIError) {
    console.error(error.statusCode, error.responseBody);
  } else if (error instanceof ReactiveResumeError) {
    console.error("The request did not reach the server:", error.message);
  } else {
    throw error;
  }
}
```

Check specific classes first, because they extend the general ones. The [error reference](api-reference.md#errors) has the full hierarchy.

The client does not retry failed requests. If you need retries, wrap `fetch` as shown in [Recipes](recipes.md#retry-failed-requests).

## Runtimes

| Runtime | Notes |
| :--- | :--- |
| Node.js 20.12+ | ESM and CommonJS |
| Bun, Deno | Uses the built-in `fetch` |
| Cloudflare Workers | Read the key from the `env` binding, not `process.env` |
| Browsers | The instance must allow cross-origin requests from your page |

Do not put an API key in browser code that other people can load. Anyone who opens the page can read it. Call Reactive Resume from your server instead.

## Fix common problems

| Message | Cause | Fix |
| :--- | :--- | :--- |
| `baseUrl is required to initialize RxResumeClient.` | The option is missing or its environment variable is empty | Pass `baseUrl` |
| `Authentication failed: ...` | The server returned 401 or 403 | Check that the key belongs to this instance and is still active |
| `Resource not found: ...` | The server returned 404 | Check the ID, and that `baseUrl` has no extra path |
| `Network or connection error occurred: ...` | The server is unreachable, the request timed out, or the browser blocked it | Check the address, raise `timeout`, or call from a server |
| `rxresume` prints nothing | Version 1.4.0 was started through an npm bin link | [Run the entry file](cli-and-mcp.md#run-it-from-an-npm-install) or install with Homebrew |

## Next steps

- [Recipes](recipes.md) for complete scripts
- [API reference](api-reference.md) for every method
- [Testing](json-resume-and-testing.md#mockrxresumeclient) without a server
