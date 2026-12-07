[English](../../README.md) | [Türkçe](README.tr.md)

# reactive-resume-api-client-js

**Reactive Resume v6.1.1** için TypeScript ve JavaScript SDK, CLI (`rxresume`) ve MCP sunucusu.

Standart `fetch` üzerine kuruludur; ESM ve CommonJS çıktıları, katı TypeScript tipleri, JSON Resume uyumluluğu ve çevrimdışı testler için `MockRxResumeClient` sunar. Node.js 20+, Bun, Deno, Cloudflare Workers ve modern tarayıcılarda çalışır.

![Reactive Resume JS CLI Demo](../../assets/demo.gif)

## Hızlı Başlangıç (Docker)

Etkileşimli demoyu ve API istemcisini Docker ile yerel olarak çalıştırın:

```bash
docker compose up -d
```

Tarayıcınızda `http://localhost:3000` adresini açın. Durdurmak için:

```bash
docker compose down
```

## Kurulum

```bash
npm install reactive-resume-api-client-js
```

```bash
# Diğer paket yöneticileri
pnpm add reactive-resume-api-client-js
yarn add reactive-resume-api-client-js
bun add reactive-resume-api-client-js
```

### Homebrew (CLI)

```bash
brew install AtaCanYmc/tap/rxresume-js
```

### Agent Skill

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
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
const coverLetters = await client.coverLetters.list();
```

## CLI ve MCP Sunucusu

```bash
npx rxresume --help
npx rxresume health
npx rxresume mcp
```

Ortam değişkenleri: `RXRESUME_URL`, `RXRESUME_API_KEY`, `RXRESUME_TOKEN`.

## JSON Resume ve Çevrimdışı Test (`MockRxResumeClient`)

```typescript
import { MockRxResumeClient, fromJsonResume, toJsonResume, validateJsonResume } from "reactive-resume-api-client-js";

const client = new MockRxResumeClient();
const resume = await client.resumes.create({ basics: { name: "Test User" } });
```

## Dökümantasyon

- [Dökümantasyon Dizini](../README.md)
- [API Referansı](../api-reference.md)
- [CLI ve MCP Sunucusu](../cli-and-mcp.md)
- [JSON Resume ve Test](../json-resume-and-testing.md)
- [Agent Skill](../agent-skill.md)

## Geliştirme ve Doğrulama

```bash
npm run typecheck
npm test
npm run build
```

## Lisans

[MIT](../../LICENSE)
