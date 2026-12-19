# RoadGuard AI Flask backend

## Run

From the RoadGuard project folder, activate the existing virtual environment and install backend dependencies:

```powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

The API listens on `http://127.0.0.1:5000`. The existing `yolo26n.pt` model is used from the project folder. The road-hazard weights are downloaded from the same Hugging Face repository and filename used by `hazard_detection.py`.

## API

- `POST /api/videos` — multipart upload with a `video` file field; returns `202` and a video job ID.
- `GET /api/videos/<video_id>/status` — queued/processing/completed/failed status and progress.
- `GET /api/videos/<video_id>/results?limit=100&offset=0` — paginated actual detections, risk alerts, and road hazards.
- `GET /api/videos/<video_id>/output` — stream or download the combined browser-playable H.264 MP4 after processing completes.
- `GET /api/history?limit=50&offset=0` — recent jobs and event counts.

Uploads, generated videos, and the SQLite database are stored under `instance/`. The inference worker processes one video at a time; each upload is analyzed by the road-user tracking model and the separate road-hazard model in one frame-reading loop. Annotated output is encoded as H.264 MP4 for browser playback; FFmpeg is supplied by the `imageio-ffmpeg` dependency.

## Render deployment

Use the repository root as the Render service root. The root `Procfile` starts Flask with Gunicorn, binds to Render's `$PORT`, and uses one worker because the inference queue and SQLite database are local to the service process. `gunicorn` and `Flask-Cors` are included in `requirements.txt`.

Set these Render environment variables:

- `ROADGUARD_CORS_ORIGINS`: the exact Vercel frontend origin, such as `https://your-project.vercel.app` (comma-separated if multiple origins are needed).
- `ROADGUARD_DATABASE`: a path on a mounted persistent disk, such as `/var/data/roadguard.sqlite3`.
- `ROADGUARD_UPLOAD_DIR`: a path on that disk, such as `/var/data/uploads`.
- `ROADGUARD_OUTPUT_DIR`: a path on that disk, such as `/var/data/outputs`.
- `ROADGUARD_MODEL_PATH`: optional; defaults to the repository's `yolo26n.pt`.

Attach a Render persistent disk mounted at `/var/data` and keep the database, uploaded sources, and generated outputs on it. Render's default filesystem is ephemeral, so the default `instance/` paths lose data on restart or redeploy. Persistent disks require a paid Render plan; the free web service does not support them.

The road-user weights are the 5.3 MB `yolo26n.pt` file in the repository. The road-hazard weights are fetched from the public Hugging Face repository on first processing; the service needs outbound network access and may download them again after its cache is lost. No model file currently requires Git LFS.

Video inference runs asynchronously in a single in-process worker and holds both YOLO models in memory. The API accepts uploads up to 500 MB. This is not a suitable workload for Render's 512 MB free instance: model initialization and inference may exceed memory, and processing long videos can take much longer than an HTTP request window. The queue is also lost on process restart and is not durable. Use a paid instance with sufficient memory, persistent storage, and representative load testing; for reliability at scale, move jobs to a durable queue and video assets to object storage. The Gunicorn timeout covers the upload/request handling path, not the background inference job.

The backend permits only configured CORS origins. Do not use `*` for a public deployment. See the frontend README for the matching Vercel environment variable.
