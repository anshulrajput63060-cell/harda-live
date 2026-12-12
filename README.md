# हरदा लाइव · Harda Live

Harda district (Madhya Pradesh) ki hyperlocal news aur community website.
Frontend: React + Vite + TypeScript. Backend: Spring Boot + MySQL.

## Live website

https://anshulrajput63060-cell.github.io/

Ye GitHub Pages par static build hai. Data `frontend/public/data/site-data.json` se aata hai.
Naya data daalne ke liye API chalu karke ye chalayein:

```bash
bun scripts/build-static-data.mjs
bash scripts/build-static-site.sh
```

Phir `frontend/dist` ko `anshulrajput63060-cell.github.io` repo me push karein.

## Local par kaise chalayein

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
