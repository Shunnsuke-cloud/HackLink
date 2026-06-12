# HackLink

HackLink is a team-matching web app for hackathon participants.

Engineers, designers, and planners can post recruitment listings, apply to teams, approve applicants, and move into chat once a team is formed.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting

## Local Setup

```bash
npm install
npm run dev
```

Create `.env.local` from `.env.example` when you are ready to connect Firebase.

```bash
cp .env.example .env.local
```

## Current Scope

This repository currently implements the Phase 1 UI:

- Top page
- Login screen
- Home screen
- Recruitment list
- Recruitment detail
- Recruitment creation form
- Profile
- Profile edit
- Application list
- Recruitment management
- Applicant list
- Chat list
- Chat room

Firebase helper files are included so the app can be connected to the existing HackLink Firebase project in the next phase.
