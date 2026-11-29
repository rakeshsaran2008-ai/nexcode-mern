# NexCode — Full-Stack MERN Learning, Coding Practices & Testing Platform

A full-stack **MERN** (MongoDB + Express + React + Node.js) web application for learning clean coding practices across 10 programming languages, running live unit tests in an interactive Coding Arena, and taking timed engineering skill tests.

## Features

- **10 Language Practice Guides**: JavaScript, Python, TypeScript, Java, C++, Go, Rust, C#, SQL, and Ruby — each with side-by-side anti-pattern vs. clean-code diffs, pitfalls, and a form to publish new practices via `POST /api/languages/:slug/practices`.
- **Interactive Multi-Language Coding Arena**: Solve algorithmic challenges and execute real unit test suites via `POST /api/challenges/:slug/run`:
  - **JavaScript** executes in an isolated `node:vm` sandbox with console capture & timeouts.
  - **TypeScript** executes natively with Node.js type-stripping subprocess runner.
  - **Python** executes via Python subprocess with isolated stdout & exception reporting.
  - **Java, C++, Go, Rust, C#, SQL, Ruby** run through a structured syntax & symbol verification evaluator (or optional remote Piston endpoint).
- **Timed Skill Tests & Assessments**: Multiple-choice assessments graded server-side (`POST /api/quizzes/:slug/submit`) with explanations and XP rewards.
- **JWT Authentication & Leaderboard**: Register, sign in (or use one-click demo login `alex@codecraft.dev` / `demo1234`), earn XP, and track submissions on `/leaderboard`.
- **MongoDB + Automatic JSON Store Fallback**: Connects to MongoDB via Mongoose when `MONGODB_URI` is available, and seamlessly falls back to a persistent local `server/data/store.json` if `mongod` is not running locally.

## Project Structure

- `server/` — Express 4 REST API, Mongoose models (`User`, `Language`, `Challenge`, `Quiz`, `Submission`, `QuizAttempt`), multi-language `codeRunner`, and `node:test` API suite.
- `client/` — React 18 + Vite single-page application consuming `/api/*` endpoints.

## Running Locally

```bash
# Development (starts API on :5000 and Vite React app on :5173)
npm run dev

# Run backend API tests
npm test

# Build React frontend for production (served automatically by Express)
npm run build
npm start
```
