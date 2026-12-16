# Hand-written: uak deploy does not detect Express + Vite-in-web/ (see PMX-001 notes).
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY . .
RUN npm ci --include=dev --no-audit --no-fund && npm run build && npm prune --omit=dev --no-audit --no-fund
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server/dist/index.js"]
