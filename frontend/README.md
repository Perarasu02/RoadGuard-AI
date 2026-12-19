# RoadGuard AI frontend

## Requirements

- Node.js 20.19+ (Node.js 22 recommended)
- The Flask backend running at `http://127.0.0.1:5000`

## Install and run

```powershell
cd 'C:\Users\PERARASU G\Downloads\road\frontend'
npm install
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://127.0.0.1:5173`.

During local development, Vite proxies `/api` requests to the existing Flask server. For a separate deployment target, set `VITE_API_BASE_URL` to the API origin and configure that host to allow the frontend origin.

For Vercel, set the project root directory to `frontend` and configure `VITE_API_BASE_URL` as the Render backend origin (for example, `https://your-backend.onrender.com`, without a trailing slash), then redeploy the frontend. A sample is in `.env.example`. `vercel.json` rewrites SPA routes to `index.html` so direct navigation and refreshes work with React Router. The backend-origin setting is also applied to media and status URLs returned by Flask, so annotated video playback uses the Render service rather than the Vercel site origin. Configure the Render `ROADGUARD_CORS_ORIGINS` value to the exact deployed Vercel origin.

## Backend routes used

- `POST /api/videos`
- `GET /api/videos/<video_id>/status`
- `GET /api/videos/<video_id>/results?limit=&offset=`
- `GET /api/videos/<video_id>/output`
- `GET /api/history?limit=&offset=`

The UI displays backend history and inference events only. Original video playback is retained in browser memory after upload because the backend currently has no source-video retrieval route. Event timing is shown as a frame number because the API does not include per-event timestamps or video FPS.
