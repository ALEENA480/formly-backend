# Formly (Dynamic Forms) - React frontend

React version of the Formly Phase 1 design, connected to the Spring Boot + MySQL backend.
Member 3 (React, integration, testing) and Member 4 (analytics, AI) parts.

## Run

    npm install
    npm run dev

Open http://localhost:5173 (needs Node.js 18 or newer).

## Which backend does it use?

The address is in the file `.env`:

    VITE_API_BASE=https://terrific-freedom-production-21e93693.up.railway.app/api

To use a backend running on your own laptop, change it to `http://localhost:8081/api`
(then restart `npm run dev`).

## Pages

| URL | Page |
|---|---|
| / | Welcome page |
| /login, /signup | Demo account (stored in this browser only) |
| /dashboard | Dashboard with statistics |
| /forms | My forms: search, edit, share, preview, delete |
| /forms/new, /forms/:id/edit | Form builder (7 question types) |
| /forms/:id/preview | Preview as a respondent |
| /form/:token | Public form (no login needed) |
| /responses, /forms/:id/submissions | Responses |
| /analytics | Statistics, bar and pie charts, AI insights |

## Backend endpoints used

Existing backend: GET/POST/PUT/DELETE `/forms`, GET `/forms/public/{token}`,
GET/POST/PUT/DELETE `/questions`, POST/GET `/submissions/{formId}`.

Added by `formly-backend-patch` (needed for answers, charts, AI and deleting forms that have responses):
GET `/submissions/{formId}/details`, GET `/analytics/summary`,
GET `/forms/{id}/distribution`, POST `/forms/{id}/ai-summary`.

Without the patch the app still works for forms, questions, sharing and submitting.
Only the answers table, charts and AI summary show a "backend update needed" message.

## Notes

- Question types are stored with these exact names: Short Answer, Long Answer, Email,
  Dropdown, Radio Buttons, Checkboxes, Number. Options are saved as a JSON text.
- Checkbox answers are saved as one text joined with ", ".
- Draft / Published status of Phase 1 is not used, because the backend has no field for it.
  Every saved form can be shared right away.
- Questions keep the order in which they were added (the backend has no order field).
- Share links use the address the app runs on. On localhost they only work on your own laptop.
  Deploy the built app (npm run build, folder `dist`) to Netlify to share links with others
  (`public/_redirects` is already included so refreshing /form/... works).
