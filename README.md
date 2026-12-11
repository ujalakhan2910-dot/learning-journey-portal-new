# Learning Journey — A Child's Education Growth Portal

A responsive, fictional-data education dashboard for teachers, students and parents/guardians. The portal includes seven interactive pages, student profiles, academic and skills charts, grade filters, and teacher demo tools for marks, attendance, homework and feedback.

> **Demo only:** Role selection is a front-end preview, not secure authentication. All student records are fictional and changes remain in the browser session.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To create a production build:

```bash
npm run build
npm run preview
```

## Pages

- Overview: class snapshot, attendance and marks charts, searchable student cards, and grade 1–10 filters.
- Academic Progress: subject results, term selector and printable progress view.
- Skills & Competencies: radar chart and competency progress.
- Extracurriculars and Interests & Hobbies: student activities and interests.
- Growth Timeline: milestones and classroom highlights.
- Reports & Portfolio: overview, highlights, reflection and downloadable demo report.

In the Teacher role, open a student's profile by selecting their card. Quick actions on Overview record attendance, update marks, manage homework and add feedback. Student and Parent/Guardian views are limited to the fictional linked profile for Hamza Khan.

## Manual GitHub Pages publishing

No deployment workflow is included. To publish manually using GitHub Pages' **Deploy from a branch** source:

1. Build the site with the repository path as Vite's base URL (replace the example if the repository name changes):

   ```bash
   npm run build -- --base=/learning-journey-portal-new/
   ```

2. Copy the generated `dist/` contents into a `docs/` folder at the repository root, then commit and push that folder.
3. In the repository's **Settings → Pages**, choose **Deploy from a branch**, select the branch containing `docs/`, and choose `/docs` as the folder.

The site will be served at `https://<owner>.github.io/learning-journey-portal-new/` after GitHub Pages processes the branch. Publishing is a manual repository action; this project does not deploy itself.
