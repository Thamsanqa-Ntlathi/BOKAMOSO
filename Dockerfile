# BOKAMOSO Guide & verified-data API — Node.js 24 production image
FROM node:24-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build:server-snapshot

FROM node:24-slim AS runtime
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8787
WORKDIR /app
COPY --from=builder /app/server/index.mjs /app/server/app.mjs /app/server/guide-core.mjs /app/server/
COPY --from=builder /app/server/data/verified-snapshot.json /app/server/data/verified-snapshot.json
COPY --from=builder /app/server/dist/admissions.mjs /app/server/dist/admissions.mjs
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "server/index.mjs"]
