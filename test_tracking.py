import cv2
from ultralytics import YOLO

# Load our existing pretrained model
model = YOLO("yolo26n.pt")

# Open road video
cap = cv2.VideoCapture("road_video.mp4")

if not cap.isOpened():
    print("Error: Cannot open road video")
    exit()

# Video properties
fps = cap.get(cv2.CAP_PROP_FPS)
width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

if fps <= 0:
    fps = 30

# Save tracked output
writer = cv2.VideoWriter(
    "roadguard_tracking.mp4",
    cv2.VideoWriter_fourcc(*"mp4v"),
    fps,
    (width, height)
)

# COCO classes:
# Person, Bicycle, Car, Motorcycle, Bus, Truck
road_classes = [0, 1, 2, 3, 5, 7]

print("RoadGuard AI tracking started...")

while cap.isOpened():

    success, frame = cap.read()

    if not success:
        break

    # Detect and track objects using ByteTrack
    results = model.track(
        frame,
        persist=True,
        tracker="bytetrack.yaml",
        classes=road_classes,
        conf=0.35,
        verbose=False
    )

    result = results[0]

    # Draw bounding boxes and tracking IDs
    annotated_frame = result.plot()

    # Print IDs detected in this frame
    if result.boxes is not None and result.boxes.id is not None:

        ids = result.boxes.id.int().cpu().tolist()
        print("Tracking IDs:", ids)

    # Save processed frame
    writer.write(annotated_frame)

    # Display tracking
    cv2.imshow("RoadGuard AI - Object Tracking", annotated_frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
writer.release()
cv2.destroyAllWindows()

print("Tracking completed!")
print("Saved output: roadguard_tracking.mp4")