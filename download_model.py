from ultralytics import YOLO

print("Downloading pretrained YOLO model...")

model = YOLO("yolo26n.pt")

print("Model loaded successfully!")
print("Model path:", model.ckpt_path)