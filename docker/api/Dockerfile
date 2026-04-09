FROM node:24-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci && npm cache clean --force

COPY backend/ .
RUN npm run build && npm prune --omit=dev

EXPOSE 3000

CMD ["node", "dist/index.js"]
