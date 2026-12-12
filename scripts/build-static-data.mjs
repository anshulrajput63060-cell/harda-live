// Copies public data from the running API into a JSON file so the site can be
// served as a static build (GitHub Pages) without the Spring Boot backend.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const API = process.env.API_BASE || "http://127.0.0.1:8080/api";
const OUT = path.resolve("frontend/public/data/site-data.json");

async function get(url) {
  const res = await fetch(`${API}${url}`);
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  const body = await res.json();
  return body.data;
}

const settings = await get("/public/settings");
const categories = await get("/public/categories");
const specialisations = await get("/public/specialisations");
const home = await get("/public/home");
const breaking = await get("/public/articles/breaking?limit=6");

const articlePage = await get("/public/articles?size=300&sort=latest");
const articles = articlePage.content || [];

const doctorPage = await get("/public/doctors?size=200");
const doctors = doctorPage.content || [];

const eventPage = await get("/public/events?size=200&status=all");
const events = eventPage.content || [];

const articleDetails = {};
for (const article of articles) {
  articleDetails[article.slug] = await get(`/public/articles/${encodeURIComponent(article.slug)}`);
}

const doctorDetails = {};
for (const doctor of doctors) {
  doctorDetails[doctor.slug] = await get(`/public/doctors/${encodeURIComponent(doctor.slug)}`);
}

const eventDetails = {};
for (const event of events) {
  eventDetails[event.slug] = await get(`/public/events/${encodeURIComponent(event.slug)}`);
}

const payload = {
  generatedAt: new Date().toISOString(),
  settings,
  categories,
  specialisations,
  home,
  breaking,
  articles,
  doctors,
  events,
  articleDetails,
  doctorDetails,
  eventDetails,
};

await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(payload));
console.log(
  `wrote ${OUT}: ${articles.length} articles, ${doctors.length} doctors, ${events.length} events`,
);
