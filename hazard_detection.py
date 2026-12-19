from huggingface_hub import hf_hub_download
from ultralytics import YOLO

print("Downloading road damage model...")

weights_path = hf_hub_download(
    repo_id="nsr51324/Road_Damage_Object_Detection",
    filename="runs/detect/yolov8_road/weights/best.pt"
)

print("Loading road damage model...")

model = YOLO(weights_path)

print("Available hazard classes:", model.names)

print("Starting road hazard detection...")

results = model.predict(
    source="road_video.mp4",
    conf=0.25,
    save=True,
    project="runs/roadguard",
    name="hazard_detection",
    exist_ok=True
)

print("Road hazard detection completed!")
print("Check runs/roadguard/hazard_detection for the output.")