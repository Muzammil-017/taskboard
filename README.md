# Taskboard

A small to-do app: React frontend, Node.js/Express API, MongoDB.
This folder has the **app code only**. The Dockerfiles, Compose file, Nginx config and Jenkinsfile are yours to write (see Practice 02).

## Layout

```
taskboard/
  backend/     Express API (port 5000)
    src/server.js     starts the server, connects to MongoDB
    src/app.js        routes
    test/             tests (run without MongoDB)
  frontend/    React app built with Vite
```

## API

| Method | Path | What it does |
|---|---|---|
| GET | /api/health | Liveness: process is up. Returns version and hostname. Always 200. |
| GET | /api/ready | Readiness: 200 when MongoDB is connected, 503 when not. |
| GET | /api/tasks | List tasks |
| POST | /api/tasks | Create a task: `{"title": "..."}` |
| PATCH | /api/tasks/:id | Mark done or not: `{"done": true}` |
| DELETE | /api/tasks/:id | Delete a task |

## Environment variables (API)

| Name | Default | Meaning |
|---|---|---|
| PORT | 5000 | Port the API listens on |
| MONGO_URL | mongodb://localhost:27017/taskboard | MongoDB connection string |
| APP_VERSION | dev | Shown in /api/health and the page footer |

The API exits with code 1 if it cannot reach MongoDB within 5 seconds at startup. It handles SIGTERM and shuts down cleanly.

## Scripts

Backend: `npm start`, `npm run dev` (restart on change), `npm test`.
Frontend: `npm run dev` (port 5173, forwards /api to localhost:5000), `npm run build` (static files in `dist/`).

Needs Node.js 22 or later.
