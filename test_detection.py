from ultralytics import YOLO

# Load pretrained model
model = YOLO("yolo26n.pt")

# Target road-user classes
road_classes = [0, 1, 2, 3, 5, 7]

print("Starting RoadGuard AI detection...")

# Process road video
results = model.predict(
    source="road_video.mp4",
    classes=road_classes,
    conf=0.35,
    save=True,
    show=True
)

print("Detection completed successfully!")