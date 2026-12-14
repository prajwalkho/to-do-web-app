# Daylist — To-Do Web App

A simple, responsive daily task manager built with HTML, CSS, and vanilla JavaScript. Tasks are saved in your browser so they stay available after a refresh.

## Features

- Add, edit, complete, and delete tasks
- Separate pending and completed lists with task counts
- Added and completed timestamps
- Progress indicator and friendly empty states
- Local storage persistence
- Responsive layout for desktop and mobile

## Run locally

The app files are in the `outputs` folder. Open `outputs/index.html` in a browser to use it. For consistent local storage behavior, serve that folder with a local web server, for example:

```sh
cd outputs
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Files

- `outputs/index.html` — page structure
- `outputs/styles.css` — layout and styling
- `outputs/app.js` — task interactions and browser storage

Tasks are stored in the browser's local storage for the origin used to open the app. Clearing browser site data removes them.
