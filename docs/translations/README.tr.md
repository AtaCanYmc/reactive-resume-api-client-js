[English](../../README.md) | [Türkçe](README.tr.md)

# reactive-resume-api-client-js

**Reactive Resume v6.1.1** için TypeScript ve JavaScript SDK, CLI (`rxresume`) ve MCP sunucusu.

Standart `fetch` üzerine kuruludur; ESM ve CommonJS çıktıları, katı TypeScript tipleri, JSON Resume uyumluluğu ve çevrimdışı testler için `MockRxResumeClient` sunar. Node.js 20+, Bun, Deno, Cloudflare Workers ve modern tarayıcılarda çalışır.

## Kurulum

```bash
npm install reactive-resume-api-client-js
```

### Homebrew (CLI)

```bash
brew install AtaCanYmc/tap/rxresume-js
```

### Docker

```bash
docker compose up -d
```

## Hızlı Başlangıç (SDK)

```typescript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: process.env.RXRESUME_URL || "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});

const health = await client.health();
const resumes = await client.resumes.list();
```

## CLI ve MCP Sunucusu

```bash
npx rxresume --help
npx rxresume health
npx rxresume mcp
```

## Lisans

[MIT](../../LICENSE)
