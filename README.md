# Student Assignment & Deadline Tracker

A beginner-friendly web application prototype for organising university assignments.

## Features

- Add assignments with a title, subject, deadline, priority and status
- Edit existing assignments
- Delete assignments
- Search by assignment title or subject
- Filter by assignment status
- View summary counts
- Highlight overdue assignments
- Save data in browser local storage

## Technologies

- HTML
- CSS
- JavaScript
- Browser localStorage

## How to run

1. Download and extract the project folder.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the Live Server extension in VS Code.
4. Add a test assignment and refresh the browser to check that it remains saved.

## Important limitation

This prototype stores data in the current browser on the current device. It does not provide user accounts, cloud backup, or synchronisation between devices.

## Suggested test cases

| Test | Expected result |
|---|---|
| Add an assignment with valid details | Assignment appears in the list |
| Submit with a missing required field | Browser validation prevents submission |
| Edit an assignment | Updated details appear |
| Delete an assignment | Assignment is removed after confirmation |
| Search by title or subject | Matching assignments are shown |
| Filter by status | Only assignments with that status are shown |
| Refresh the browser | Previously saved assignments remain visible |
