import math
import subprocess
from collections import defaultdict, deque
from pathlib import Path

import cv2
import imageio_ffmpeg
from huggingface_hub import hf_hub_download
from ultralytics import YOLO

from roadguard_backend.database import insert_events, update_video


ROAD_CLASSES = {
    0: "Pedestrian",
    1: "Bicycle",
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck",
}
VEHICLE_CLASSES = {"Car", "Motorcycle", "Bus", "Truck"}
CONFIDENCE = 0.35
HAZARD_CONFIDENCE = 0.25
BATCH_SIZE = 250


def _class_name(names, class_id):
    if isinstance(names, dict):
        return str(names.get(class_id, class_id))
    try:
        return str(names[class_id])
    except (IndexError, TypeError):
        return str(class_id)


def _draw_hazards(frame, boxes, names):
    if boxes is None:
        return
    coordinates = boxes.xyxy.cpu().tolist()
    class_ids = boxes.cls.int().cpu().tolist()
    confidences = boxes.conf.cpu().tolist()
    for box, class_id, confidence in zip(coordinates, class_ids, confidences):
        x1, y1, x2, y2 = (int(value) for value in box)
        label = f"{_class_name(names, class_id)} {confidence:.2f}"
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 255), 2)
        cv2.putText(
            frame,
            label,
            (x1, max(y1 - 8, 20)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (0, 255, 255),
            2,
        )


def _analyze_risk(objects, history, reported_events, frame_number):
    risk_events = []
    active_risks = []
    for index, first in enumerate(objects):
        for second in objects[index + 1 :]:
            pair_classes = {first["class"], second["class"]}
            if "Pedestrian" not in pair_classes or not pair_classes.intersection(
                VEHICLE_CLASSES
            ):
                continue

            id_a = first["id"]
            id_b = second["id"]
            if len(history[id_a]) < 5 or len(history[id_b]) < 5:
                continue

            ax1, ay1 = history[id_a][-5]
            ax2, ay2 = history[id_a][-1]
            bx1, by1 = history[id_b][-5]
            bx2, by2 = history[id_b][-1]
            va = (ax2 - ax1, ay2 - ay1)
            vb = (bx2 - bx1, by2 - by1)
            dx = second["position"][0] - first["position"][0]
            dy = second["position"][1] - first["position"][1]
            distance = math.hypot(dx, dy)
            relative_motion = (va[0] - vb[0]) * dx + (va[1] - vb[1]) * dy
            approaching = relative_motion > 0

            risk = "LOW"
            if distance < 100 and approaching:
                risk = "MEDIUM"
            if distance < 55 and approaching:
                risk = "HIGH"
            if risk == "LOW":
                continue

            pair_key = tuple(sorted((id_a, id_b)))
            if pair_key not in reported_events:
                reported_events.add(pair_key)
                risk_events.append(
                    (
                        frame_number,
                        id_a,
                        first["class"],
                        id_b,
                        second["class"],
                        risk,
                        distance,
                    )
                )
            active_risks.append((first["position"], second["position"], risk))
    return risk_events, active_risks


def _flush(database_path, video_id, detections, risks, hazards):
    if detections or risks or hazards:
        insert_events(database_path, video_id, detections, risks, hazards)
        detections.clear()
        risks.clear()
        hazards.clear()


def process_video(
    database_path,
    video_id,
    input_path,
    output_path,
    model_path,
    hazard_repo_id,
    hazard_filename,
):
    model_file = Path(model_path)
    if not model_file.is_file():
        raise FileNotFoundError(f"Road-user model file not found: {model_file}")
    if not Path(input_path).is_file():
        raise FileNotFoundError(f"Uploaded video file not found: {input_path}")

    capture = cv2.VideoCapture(str(input_path))
    if not capture.isOpened():
        capture.release()
        raise RuntimeError("Cannot open uploaded video")

    writer = None
    output_path = Path(output_path)
    intermediate_path = output_path.with_name(f"{output_path.stem}.opencv.mp4")
    detections = []
    risks = []
    hazards = []
    frame_number = 0
    total_frames = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = capture.get(cv2.CAP_PROP_FPS)
    width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))

    if width <= 0 or height <= 0:
        capture.release()
        raise RuntimeError("Uploaded video has invalid frame dimensions")
    if fps <= 0:
        fps = 30

    try:
        model = YOLO(str(model_file))
        try:
            hazard_weights = hf_hub_download(
                repo_id=hazard_repo_id,
                filename=hazard_filename,
            )
        except Exception as exc:
            raise RuntimeError(
                "Could not download or locate the road-hazard model from Hugging Face"
            ) from exc
        if not Path(hazard_weights).is_file():
            raise FileNotFoundError(
                f"Road-hazard model file not found after download: {hazard_weights}"
            )
        hazard_model = YOLO(hazard_weights)

        output_path.parent.mkdir(parents=True, exist_ok=True)
        writer = cv2.VideoWriter(
            str(intermediate_path),
            cv2.VideoWriter_fourcc(*"mp4v"),
            fps,
            (width, height),
        )
        if not writer.isOpened():
            raise RuntimeError("Cannot create annotated output video")

        history = defaultdict(lambda: deque(maxlen=15))
        reported_events = set()

        while capture.isOpened():
            success, frame = capture.read()
            if not success:
                break
            frame_number += 1

            tracked_result = model.track(
                frame,
                persist=True,
                tracker="bytetrack.yaml",
                classes=list(ROAD_CLASSES),
                conf=CONFIDENCE,
                verbose=False,
            )[0]
            hazard_result = hazard_model.predict(
                frame,
                conf=HAZARD_CONFIDENCE,
                verbose=False,
            )[0]

            annotated = tracked_result.plot()
            hazard_boxes = hazard_result.boxes
            _draw_hazards(annotated, hazard_boxes, hazard_result.names)

            objects = []
            tracked_boxes = tracked_result.boxes
            if tracked_boxes is not None and len(tracked_boxes):
                coordinates = tracked_boxes.xyxy.cpu().tolist()
                class_ids = tracked_boxes.cls.int().cpu().tolist()
                confidences = tracked_boxes.conf.cpu().tolist()
                track_ids = (
                    tracked_boxes.id.int().cpu().tolist()
                    if tracked_boxes.id is not None
                    else [None] * len(coordinates)
                )
                for box, track_id, class_id, confidence in zip(
                    coordinates, track_ids, class_ids, confidences
                ):
                    x1, y1, x2, y2 = box
                    detections.append(
                        (
                            frame_number,
                            track_id,
                            class_id,
                            _class_name(tracked_result.names, class_id),
                            confidence,
                            x1,
                            y1,
                            x2,
                            y2,
                        )
                    )
                    if track_id is None or class_id not in ROAD_CLASSES:
                        continue
                    center = (int((x1 + x2) / 2), int((y1 + y2) / 2))
                    history[track_id].append(center)
                    objects.append(
                        {
                            "id": track_id,
                            "class": ROAD_CLASSES[class_id],
                            "position": center,
                        }
                    )

            risk_events, active_risks = _analyze_risk(
                objects, history, reported_events, frame_number
            )
            risks.extend(risk_events)
            for position_a, position_b, risk in active_risks:
                color = (0, 165, 255) if risk == "MEDIUM" else (0, 0, 255)
                cv2.line(annotated, position_a, position_b, color, 2)
                cv2.putText(
                    annotated,
                    f"{risk} RISK",
                    (30, 40),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.8,
                    color,
                    2,
                )

            if hazard_boxes is not None and len(hazard_boxes):
                hazard_coordinates = hazard_boxes.xyxy.cpu().tolist()
                hazard_classes = hazard_boxes.cls.int().cpu().tolist()
                hazard_confidences = hazard_boxes.conf.cpu().tolist()
                for box, class_id, confidence in zip(
                    hazard_coordinates, hazard_classes, hazard_confidences
                ):
                    hazards.append(
                        (
                            frame_number,
                            class_id,
                            _class_name(hazard_result.names, class_id),
                            confidence,
                            *box,
                        )
                    )

            writer.write(annotated)
            if (
                len(detections) + len(risks) + len(hazards) >= BATCH_SIZE
            ):
                _flush(database_path, video_id, detections, risks, hazards)

            if frame_number % 10 == 0:
                progress = (
                    min(99, int(frame_number * 100 / total_frames))
                    if total_frames > 0
                    else 0
                )
                update_video(
                    database_path,
                    video_id,
                    progress=progress,
                    total_frames=total_frames if total_frames > 0 else None,
                )

        if frame_number == 0:
            raise RuntimeError("Uploaded video contains no readable frames")
        _flush(database_path, video_id, detections, risks, hazards)
        update_video(
            database_path,
            video_id,
            total_frames=total_frames if total_frames > 0 else frame_number,
        )
        writer.release()
        writer = None
        try:
            subprocess.run(
                [
                    imageio_ffmpeg.get_ffmpeg_exe(),
                    "-y",
                    "-i",
                    str(intermediate_path),
                    "-an",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "fast",
                    "-crf",
                    "23",
                    "-pix_fmt",
                    "yuv420p",
                    "-movflags",
                    "+faststart",
                    str(output_path),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
                text=True,
            )
        except subprocess.CalledProcessError as exc:
            details = (exc.stderr or "").strip().splitlines()
            message = details[-1] if details else "FFmpeg returned a non-zero exit code"
            raise RuntimeError(
                f"Could not encode browser-playable annotated video: {message}"
            ) from exc
        finally:
            intermediate_path.unlink(missing_ok=True)
    finally:
        capture.release()
        if writer is not None:
            writer.release()
        if not output_path.is_file():
            intermediate_path.unlink(missing_ok=True)

    if not output_path.is_file() or output_path.stat().st_size == 0:
        raise RuntimeError("Annotated video output was not generated")
