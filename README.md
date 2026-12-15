# StudyMate TN — Student OS

A multilingual, offline-first academic workspace for university students. Built with plain HTML, CSS and JavaScript: no framework, build step, server, account or subscription required.

## What is included

- **Dashboard:** semester overview, upcoming tasks, completion rate and focus time.
- **Courses:** organize modules, course codes, semester labels and coefficients.
- **Planner:** task lists with due dates, course links, priorities and completion filters.
- **Exam tracker:** exam dates, times and countdown labels.
- **Weekly timetable:** add and organize class or study blocks by day.
- **Smart notes:** searchable notes linked to courses.
- **Flashcards:** active-recall cards with answer reveal and review tracking.
- **Gradebook:** weighted averages out of 20, grouped by course.
- **Focus room:** 25-minute focus, 5-minute short break and 15-minute long break timer.
- **Analytics:** task completion and focus-session summaries.
- **Settings:** dark mode, JSON export/import and local data reset.
- **Languages:** interface dictionaries for English, French and Arabic, with RTL layout for Arabic.
- **Installable PWA:** add StudyMate to a supported device home screen and reopen the cached app shell offline.

## How it fits together

StudyMate keeps the student's workspace in the browser. Its planner, notes, flashcards, timetable and gradebook work together in one interface, while JSON backup lets the student move or restore their data.

```mermaid
flowchart LR
    Student --> UI[StudyMate interface]
    UI --> Dashboard
    UI --> Courses
    UI --> Planner
    UI --> Notes
    UI --> Flashcards
    UI --> Timetable
    UI --> Gradebook
    Dashboard --> Store[(Browser localStorage)]
    Courses --> Store
    Planner --> Store
    Notes --> Store
    Flashcards --> Store
    Timetable --> Store
    Gradebook --> Store
    Store --> Export[JSON backup and restore]
```

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

For a local server, run `python -m http.server 8000` in the project folder and open `http://localhost:8000`.

## Publish with GitHub Pages

In repository **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. GitHub will provide the public website URL after deployment.

## Data and privacy

StudyMate stores your information in the browser's localStorage. There is no backend and no analytics tracking. Data does not sync between devices. Use **Settings → Export backup** before clearing browser data or changing devices. Imported backups replace the current local workspace.

## Important notes

- The gradebook calculates weighted averages from the marks and weights entered. University grading rules can vary; confirm official coefficients and pass requirements with your institution.
- The focus timer records a session when a 25-minute focus block completes.
- The app shell is available offline after a successful first load. New deployments may require one online visit to refresh the cached files.
- Arabic RTL layout is supported; some browser-native date/time controls may retain their browser-specific direction.

## Contributing

Useful contributions include automated tests, CSV export, recurring tasks, calendar sync, improved accessibility, and an installable PWA. Please open an issue before large changes.

## License

MIT — see [LICENSE](LICENSE).
