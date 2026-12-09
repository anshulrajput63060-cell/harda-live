# Deployment guide

## 1. Docker Compose (recommended for a single VPS)

```bash
cp backend/.env.example .env      # root .env for compose variables
docker compose up --build -d
docker compose logs -f api
```

Services:

| Service | Port | Notes |
| --- | --- | --- |
| `db` | 3306 | MySQL 8.4, utf8mb4, `schema.sql` applied on first boot, named volume `mysql-data` |
| `api` | 8080 | Spring Boot JAR, uploads on named volume `uploads` |
| `web` | 5173 → 80 | Nginx serving the built SPA and proxying nothing (API called directly) |

Before the first run set at least:

```bash
DB_PASSWORD=<strong-password>
MYSQL_ROOT_PASSWORD=<another-strong-password>
JWT_SECRET=<64+ random characters>
CORS_ORIGINS=https://yourdomain.example
SITE_URL=https://yourdomain.example
VITE_API_URL=https://api.yourdomain.example/api
VITE_SITE_URL=https://yourdomain.example
```

Generate a secret: `openssl rand -base64 48`.

## 2. Manual deployment (without Docker)

### Backend
```bash
cd backend
mvn clean package -DskipTests
JAVA_HOME=/path/to/jdk17 java -jar target/harda-live-api-1.0.0.jar
```
Run behind Nginx/systemd. Provide env vars via systemd `EnvironmentFile` — do not hardcode secrets.

### Frontend
```bash
cd frontend
VITE_API_URL=https://api.yourdomain.example/api bun run build
# copy dist/ to /var/www/harda-live
```
Nginx config for the SPA lives in `frontend/nginx.conf` (history fallback + asset caching + gzip).

## 3. Reverse proxy (Nginx sample)

```nginx
server {
    listen 443 ssl http2;
    server_name hardalive.example;

    root /var/www/harda-live;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    location /uploads/ {
        proxy_pass http://127.0.0.1:8080/uploads/;
    }
    location /api/ {
        proxy_pass http://127.0.0.1:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 6m;
    }
}
```

## 4. Database

- Production: apply `backend/src/main/resources/db/schema.sql` once, then set `JPA_DDL_AUTO=validate`.
- Create a dedicated MySQL user with rights only on `harda_live`.
- Schedule `mysqldump` backups and test restores.
- Character set must be `utf8mb4` for correct Hindi storage.

## 5. First-run hardening checklist

1. Log in as `admin@hardalive.in` and **change the password and email**.
2. Create individual editor/reporter accounts; never share the super admin.
3. Set `JWT_SECRET`, `DB_PASSWORD`, `CORS_ORIGINS` and `SITE_URL`.
4. Replace demo articles, doctors, events and ads from the admin panel.
5. Upload the real logo/favicon in **Settings**.
6. Put the site behind HTTPS and set HSTS at the proxy.
7. Remove or restrict direct access to `/h2-console` (dev profile only).
8. Configure log rotation for `api` logs and uploads backup.
9. Verify `/api/public/sitemap.xml`, `robots`-friendly routes and social preview images.
10. Add monitoring/uptime checks for `/api/public/settings`.

## 6. Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `SERVER_PORT` | 8080 | API port |
| `DB_URL` | localhost MySQL | JDBC URL |
| `DB_USERNAME` / `DB_PASSWORD` | root / root | MySQL credentials |
| `JWT_SECRET` | dev value | HMAC secret, **must** be changed |
| `JWT_EXPIRATION_HOURS` | 12 | Token lifetime |
| `CORS_ORIGINS` | localhost origins | Comma-separated allowed origins |
| `UPLOAD_DIR` / `UPLOAD_PUBLIC_URL` | `./uploads` / `/uploads` | Media storage |
| `SEED_DEMO` | true | Seed fictional demo content |
| `SITE_URL` | http://localhost:5173 | Used by XML sitemap |
| `JPA_DDL_AUTO` | update | `validate` in production |
