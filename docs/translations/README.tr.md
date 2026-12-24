<p align="center">
  <a href="https://atacanymc.com.tr/reactive-resume-api-client-js/"><img src="../../assets/banner.png" alt="TypeScript için Reactive Resume: SDK, CLI ve MCP sunucusu" width="100%" /></a>
</p>

<h1 align="center">reactive-resume-api-client-js</h1>

<p align="center">
  <a href="https://rxresu.me">Reactive Resume</a> v6.1.1 için resmi olmayan TypeScript SDK, <code>rxresume</code> CLI ve MCP sunucusu.
</p>

<p align="center">
  <a href="https://atacanymc.com.tr/reactive-resume-api-client-js/">Web sitesi</a> |
  <a href="../getting-started.md">Başlangıç</a> |
  <a href="../api-reference.md">API referansı</a> |
  <a href="https://atacanymc.com.tr/reactive-resume-api-client-js/workbench.html">Workbench</a> |
  <a href="../../README.md">English</a>
</p>

---

```typescript
import { writeFile } from "node:fs/promises";
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});

for (const resume of await client.resumes.list()) {
  await writeFile(`${resume.slug}.pdf`, await client.resumes.downloadPdf(resume.id));
}
```

- **Tipli istemci.** 14 modül; özgeçmişleri, ön yazıları, iş başvurularını, kariyer bilgilerini, yapay zekâ özelliklerini ve sunucu yönetimini kapsar.
- **`fetch` üzerinde çalışır.** İstemci paketi başka paket içe aktarmaz. ESM ve CommonJS olarak Node.js 20.12+, Bun, Deno, Cloudflare Workers ve tarayıcılarda çalışır.
- **Tipli hatalar.** Başarısız istekler, durum kodu ve yanıt gövdesiyle birlikte `AuthenticationError`, `NotFoundError` veya `ReactiveResumeAPIError` fırlatır.
- **Çevrimdışı test edilir.** `MockRxResumeClient` verileri bellekte tutar, birim testleri için sunucu gerekmez.
- **Taşınabilir veri.** [JSON Resume](https://jsonresume.org/schema/) biçimine ve bu biçimden dönüştürür.

Kılavuzlar İngilizcedir.

## Kurulum

```bash
npm install reactive-resume-api-client-js
```

`pnpm add`, `yarn add` ve `bun add` da kullanılabilir. Komut satırını kurmadan çalıştırmak için:

```bash
npx -y reactive-resume-api-client-js --help
```

Kalıcı bir `rxresume` komutu için npm veya Homebrew ile kurun:

```bash
npm install -g reactive-resume-api-client-js
# veya
brew install AtaCanYmc/tap/rxresume-js
```

## CLI kullanımı

```bash
rxresume setup              # adresi ve API anahtarını .env dosyasına kaydeder
rxresume health             # sunucuyu ve bağımlılıklarını denetler
rxresume resumes list       # özgeçmişleri JSON olarak yazdırır
rxresume documents counts   # özgeçmişleri, ön yazıları ve çöp kutusunu sayar
```

Kalıcı kurulum yapmadıysanız `rxresume` yerine `npx -y reactive-resume-api-client-js` yazın.

## Yapay zekâ asistanı bağlama

`rxresume mcp`, stdio üzerinden dokuz [Model Context Protocol](https://modelcontextprotocol.io) aracı sunar. MCP istemcinizin yapılandırmasına ekleyin:

```json
{
  "mcpServers": {
    "reactive-resume": {
      "command": "npx",
      "args": ["-y", "reactive-resume-api-client-js", "mcp"],
      "env": {
        "RXRESUME_URL": "https://rxresu.me",
        "RXRESUME_API_KEY": "your-api-key"
      }
    }
  }
}
```

Kod asistanları için [agent skill](../agent-skill.md) de kurulabilir:

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
```

## Sunucusuz test

```typescript
import { MockRxResumeClient } from "reactive-resume-api-client-js";

const client = new MockRxResumeClient();

await client.resumes.create({ title: "Platform Engineer" });
const counts = await client.documents.getCounts();
// { resumes: 1, coverLetters: 0, trashed: 0 }
```

## JSON Resume dönüşümü

```typescript
import { fromJsonResume, toJsonResume, validateJsonResume } from "reactive-resume-api-client-js";

const data = fromJsonResume({
  basics: { name: "Ada Lovelace", email: "ada@example.com" },
  work: [{ name: "Analytical Engine", position: "Programmer" }],
});

const { valid, errors } = validateJsonResume(toJsonResume(data));
```

Tarihler dahil bazı alanlar aktarılmaz. Ayrıntılar için [alan eşlemesine](../json-resume-and-testing.md#field-mapping) bakın.

## Mimari

![Uygulamalar, CLI ve MCP istemcileri RxResumeClient üzerinden Reactive Resume API'sine istek gönderir](../../assets/architecture.svg)

## Demoyu çalıştırma

```bash
docker compose up -d
```

`http://localhost:3000` adresini açın. Durdurmak için `docker compose down` çalıştırın.

## Dokümantasyon

| Kılavuz | İçerik |
| :--- | :--- |
| [Başlangıç](../getting-started.md) | Kurulum, kimlik doğrulama, ilk istek ve sık görülen hatalar |
| [Tarifler](../recipes.md) | Yedekleme, PDF indirme, JSON Resume içe aktarma |
| [API referansı](../api-reference.md) | İstemci seçenekleri, hatalar ve tüm yöntemler |
| [CLI ve MCP sunucusu](../cli-and-mcp.md) | Komutlar, ayarlar ve MCP araçları |
| [JSON Resume ve test](../json-resume-and-testing.md) | Alan eşlemesi ve mock istemcinin davranışı |
| [Agent skill](../agent-skill.md) | Kod asistanları için talimatlar |

## Katkı

```bash
npm install
npm run typecheck && npm test && npm run build
```

Pull request açmadan önce [CONTRIBUTING.md](../../CONTRIBUTING.md) dosyasını okuyun.

## Lisans

[MIT](../../LICENSE). Bu bir topluluk projesidir, Reactive Resume ile resmi bir bağı yoktur.
