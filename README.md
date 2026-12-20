# Learning Journey – A Child's Education Growth Portal

An MBA final project: a dashboard that shows a child's progress in the current grade and every earlier grade. **All data is fictional.**

## Features
- **Teacher:** student list with name search and grade filter, student profiles, marks, attendance, homework, feedback, reset demo data.
- **Student:** read-only view of their own records.
- **Parent/Guardian:** read-only view of their linked child's records.
- **Pages:** Overview, Academic Progress, Skills & Competencies, Extracurriculars, Interests & Hobbies, Growth Timeline, Reports & Portfolio.
- Grade selector for earlier years, charts, printable report card, mobile layout.
- Supports Grades 1–10. Sample students are in Grades 7, 8 and 9.

## Run on your computer
Download the files and double-click `index.html`. No installation is needed.

Optional local server (needs Python): run `python -m http.server 8000` in this folder, then open <http://localhost:8000>.

## Put it online with GitHub Pages
1. Create a **public** repository on GitHub (or open your existing one).
2. Choose **Add file → Upload files**. Drag in everything inside this folder, so that `index.html` is at the top level of the repository. Commit.
3. Open **Settings → Pages**.
4. Under *Build and deployment*, choose **Deploy from a branch**, then branch **main** and folder **/ (root)**. Save.
5. Wait a few minutes. The link appears on the same page: `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`

## Files
| File | Purpose |
|---|---|
| `index.html` | Entry page |
| `css/styles.css` | Design, mobile and print layout |
| `js/data.js` | Fictional students and year-by-year records |
| `js/store.js` | Saving and calculations |
| `js/charts.js` | Charts |
| `js/pages.js` | The seven pages |
| `js/app.js` | Role selection, navigation, teacher actions |
| `vendor/` | Chart.js 4 and its licence |

## How figures are calculated
- **Average:** mean of that grade's subject marks.
- **Change:** difference in percentage points.
- **Attendance:** (present + late) ÷ recorded school days. Weekends and June–July are excluded from the demo records; public holidays are not modelled.
- **Skills developed:** skills rated 60 or higher out of 100.

## Limitations
- Role selection is a demonstration, **not secure authentication**. Anyone can choose any role.
- There is no server or database. Teacher edits are saved only in the same browser (localStorage); other phones and computers do not see them.
- The demo "today" is fixed at 11 December 2026.
- Teachers can edit existing students but cannot add new students or edit skills, activities, interests or achievements.
- Certificates and projects are text records; there are no file uploads.
- Do not enter real children's information.
