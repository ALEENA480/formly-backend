# Formly — Dynamic Forms Frontend (Phase 1)

A responsive Google Forms-style frontend built with **HTML, CSS and vanilla JavaScript**.

## Run the project
1. Extract this ZIP.
2. Open the folder in VS Code.
3. Open `index.html` using Live Server (recommended), or open it directly in a browser.
4. No npm install or backend setup is required.

## Included requirements

### 1. Home Page & Dashboard
- Welcome/home page with Formly introduction and Get Started / Log in actions
- Demo sign-up and login screens
- Responsive dashboard, navigation bar and mobile sidebar
- Dashboard summary cards and recent forms

### 2. Form Management
- Create, edit, delete and list forms
- Save forms as drafts without publishing, or publish them when ready
- Edit, delete, search and filter saved forms
- Form list and management actions

### 3. Seven Dynamic Form Elements
- Short Answer
- Long Answer
- Email
- Dropdown
- Radio Buttons
- Checkboxes
- Number
- Add/remove/reorder questions, edit question text/options, and mark questions required

### 4. View Form & Shareable Link
- Preview form as a respondent
- Publish form and copy share URL
- Respondent-facing form layout

### 5. Form Submission & View Submissions
- Submit a published form with basic validation
- Responses page and individual response details
- Required field checks, including choice-based questions

### 6. JavaScript Functionality
- Dynamic question addition/removal and reordering
- Page navigation and interactive buttons/modals
- Basic input validation and submission flow
- Local browser storage for forms, demo account and responses

## Profile and account demo
- Click the NF profile area in the sidebar to edit the workspace display name.
- Click the top-right avatar to view the account panel and log out.
- The dashboard greeting uses the saved display name and current time of day.

## Important Phase 1 limitations
This is a **frontend-only demonstration**. The demo sign-up/login is stored in the current browser and is not secure real authentication. Forms and responses are stored in that browser's `localStorage`. Therefore, a copied share link will only work in the same browser profile where that form was created. For public sharing across devices/users, Phase 2 must connect the frontend to the Spring Boot backend and MySQL database, and implement real authentication and API endpoints.

The current project uses plain HTML, CSS and JavaScript as specified for the Phase 1 frontend. React, Spring Boot, MySQL and AI integration can be introduced in later project phases if required by the group's plan.

## Phase 2 backend connection (Forms and Questions)
The frontend now connects to the Spring Boot API at `http://localhost:8081/api`.

1. Start the Spring Boot backend and make sure `http://localhost:8081/api/forms` opens successfully.
2. Open this frontend with VS Code Live Server (recommended).
3. Sign in to the demo workspace. Formly loads forms and questions from the backend.
4. Create or edit a form, then choose **Save as draft** or **Save & publish**. The form and its questions are sent to the backend and stored in MySQL.
5. Deleting a form first deletes its questions, then deletes the form.

### Current integration scope and limitations
- Forms: connected to `GET/POST/PUT/DELETE /api/forms`.
- Questions: connected to `GET/POST/PUT/DELETE /api/questions`; options are stored as a JSON string in the backend `options` field.
- The sign-up/login screen is still a frontend demo stored in this browser; it is not real backend authentication.
- The Responses page and form submissions still use browser `localStorage`. The submission API's request/response structure must be confirmed from the backend Submission controller/entity/service before safely connecting it.
- The current Form entity fields confirmed in the backend are title, description, id and createdAt. Draft/Published status is therefore retained in this browser only, not in MySQL. Share status may not carry to another browser until the backend Form model supports it.
- Use the same computer for the frontend and backend, or update `API_BASE` in `app.js` if the backend runs at a different host/port.
