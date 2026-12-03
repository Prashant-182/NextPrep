# ─── Frontend dev image (Vite dev server) ──────────────
# For the MVP we run Vite in dev mode inside the container for hot reload.
# A production build would use a multi-stage build + Nginx to serve static files.
FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
