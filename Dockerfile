# ==========================================
# Stage 1: Build Client SDK & Prepare Demo
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies needed for build
COPY package*.json tsconfig.json tsup.config.ts ./
RUN npm ci

# Copy source and demo assets
COPY src/ ./src/
COPY demo/ ./demo/

# Build SDK and copy bundle into demo/web/vendor
RUN npm run build:demo

# Bundle express into the demo server so the runtime image needs no node_modules
RUN npx esbuild demo/backend/server.ts --bundle --platform=node --target=node22 --format=esm \
  --banner:js="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" \
  --outfile=demo/backend/server.js --allow-overwrite

# ==========================================
# Stage 2: Minimal Production Runner
# ==========================================
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000

# package.json marks the demo's .js files as ES modules
COPY --chown=node:node --from=builder /app/package.json ./package.json

# Copy demo directory (contains demo/backend and demo/web with compiled vendor bundle)
COPY --chown=node:node --from=builder /app/demo ./demo

# Run as unprivileged node user
USER node

# Expose unified demo port
EXPOSE 3000

# Health check using native Node.js fetch
HEALTHCHECK --interval=20s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:' + (process.env.PORT || 3000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start the unified demo server (serves both REST API and Web GUI)
CMD ["node", "demo/backend/server.js"]
