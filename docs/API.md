# API reference

Base URL: `http://localhost:8080/api`

Every response is wrapped:

```json
{ "success": true, "message": "optional", "data": ... }
```

Errors use the same shape with `success: false` and an HTTP status (400 validation, 401 auth, 403 role,
404 not found, 409 conflict, 429 rate limited, 500 unexpected).

Paged endpoints return `PageResponse`:
`{ content, page, size, totalElements, totalPages, last }`.

Authenticated requests: `Authorization: Bearer <jwt>`.

---

## Auth

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` | Returns `{ token, user: { id, name, email, role, avatarUrl } }`. Rate limited. |
| GET | `/auth/me` | – | Current user summary. |

## Public content

| Method | Path | Query | Description |
| --- | --- | --- | --- |
| GET | `/public/home` | – | Homepage bundle: breaking, featured, latest, trending, popular, categories, events, doctors, gallery, videos, announcements, ads, settings |
| GET | `/public/articles` | `page, size, sort=latest\|oldest\|popular, category, q, ids` | Paginated articles |
| GET | `/public/articles/breaking` | `limit` | Breaking headlines for the ticker |
| GET | `/public/articles/{slug}` | – | Full detail + related + previous + next; increments views |
| GET | `/public/articles/{id}/comments` | – | Approved comments |
| POST | `/public/articles/{id}/comments` | `{ authorName, content }` | Comment held for moderation |
| GET | `/public/categories` | – | Categories with published article counts |
| GET | `/public/events` | `page, size, status=upcoming\|past, type, q` | Activities |
| GET | `/public/events/{slug}` | – | Event detail |
| GET | `/public/doctors` | `page, size, specialisation, q` | Published doctors |
| GET | `/public/doctors/{slug}` | – | Doctor profile, timings, availability |
| GET | `/public/specialisations` | – | Doctor specialisation list |
| GET | `/public/ads` | – | Active advertisements |
| GET | `/public/settings` | – | Public website settings |
| GET | `/public/search` | `q` | `{ articles, events, doctors, total }` |
| GET | `/public/sitemap.xml` | – | XML sitemap |

## Public submissions

| Method | Path | Body |
| --- | --- | --- |
| POST | `/public/contact` | `{ name, email, phone, subject, message }` |
| POST | `/public/submissions` | `{ title, categoryId?, location, submitterName, submitterPhone, submitterEmail, content, imageUrl? }` |
| POST | `/public/appointments` | `{ doctorId, patientName, phone, email?, preferredDate?, message? }` |
| POST | `/public/newsletter` | `{ email }` |

## Account

| Method | Path | Description |
| --- | --- | --- |
| GET | `/account/bookmarks` | Saved articles for the current user |
| POST | `/account/bookmarks/{articleId}` | Toggle bookmark, returns `true`/`false` |

## Admin

All routes require a valid JWT. Article routes allow every staff role; destructive and configuration routes
require `EDITOR`, `ADMIN` or `SUPER_ADMIN` as noted.

### Articles
| Method | Path | Roles |
| --- | --- | --- |
| GET | `/admin/articles?page&size&status&q` | staff |
| GET | `/admin/articles/{id}` | staff |
| POST | `/admin/articles` | staff |
| PUT | `/admin/articles/{id}` | staff |
| PATCH | `/admin/articles/{id}/status` `{ status }` | staff |
| DELETE | `/admin/articles/{id}` | editor+ |

Article body: `{ title, titleEn, slug, excerpt, content, imageUrl, imageAlt, videoUrl, categoryId, tags[], gallery[{url,caption}], seoTitle, seoDescription, status, scheduledAt, featured, breaking, sponsored }`.

### Dashboard & community
| Method | Path | Description |
| --- | --- | --- |
| GET | `/admin/dashboard` | Counters, most viewed, 14-day traffic, category breakdown, recent activity |
| GET | `/admin/enquiries?type=CONTACT\|SUBMISSION\|APPOINTMENT` | Enquiry inbox |
| PATCH | `/admin/enquiries/{type}/{id}` `{ status, internalNote }` | Mark resolved |
| GET | `/admin/comments` | Moderation queue |
| PATCH | `/admin/comments/{id}/approve` | Approve |
| DELETE | `/admin/comments/{id}` | Delete |
| GET | `/admin/newsletter/stats` | Active subscribers |

### Taxonomy, media, ads
| Method | Path |
| --- | --- |
| GET/POST | `/admin/categories` |
| PUT/DELETE | `/admin/categories/{id}` |
| GET | `/admin/media?q` |
| POST | `/admin/media/upload` (multipart `file`, optional `altText`) |
| DELETE | `/admin/media/{id}` |
| GET/POST | `/admin/ads` |
| PUT/DELETE | `/admin/ads/{id}` |
| PATCH | `/admin/ads/{id}/active` `{ active }` |

### Doctors & events
| Method | Path |
| --- | --- |
| GET/POST | `/admin/doctors` |
| PUT/DELETE | `/admin/doctors/{id}` |
| GET/POST | `/admin/events` |
| PUT/DELETE | `/admin/events/{id}` |

### Users & settings (`ADMIN` / `SUPER_ADMIN`)
| Method | Path |
| --- | --- |
| GET/POST | `/admin/users` |
| PUT/DELETE | `/admin/users/{id}` |
| GET/PUT | `/admin/settings` |

---

## Domain enums

- Article status: `DRAFT`, `SCHEDULED`, `PUBLISHED`, `ARCHIVED`
- Event type: `FESTIVAL`, `CULTURAL`, `COMMUNITY`, `SCHOOL`, `COLLEGE`, `MEETING`, `SPORTS`
- Ad position: `SIDEBAR`, `HOME_TOP`, `HOME_MID`, `ARTICLE_INLINE`
- Enquiry status: `PENDING`, `RESOLVED`
- Roles: `SUPER_ADMIN`, `ADMIN`, `EDITOR`, `REPORTER`, `CONTRIBUTOR`
