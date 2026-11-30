FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY server.mjs ./
ENV HOST=0.0.0.0
CMD ["node", "server.mjs"]
