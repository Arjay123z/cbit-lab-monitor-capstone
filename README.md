# Class Monitoring and Management System – Frontend

Frontend of the Class Monitoring and Management System for the Computer Laboratory of CBIT (College of Business and Information Technology), MSU-Naawan.
Built with React, TypeScript, and Vite. It follows the project SRS (FR-01 to FR-15) and the Figma design, and it runs on mock data. There is no backend yet.

- Live site: https://cbit-lab-monitor-capstone.vercel.app

## Requirements

- Node.js v24 or newer
- npm (comes with Node.js)
- Docker Desktop (only for the Docker option)

## Run locally

1. Run: `npm install`
2. Run: `npm run dev`
3. Open the address shown in the terminal (usually http://localhost:5173)

Other scripts:

- `npm run build` – type-check and build for production
- `npm run lint` – run ESLint
- `npm run preview` – serve the production build locally

## Run with Docker

1. Install Docker Desktop and make sure it is running.
2. Run: `docker compose up --build -d`
3. Open: http://localhost:8080
4. Stop: `docker compose down`

## Demo guide

### Instructor login

| Field    | Value          |
| -------- | -------------- |
| Username | `instructor.a` |
| Password | `password123`  |

You can also create a new instructor account from "Create an instructor account" on the sign-in page. New accounts exist only until the page is reloaded.

### Suggested demo flow

1. Sign in as the instructor and choose a class.
2. Open Sessions and start a session (Laboratory Activity or Laboratory Examination).
3. On the Dashboard, click "Open Student Client" to switch to the student side.
4. Sign in as a student (see the IDs below), then browse Materials, Submit work and Auto-save.
5. Use "Prototype demo: monitoring screens" in the student sidebar to see the warning, blocked application, website blocked, freeze mode and server unavailable screens.
6. Click "Prototype demo: back to instructor view". The Dashboard now shows the signed-in student on PC-06.
7. Open Notifications to review the rule conflict, then Submissions and Event Records.

### Student IDs to try

| Student ID    | What happens                                           |
| ------------- | ------------------------------------------------------ |
| `SAMPLE-0013` | Works. Enrolled in Class A, with files in Auto-save.   |
| `SAMPLE-0006` | Account is deactivated.                                |
| `SAMPLE-0003` | Already signed in on another workstation (PC-03).      |
| `SAMPLE-0007` | Not enrolled in Class A (enrolled in Class B).         |
| `SAMPLE-0099` | Not recognized.                                        |

### Live demo with two tabs

Data is saved in the browser (localStorage), so a refresh keeps your changes, and two tabs in the same browser stay in sync.

1. Tab 1: sign in as the instructor and start a Laboratory Activity session for Class A.
2. Tab 2: open `/student` and sign in as `SAMPLE-0013`. Tab 1 shows Student M on PC-06 right away.
3. In tab 2, open "Prototype demo: monitoring screens" and click the Game icon (`game.exe`). It is on the activity blocklist, so tab 1 gets a new notification.
4. In tab 1, open Notifications and choose a response. Issue Warning shows a popup on the student screen. Request Application Closure closes the window and shows "Application closed successfully".
5. In a Laboratory Examination session, clicking Game shows "Not allowed during this examination" and the instructor gets no notification, as the rules require.
6. Click "Reset demo data" on the Dashboard to return everything to the mock data.

## Screens

Instructor: Login, Register, Class Selection, Dashboard (with connection-lost view and enlarged preview), Classes, Sessions, Student Accounts, Activity Distribution, Application Rules, Notifications, Submissions, Event Records, Signed Out (inactivity).

Student client (PC-06): Sign in (with five error states), Materials, Submit your work, Auto-save (synced, waiting, sync failed, local save failed), Examination workspace, sign-out dialogs, and the monitoring screens (warning, blocked application, website blocked, freeze mode, server unavailable, reconnected).

## Mock data

All data lives in memory and is defined in `src/data/`. Reloading the page resets it. Use in-app navigation, not typed URLs, to keep your changes during a demo.

| File                | Content                                                         |
| ------------------- | --------------------------------------------------------------- |
| `instructor.ts`     | Demo instructor account                                         |
| `classes.ts`        | Classes (Class A, Class B)                                      |
| `students.ts`       | 14 student accounts, `SAMPLE-0001` to `SAMPLE-0014`             |
| `enrollments.ts`    | Which students are enrolled in which class                      |
| `sessions.ts`       | Session shape and the current session                           |
| `workstations.ts`   | 12 workstations (PC-01 to PC-12), including a rule conflict and a disconnected PC |
| `rules.ts`          | Application and website rules (allowlist or blocklist)          |
| `conflicts.ts`      | Detected rule conflicts for Notifications                       |
| `activity.ts`       | Recent activity shown on the Dashboard                          |
| `distribution.ts`   | Activity Distribution items                                     |
| `submissions.ts`    | Submitted student work                                          |
| `events.ts`         | Event Records                                                   |
| `materials.ts`      | Materials shown in the student client                           |
| `savedFiles.ts`     | Auto-save files and their sync status                           |
| `studentClient.ts`  | Which workstation this student client represents (PC-06)        |

## Project structure

- `src/pages/instructor/` – instructor screens
- `src/pages/student/` – student client screens
- `src/components/` – shared and student components (Sidebar, WorkstationCard, dialogs)
- `src/context/` – React context providers (lab, session, conflicts, rules, student, submissions, auto-save)
- `src/data/` – mock data
- `src/services/` – session helpers
- `src/utils/` – small helpers

## Limits of this prototype

- Frontend only: no server, database or real monitoring. All workstation activity is mock data.
- Student sign-in, sessions and conflicts are simulated in the browser and saved in localStorage. Use Reset demo data to start over.
- Files shown in Auto-save, Materials and Submissions are samples. Downloads are generated in the browser.
- The backend and real-time monitoring are planned for the next phase.

## Deployment

- Hosting: Vercel, connected to this GitHub repository.
- CI: GitHub Actions (`.github/workflows/ci.yml`) installs, lints, and builds the project on every pull request and every push to main.
- Every merge to main deploys automatically to production. Every pull request gets a Vercel preview link.
