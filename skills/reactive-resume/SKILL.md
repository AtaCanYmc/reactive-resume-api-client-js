---
name: reactive-resume
description: "Use reactive-resume-api-client-js SDK, rxresume CLI, and MCP server to manage Reactive Resume v6.1.1 resumes, cover letters, applications, career facts, and JSON Resume conversions."
---

# reactive-resume

Agent skill for interacting with **Reactive Resume v6.1.1** via `reactive-resume-api-client-js`.

## Quick Start

### 1. Environment Variables
- `RXRESUME_URL`: Base URL (default `http://localhost:3000` or `https://rxresu.me`)
- `RXRESUME_API_KEY`: API key (`x-api-key` header)
- `RXRESUME_TOKEN`: Bearer token (`Authorization` header)

### 2. CLI Commands
```bash
npx rxresume health
npx rxresume resumes list
npx rxresume resumes get <id>
npx rxresume resumes create "Senior Engineer"
npx rxresume cover-letters list
npx rxresume documents counts
npx rxresume career facts
```

### 3. MCP Server
```bash
npx rxresume mcp
```
Tools: `health_check`, `list_resumes`, `get_resume`, `create_resume`, `list_cover_letters`, `create_cover_letter`, `get_document_counts`, `list_career_facts`.

### 4. TypeScript SDK
```typescript
import { RxResumeClient, MockRxResumeClient } from "reactive-resume-api-client-js";
```
