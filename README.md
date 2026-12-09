# हरदा लाइव · Harda Live

A complete hyperlocal news & community platform for **Harda district, Madhya Pradesh** — inspired by the
information architecture of hardalive.com but rebuilt with original branding, a modern newsroom design,
a React SPA and a secured Spring Boot API.

> **Demo content notice:** all seeded stories, doctors, events and phone numbers are fictional placeholders
> created for this project. Replace them from the admin panel before going live. `SEED_DEMO=false` disables
> the demo seed entirely.

---

## 1. What is included

| Area | Delivered |
| --- | --- |
| Public site | Homepage (hero, breaking ticker, latest, trending, announcements, categories, events, sports, doctors, gallery, videos, popular, newsletter, ads), Harda News, category pages, search, article page (reading progress, font size, share, bookmark, print, comments, report error, related, prev/next), Activities, Event detail, Sports, Doctor directory + profiles + appointment enquiry, Bookmarks, About, Contact, Submit News, Advertise, FAQ, Sitemap, Privacy, Terms, Disclaimer, DMCA, 404 |
| Admin panel | Login (JWT), dashboard with charts, article list/editor (draft, publish, schedule, SEO, tags, gallery, video, highlights), categories, media library with uploads, doctors, events, users & roles, advertisements, enquiries (contact / submissions / appointments), comment moderation, website settings |
| Backend | Spring Boot 3.2, Spring Security + JWT, BCrypt(12), JPA/Hibernate, MySQL, validation, RBAC, rate limiting, audit log, scheduled publishing, XML sitemap, page-view analytics |
| Frontend tech | React 18, Vite 5, TypeScript, Tailwind CSS, shadcn-style UI (Radix primitives + CVA), React Router, Axios, React Hook Form + Zod, Lucide icons, Recharts, Sonner |
| Extras | Dark/light mode, Hindi/English UI switch, global search, bookmarking, bottom mobile navigation, dynamic SEO meta + Open Graph + NewsArticle JSON-LD, code splitting, lazy images, Docker + docker-compose |

---

## 2. Project structure

```
.
├── frontend/                 React + Vite + TypeScript SPA
│   ├── src/
│   │   ├── admin/            Admin dashboard screens
│   │   ├── components/       UI primitives, layout, news cards, home sections
│   │   ├── context/          Theme, language, auth, bookmarks
│   │   ├── hooks/            useApi data-fetching hook
│   │   ├── lib/              Axios client, formatting, i18n, SEO helpers
│   │   ├── pages/            Public pages
│   │   └── types/            Shared API types
│   ├── public/images/        Original generated imagery + placeholder
│   ├── Dockerfile / nginx.conf
│   └── .env.example
├── backend/                  Spring Boot REST API (Java 17, Maven)
│   ├── src/main/java/com/hardalive/
│   │   ├── common/           API envelope, paging, errors, slugs, roles
│   │   ├── config/           Seeder, scheduler, static uploads
│   │   ├── domain/           JPA entities
│   │   ├── dto/              Request/response records
│   │   ├── repo/             Spring Data repositories
│   │   ├── security/         JWT filter, rate limit, CORS, RBAC
│   │   ├── service/          Business logic
│   │   └── web/              REST controllers
│   ├── src/main/resources/
│   │   ├── application.yml       Production/MySQL configuration
│   │   ├── application-dev.yml   Local profile using H2 (no MySQL needed)
│   │   └── db/schema.sql         Full MySQL DDL, indexes and foreign keys
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml        MySQL + API + Nginx web
└── docs/API.md, docs/DEPLOYMENT.md
```

---

## 3. Quick start (local development)

### Prerequisites
- Node.js 20+ **or** Bun (the project was built with Bun 1.4)
- Java 17 and Maven 3.9+
- MySQL 8 *(optional for the first run — the `dev` profile uses H2)*

### 3.1 Backend

```bash
cd backend
cp .env.example .env          # optional for the dev profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

The API starts on **http://localhost:8080**. The `dev` profile stores data in `backend/data/` using H2 in
MySQL compatibility mode, so you can explore everything without installing MySQL. Tables and the demo seed
are created automatically.

### 3.2 Frontend

```bash
cd frontend
cp .env.example .env
bun install        # or: npm install
bun run dev        # or: npm run dev
```

Open **http://127.0.0.1:5173**. Vite proxies `/api` to `http://127.0.0.1:8080`, so no CORS setup is needed
in development.

### 3.3 Initial Super Admin

```
URL:      http://127.0.0.1:5173/admin/login
Email:    admin@hardalive.in
Password: Admin@12345
```

An editor account (`editor@hardalive.in` / `Editor@12345`) is also created for demonstration.
**Change both passwords immediately** from *Admin → Users* after the first login, and override
`JWT_SECRET` before any non-local deployment.

---

## 4. Using MySQL instead of H2

