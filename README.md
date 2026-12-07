# StudyMate TN

A free, offline-friendly study toolkit for university students.

## Features
- Study planner with subjects, due dates, priorities, completion and filters.
- Weighted grade calculator using marks out of 20 and assessment coefficients.
- Pomodoro timer with 25-minute focus, 5-minute short break and 15-minute long break.
- Local-first storage with browser localStorage. No account, server or build step.
- Responsive layout for desktop and mobile.

## Run locally
Clone or download the repository, then open `index.html` in a modern browser. Alternatively run `python -m http.server 8000` and visit http://localhost:8000.

## Publish with GitHub Pages
In repository Settings → Pages, select Deploy from a branch, choose `main` and `/(root)`, then save.

## Privacy
Tasks and grades stay in local browser storage on the device. StudyMate does not send them to a server. Clearing browser site data removes the saved workspace.

## Current limitations
The app is currently English-first with a basic French navigation switch. Full French translations and Arabic RTL support are planned. Data does not sync between devices, and grade estimates may differ from official university rules.

## Contributing
Good first contributions: complete French and Arabic translations, add grade-calculation tests, implement JSON export/import, and improve accessibility. Please open an issue before large changes.

## License
MIT. See [LICENSE](LICENSE).
