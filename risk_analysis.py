import cv2
import math
from collections import defaultdict, deque
from ultralytics import YOLO

model = YOLO("yolo26n.pt")

cap = cv2.VideoCapture("road_video.mp4")

if not cap.isOpened():
    raise RuntimeError("Cannot open road video")

# Store recent center positions for each tracking ID
history = defaultdict(lambda: deque(maxlen=15))

# Track risk events without repeatedly reporting every frame
reported_events = set()

classes = {
    0: "Pedestrian",
    1: "Bicycle",
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck"
}

print("RoadGuard AI Risk Analysis Started")

while cap.isOpened():

    success, frame = cap.read()

    if not success:
        break

    results = model.track(
        frame,
        persist=True,
        tracker="bytetrack.yaml",
        classes=list(classes.keys()),
        conf=0.35,
        verbose=False
    )

    result = results[0]
    objects = []

    if result.boxes is not None and result.boxes.id is not None:

        boxes = result.boxes.xyxy.cpu().tolist()
        ids = result.boxes.id.int().cpu().tolist()
        class_ids = result.boxes.cls.int().cpu().tolist()

        for box, track_id, class_id in zip(
            boxes, ids, class_ids
        ):

            x1, y1, x2, y2 = box

            cx = int((x1 + x2) / 2)
            cy = int((y1 + y2) / 2)

            history[track_id].append((cx, cy))

            objects.append({
                "id": track_id,
                "class": classes[class_id],
                "position": (cx, cy)
            })

            cv2.circle(
                frame, (cx, cy), 4, (255, 255, 0), -1
            )

    # Compare tracked road users
    for i in range(len(objects)):

        for j in range(i + 1, len(objects)):

            a = objects[i]
            b = objects[j]

            # Only analyze pedestrian-vehicle interactions
            pair = {a["class"], b["class"]}

            if "Pedestrian" not in pair:
                continue

            if not pair.intersection(
                {"Car", "Motorcycle", "Bus", "Truck"}
            ):
                continue

            id_a = a["id"]
            id_b = b["id"]

            if len(history[id_a]) < 5:
                continue

            if len(history[id_b]) < 5:
                continue

            # Recent movement vectors
            ax1, ay1 = history[id_a][-5]
            ax2, ay2 = history[id_a][-1]

            bx1, by1 = history[id_b][-5]
            bx2, by2 = history[id_b][-1]

            va = (ax2 - ax1, ay2 - ay1)
            vb = (bx2 - bx1, by2 - by1)

            # Current relative positions
            dx = b["position"][0] - a["position"][0]
            dy = b["position"][1] - a["position"][1]

            distance = math.hypot(dx, dy)

            # Estimate whether the objects are approaching
            relative_motion = (
                (va[0] - vb[0]) * dx +
                (va[1] - vb[1]) * dy
            )

            approaching = relative_motion > 0

            # Basic heuristic, not a collision prediction
            risk = "LOW"

            if distance < 100 and approaching:
                risk = "MEDIUM"

            if distance < 55 and approaching:
                risk = "HIGH"

            if risk != "LOW":

                pair_key = tuple(sorted((id_a, id_b)))

                if pair_key not in reported_events:

                    reported_events.add(pair_key)

                    print(
                        f"{risk} RISK: "
                        f"{a['class']} ID {id_a} and "
                        f"{b['class']} ID {id_b}"
                    )

                color = (
                    (0, 165, 255)
                    if risk == "MEDIUM"
                    else (0, 0, 255)
                )

                cv2.line(
                    frame,
                    a["position"],
                    b["position"],
                    color,
                    2
                )

                cv2.putText(
                    frame,
                    f"{risk} RISK",
                    (30, 40),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.8,
                    color,
                    2
                )

    cv2.imshow("RoadGuard AI - Risk Analysis", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()

print("Risk analysis completed!")