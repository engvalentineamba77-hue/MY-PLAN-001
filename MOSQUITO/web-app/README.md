# MOSQUITO Web App

A simple Next.js frontend for your MOSQUITO backend.

## Setup

```bash
cd web-app
npm install
```

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Backend integration

This app reads `NEXT_PUBLIC_API_URL` from environment variables. By default it uses `http://localhost:8000/api`.

Create a `.env.local` in `web-app` if you need a custom backend URL:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Then restart the Next.js dev server.

## Notes

- The homepage now fetches public stories from the Laravel API.
- If the backend is offline, the page shows an error message.
- You can extend this by adding authentication, story creation, and whisper alerts.
