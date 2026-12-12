# हरदा लाइव · Harda Live

**Website yahan khulti hai: https://anshulrajput63060-cell.github.io/**

[![Harda Live website](docs/preview.png)](https://anshulrajput63060-cell.github.io/)

Harda district (Madhya Pradesh) ki hyperlocal news aur community website.
Frontend: React + Vite + TypeScript. Backend: Spring Boot + MySQL.

## Kahan chal rahi hai

| Jagah | Link | Kya chalta hai |
| --- | --- | --- |
| GitHub Pages (live) | https://anshulrajput63060-cell.github.io/ | Sirf website. Demo data. Admin nahi chalta. |
| Tumhara computer | http://localhost:5173 | Website + admin panel, poora data. |
| Ashtayi public link | `start-public-link.cmd` | Tumhare computer se chalta hai. Computer band = link band. |

GitHub wali site internet par rehti hai. Baaki do jagah tumhare computer se chalti hain.

## Roz site chalana

`C:\Users\DELL\Desktop\ProgramingAnshul\harda-live` me `start-site.cmd` par double click karo.
API aur website dono chalu ho jayenge. Browser khud khulega.

## GitHub wali site update karna

1. `start-site.cmd` chalao.
2. Admin panel (`http://localhost:5173/admin/login`) se nayi khabrein jodo.
3. `publish-site.cmd` par double click karo.
4. 3-5 minute baad https://anshulrajput63060-cell.github.io/ par nayi khabrein dikhengi.

Publish script ye karta hai:

```bash
bun scripts/build-static-data.mjs   # API se data ka snapshot
bash scripts/build-static-site.sh   # static build
# phir frontend/dist ko anshulrajput63060-cell.github.io repo me push
```

## Developer ke liye local setup

```bash
# 1. API (H2 dev database, port 8080)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 2. Website (port 5173)
cd frontend
bun install
bun run dev
```

Website: http://localhost:5173
Admin: http://localhost:5173/admin/login

## Admin login

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | admin@hardalive.in | Admin@12345 |
| Editor | editor@hardalive.in | Editor@12345 |

Pehli baar login karne ke baad password badal dein.

## Production (MySQL)

`backend/.env.example` me `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` set karein, phir:

```bash
cd backend && mvn spring-boot:run
```

Database schema: `backend/src/main/resources/db/schema.sql`

## Demo data

Shuru ka content demo hai. Admin panel se use badal dein ya hatayein.
Band karna ho to `SEED_DEMO=false` set karein.