1. Create the database (or let `schema.sql` do it):
   ```sql
   CREATE DATABASE harda_live CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Configure environment variables (see `backend/.env.example`):
   ```bash
   DB_URL="jdbc:mysql://localhost:3306/harda_live?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata&characterEncoding=utf8"
   DB_USERNAME=harda_live
   DB_PASSWORD=your-password
   ```
3. Run the default profile:
   ```bash
   cd backend && mvn spring-boot:run
   ```
   `JPA_DDL_AUTO=update` (default) creates/updates tables. For production run `db/schema.sql` once and set
   `JPA_DDL_AUTO=validate`.

The full schema with foreign keys, indexes and join tables is in
[`backend/src/main/resources/db/schema.sql`](backend/src/main/resources/db/schema.sql).

---

## 5. API overview

All responses use one envelope:

```json
{ "success": true, "message": null, "data": { } }
```

Paged endpoints return:

```json
{ "content": [], "page": 0, "size": 9, "totalElements": 0, "totalPages": 0, "last": true }
```

Key public endpoints (see [docs/API.md](docs/API.md) for the full list):

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/public/home` | Aggregated homepage payload |
| GET | `/api/public/articles` | List/filter/sort/paginate, search, `ids` for bookmarks |
| GET | `/api/public/articles/{slug}` | Article detail (+related, prev/next, view count) |
| GET | `/api/public/events` / `/{slug}` | Activities |
| GET | `/api/public/doctors` / `/{slug}` | Verified doctor directory |
| GET | `/api/public/search?q=` | Global search across news, events, doctors |
| POST | `/api/public/contact` · `/submissions` · `/appointments` · `/newsletter` | Community submissions |
| POST | `/api/auth/login` | JWT login |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/account/bookmarks` | Saved articles |

Admin endpoints live under `/api/admin/**` and require a Bearer token.

---

## 6. Security notes

- Stateless JWT auth; tokens expire after `JWT_EXPIRATION_HOURS` (default 12).
- Passwords hashed with **BCrypt strength 12**; never returned by any API.
- Role-based access control: `SUPER_ADMIN`, `ADMIN`, `EDITOR`, `REPORTER`, `CONTRIBUTOR`
  (permissions are stored in `permissions` / `role_permissions`).
- Every admin route is authenticated; user and settings routes require `ADMIN`/`SUPER_ADMIN`.
- Bean Validation on all write payloads; file uploads restricted to image MIME types and 5 MB.
- CORS restricted to `CORS_ORIGINS`; no credentials/cookies used cross-origin.
- Rate limiting on login and public write endpoints (15 requests/minute/IP).
- Audit log written on article create/update/status/delete.
- Errors are returned in a generic envelope; stack traces and DB details are never exposed.
- Uploaded files are served from `/uploads/**` outside the application classpath.

For production: use HTTPS, a long random `JWT_SECRET`, a non-root database user, backups, and ideally
Redis/gateway-backed rate limiting when running more than one instance.

---

## 7. Quality checks performed

- `frontend`: TypeScript project build + Vite production build (`bun run build`) — passing.
- `backend`: `mvn -DskipTests compile` — passing; Spring Boot starts on port 8080 with the `dev` profile (H2 in MySQL mode) and seeds demo data.
- API smoke checks on the running dev server: `GET /api/public/home`, `/categories`, `/articles`, `/articles/{slug}`, `/events/{slug}`, `/doctors`, `/sitemap.xml`, `POST /api/auth/login`, and `GET /api/admin/dashboard` with a JWT (unauthenticated admin requests return 401, unknown paths return 404).
- Browser check against the live API: homepage, article detail and the admin sign-in → dashboard flow render real seeded data.
- Not verified locally: MySQL itself (no server available in the build environment) and Docker Compose; the production profile and `db/schema.sql` target MySQL 8.

Responsive behaviour is mobile-first; the site was built with Tailwind breakpoints for Android/iPhone,
tablet, laptop and desktop, including a sticky bottom navigation on small screens.

---

## 8. Scripts

| Location | Command | Purpose |
| --- | --- | --- |
| frontend | `bun run dev` | Vite dev server (127.0.0.1:5173) |
| frontend | `bun run build` | Type-check + production bundle |
| frontend | `bun run preview` | Serve production bundle |
| backend | `mvn spring-boot:run -Dspring-boot.run.profiles=dev` | Local API (H2) |
| backend | `mvn spring-boot:run` | API against MySQL |
| backend | `mvn -DskipTests package` | Build runnable JAR |
| root | `docker compose up --build` | MySQL + API + frontend |

---

## 9. Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Docker, environment variables, reverse proxy and the
production checklist.

## 10. Licence & attribution

Original code and branding for this project. All imagery in `frontend/public/images` was generated for this
project; replace it with your own licensed photography before launch. Hindi font families (Mukta, Noto Serif
Devanagari) and Inter are loaded from Google Fonts under the SIL Open Font License.
