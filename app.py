import logging
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from uuid import uuid4

from flask import Flask, jsonify, request, send_file, url_for
from flask_cors import CORS
from werkzeug.exceptions import HTTPException
from werkzeug.utils import secure_filename

from roadguard_backend.database import (
    create_video,
    get_event_counts,
    get_video,
    init_db,
    list_events,
    list_history,
    update_video,
)
from roadguard_backend.pipeline import process_video


ALLOWED_VIDEO_EXTENSIONS = {".avi", ".m4v", ".mkv", ".mov", ".mp4", ".webm"}


def create_app(test_config=None):
    project_dir = Path(__file__).resolve().parent
    app = Flask(__name__)
    app.config.from_mapping(
        DATABASE=os.environ.get(
            "ROADGUARD_DATABASE", str(project_dir / "instance" / "roadguard.sqlite3")
        ),
        UPLOAD_DIR=os.environ.get(
            "ROADGUARD_UPLOAD_DIR", str(project_dir / "instance" / "uploads")
        ),
        OUTPUT_DIR=os.environ.get(
            "ROADGUARD_OUTPUT_DIR", str(project_dir / "instance" / "outputs")
        ),
        MODEL_PATH=os.environ.get(
            "ROADGUARD_MODEL_PATH", str(project_dir / "yolo26n.pt")
        ),
        CORS_ORIGINS=[
            origin.strip()
            for origin in os.environ.get(
                "ROADGUARD_CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173",
            ).split(",")
            if origin.strip()
        ],
        MAX_CONTENT_LENGTH=500 * 1024 * 1024,
        HAZARD_REPO_ID="nsr51324/Road_Damage_Object_Detection",
        HAZARD_FILENAME="runs/detect/yolov8_road/weights/best.pt",
    )
    if test_config:
        app.config.update(test_config)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    for directory in (
        Path(app.config["DATABASE"]).parent,
        Path(app.config["UPLOAD_DIR"]),
        Path(app.config["OUTPUT_DIR"]),
    ):
        directory.mkdir(parents=True, exist_ok=True)
    init_db(app.config["DATABASE"])

    executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="roadguard-video")
    app.extensions["roadguard_executor"] = executor

    def run_job(video_id, input_path, output_path):
        try:
            update_video(
                app.config["DATABASE"], video_id, status="processing", error=None
            )
            process_video(
                database_path=app.config["DATABASE"],
                video_id=video_id,
                input_path=input_path,
                output_path=output_path,
                model_path=app.config["MODEL_PATH"],
                hazard_repo_id=app.config["HAZARD_REPO_ID"],
                hazard_filename=app.config["HAZARD_FILENAME"],
            )
            update_video(
                app.config["DATABASE"],
                video_id,
                status="completed",
                progress=100,
                output_path=str(output_path),
                error=None,
            )
        except Exception as exc:
            app.logger.exception("Video processing failed for job %s", video_id)
            update_video(
                app.config["DATABASE"],
                video_id,
                status="failed",
                error=str(exc),
            )
            try:
                Path(output_path).unlink(missing_ok=True)
            except OSError:
                app.logger.exception("Could not remove incomplete output for %s", video_id)

    def page_args(default_limit=100, max_limit=500):
        try:
            limit = int(request.args.get("limit", default_limit))
            offset = int(request.args.get("offset", 0))
        except ValueError:
            return None, None, (jsonify(error="limit and offset must be integers"), 400)
        if limit < 1 or limit > max_limit or offset < 0:
            return None, None, (
                jsonify(error=f"limit must be 1..{max_limit} and offset must be >= 0"),
                400,
            )
        return limit, offset, None

    @app.get("/api/health")
    def health():
        return jsonify(status="ok")

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        return jsonify(error=error.description), error.code

    @app.post("/api/videos")
    def upload_video():
        uploaded = request.files.get("video")
        if uploaded is None or not uploaded.filename:
            return jsonify(error="Provide a video file in the 'video' form field"), 400

        safe_name = secure_filename(uploaded.filename)
        extension = Path(safe_name).suffix.lower()
        if extension not in ALLOWED_VIDEO_EXTENSIONS:
            return jsonify(error="Unsupported video extension"), 415

        video_id = str(uuid4())
        job_dir = Path(app.config["UPLOAD_DIR"]) / video_id
        job_dir.mkdir(parents=True, exist_ok=False)
        input_path = job_dir / f"source{extension}"
        output_path = Path(app.config["OUTPUT_DIR"]) / video_id / "annotated.mp4"
        output_path.parent.mkdir(parents=True, exist_ok=True)
        try:
            uploaded.save(input_path)
            create_video(
                app.config["DATABASE"],
                video_id=video_id,
                original_filename=safe_name,
                input_path=str(input_path),
            )
            executor.submit(run_job, video_id, input_path, output_path)
        except Exception:
            app.logger.exception("Could not accept uploaded video")
            input_path.unlink(missing_ok=True)
            if get_video(app.config["DATABASE"], video_id) is not None:
                update_video(
                    app.config["DATABASE"],
                    video_id,
                    status="failed",
                    error="Could not queue the uploaded video",
                )
            return jsonify(error="Could not queue the uploaded video"), 500

        return (
            jsonify(
                video_id=video_id,
                status="queued",
                status_url=url_for("video_status", video_id=video_id),
                results_url=url_for("video_results", video_id=video_id),
            ),
            202,
        )

    @app.get("/api/videos/<video_id>/status")
    def video_status(video_id):
        video = get_video(app.config["DATABASE"], video_id)
        if video is None:
            return jsonify(error="Video job not found"), 404
        return jsonify(
            video_id=video["id"],
            status=video["status"],
            progress=video["progress"],
            total_frames=video["total_frames"],
            error=video["error"],
            annotated_video_url=(
                url_for("video_output", video_id=video_id)
                if video["status"] == "completed"
                else None
            ),
        )

    @app.get("/api/videos/<video_id>/results")
    def video_results(video_id):
        video = get_video(app.config["DATABASE"], video_id)
        if video is None:
            return jsonify(error="Video job not found"), 404
        limit, offset, error = page_args()
        if error:
            return error

        result = {
            "video_id": video_id,
            "status": video["status"],
            "progress": video["progress"],
            "error": video["error"],
            "annotated_video_url": (
                url_for("video_output", video_id=video_id)
                if video["status"] == "completed"
                else None
            ),
        }
        counts = get_event_counts(app.config["DATABASE"], video_id)
        for event_type in ("detections", "risks", "hazards"):
            result[event_type] = {
                "total": counts[event_type],
                "limit": limit,
                "offset": offset,
                "items": list_events(
                    app.config["DATABASE"], video_id, event_type, limit, offset
                ),
            }
        return jsonify(result)

    @app.get("/api/videos/<video_id>/output")
    def video_output(video_id):
        video = get_video(app.config["DATABASE"], video_id)
        if video is None:
            return jsonify(error="Video job not found"), 404
        if video["status"] != "completed":
            return jsonify(error="Annotated video is not ready"), 409
        output_path = Path(video["output_path"])
        if not output_path.is_file():
            return jsonify(error="Annotated video file is missing"), 404
        return send_file(output_path, mimetype="video/mp4")

    @app.get("/api/history")
    def history():
        limit, offset, error = page_args(default_limit=50, max_limit=100)
        if error:
            return error
        items = list_history(app.config["DATABASE"], limit, offset)
        for item in items:
            item["annotated_video_url"] = (
                url_for("video_output", video_id=item["id"])
                if item["status"] == "completed"
                else None
            )
        return jsonify(limit=limit, offset=offset, items=items)

    return app


app = create_app()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    app.run(host="127.0.0.1", port=5000, debug=False)
