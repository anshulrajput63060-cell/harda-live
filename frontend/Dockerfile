# ---- Build stage ----
FROM oven/bun:1 AS build
WORKDIR /app
ARG VITE_API_URL=http://localhost:8080/api
ARG VITE_SITE_URL=http://localhost:5173
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SITE_URL=$VITE_SITE_URL
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile || bun install
COPY . .
RUN bun run build

# ---- Runtime stage ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
