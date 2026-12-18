# Formly (Dynamic Forms) - Google Forms like web application
Group 8 - Web Technologies. Complete project in one folder.

| Folder | What is inside | Phase |
|---|---|---|
| `phase1-html/` | Formly design in plain HTML, CSS, JavaScript | Phase 1 |
| `backend/` | Spring Boot + MySQL REST API (forms, questions, submissions) + analytics + AI | Phase 2 and 3 |
| `frontend/` | React app in the Formly green design, connected to the backend, with analytics and AI insights | Phase 2 and 3 |
| `database/` | `schema.sql` (reference of the 4 tables) | Phase 2 |
| `testing/` | Test case sheet (Excel) | Phase 2 |
| `report/` | Final report instructions and link | Phase 3 |

## 1. Run the frontend (the easiest way to see everything)

Needs Node.js 18+. Open a terminal in the `frontend` folder:

    npm install
    npm run dev

Open http://localhost:5173. By default it talks to the deployed backend (address in `frontend/.env`).
If PowerShell says scripts are disabled, run once:
`Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## 2. Run the backend on your own laptop (optional)

Needs JDK 17 and MySQL. Create an empty database, then in PowerShell, in the `backend` folder:

    $env:MYSQLHOST="localhost"
    $env:MYSQLPORT="3306"
    $env:MYSQLDATABASE="formly"
    $env:MYSQLUSER="root"
    $env:MYSQLPASSWORD="your-mysql-password"
    $env:ANTHROPIC_API_KEY="your-ai-key"      # only for the AI summary
    .\mvnw.cmd spring-boot:run

The API starts on http://localhost:8081/api (try /api/forms). Tables are created automatically.
Then change `frontend/.env` to `VITE_API_BASE=http://localhost:8081/api` and restart `npm run dev`.

## 3. Deploy (to share form links with other people)

- Backend: push the `backend` folder to GitHub; Railway redeploys. Add the variable `ANTHROPIC_API_KEY` in Railway for the AI summary.
- Frontend: `npm run build` in `frontend`, upload the `dist` folder to Netlify (the `_redirects` file is already included).

## What was added to the original backend

Deleting a form now also removes its questions and answers; `GET /api/submissions/{formId}/details`
returns submissions with their answers; `/api/analytics/summary`, `/api/forms/{id}/distribution`
and `/api/forms/{id}/ai-summary` feed the analytics page; errors come back as `{"message": ...}`.
These additions were not compiled or run against MySQL when they were written:
run the backend once and send any error message.

## Before you submit

- Never put real passwords or API keys in files or GitHub (the backend reads them from environment variables).
- Delete `node_modules`, `target` and `dist` folders from the zip.
- Fill in the report (see `report/README.txt`) and the test sheet.
