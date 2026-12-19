# 🚦 RoadGuard AI
### AI-Based Predictive Road Safety and Accident Prevention System

**A computer-vision-based Proof of Concept for proactive road safety monitoring.**

RoadGuard AI analyses recorded road videos to detect vehicles and pedestrians, track their movements, identify potentially risky interactions, and detect visible road-surface hazards.

---

## 1. Theme

**Selected Theme:** Protecting Two-Wheeler Riders and Pedestrians.]

**Domain:** Artificial Intelligence | Computer Vision | Road Safety

RoadGuard AI addresses road safety through intelligent video analysis and technology-assisted identification of potentially hazardous situations.

---

## 2. Problem Definition and Road Users

### Problem Definition

Road users face safety risks due to vehicle movement, interactions between vehicles and pedestrians, and unsafe road conditions. Conventional video monitoring often requires people to manually observe footage to identify situations that may need attention.

RoadGuard AI aims to support proactive monitoring by analysing recorded road videos and highlighting potentially risky interactions and visible road hazards.

### Road Users and Places

**Road users who may benefit:**
- Pedestrians
- Two-wheeler riders
- Car and other vehicle drivers
- Cyclists
- Other road users

**Potential deployment locations:**
- Urban roads
- Road intersections
- Pedestrian crossings
- High-traffic areas
- Roads with visible surface damage

**When it is useful:** During road video review and monitoring, particularly when identifying interactions between road users or visible road hazards.

---

## 3. Proposed Solution and Novelty

### Proposed Solution

RoadGuard AI is a web-based platform where users upload recorded road videos for automated analysis.

The system combines four computer-vision and analysis components:

1. Vehicle and pedestrian detection.
2. Vehicle and pedestrian tracking.
3. Predictive risk analysis using heuristic rules.
4. Road hazard detection.

The results are made available through a web dashboard, with annotated video output and event information where supported.

### Novelty

The project brings multiple road-monitoring capabilities together in a single video-analysis workflow.

Instead of focusing only on detecting objects, RoadGuard AI also:
- Tracks detected road users across video frames.
- Analyses relative proximity and movement.
- Generates visual risk indicators.
- Identifies supported road-surface hazards.
- Combines the results in a central web application.

The novelty is in the integration of these capabilities into one accessible prototype.

---

## 4. How It Works

### System Architecture

```text
             USER
               |
               v
        React Web Application
               |
               v
          Video Upload
               |
               v
          Flask Backend
               |
               v
       Video Processing Pipeline
               |
       +-------+-------+
       |       |       |
       v       v       v
     YOLO   ByteTrack  Road Hazard
   Detection Tracking  Detection
       |       |       |
       +-------+-------+
               |
               v
        Predictive Risk
           Analysis
               |
               v
       Results and Events
               |
          +----+----+
          |         |
          v         v
       SQLite   Annotated Video
          |         |
          +----+----+
               |
               v
          Web Dashboard
```

### Component Details

**A. Object Detection**
- Uses a pretrained Ultralytics YOLO model.
- Detects supported classes such as people, bicycles, cars, motorcycles, buses and trucks.
- Displays bounding boxes around detected objects.

**B. Object Tracking**
- Uses ByteTrack to maintain object identities across frames.
- Assigns tracking IDs to detected objects.
- Helps analyse movement over time.

**C. Predictive Risk Analysis**
- Analyses object positions and movement.
- Uses proximity-based heuristic thresholds to identify potentially risky interactions.
- Generates warning indicators for configured risk levels.

**D. Road Hazard Detection**
- Uses a separate pretrained road-damage detection model.
- Identifies supported visible road-surface damage categories.
- Highlights detected hazards in video frames.

**E. Web Application and Storage**
- React provides the user interface.
- Flask handles backend processing and API requests.
- SQLite stores supported event information.
- The dashboard presents available processing results.

---

## 5. Setup, Data and Components

### Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Tailwind CSS |
| Backend | Python, Flask |
| Object Detection | Ultralytics YOLO |
| Object Tracking | ByteTrack |
| Video Processing | OpenCV |
| Risk Analysis | Python heuristic rules |
| Road Hazard Detection | Pretrained YOLO model |
| Database | SQLite |
| Communication | REST API, JSON |
| Deployment | Vercel and Render |

### Repository Structure

```text
RoadGuard-AI/
│
├── frontend/
├── roadguard_backend/
├── ultralytics/
│
├── app.py
├── download_model.py
├── hazard_detection.py
├── risk_analysis.py
├── test_detection.py
├── requirements.txt
├── BACKEND_README.md
├── Procfile
├── .gitignore
└── README.md
```

*Update this structure to match the final files and folders in the repository.*

### Prerequisites

- Python
- Node.js and npm
- Git
- Visual Studio Code
- Internet connection for installing dependencies and obtaining model weights

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Perarasu02/RoadGuard-AI.git
cd RoadGuard-AI
```

**2. Set up the backend**

```bash
python -m venv .venv
```

For Windows:

```powershell
.venv\Scripts\activate
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

**3. Start the backend**

```bash
python app.py
```

**4. Start the frontend**

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

### Data and Model Information

- Input: Recorded road video footage.
- Object detection: Pretrained YOLO model.
- Tracking: ByteTrack.
- Road hazard detection: Pretrained road-damage model obtained through Hugging Face.
- Risk analysis: Object position and movement information processed using heuristic rules.
- Storage: SQLite database for supported event records.

**Sample data:** Add a sample road video to the repository or provide a separate Google Drive link if its file size is large.

---

## 6. Results, Testing and Road Safety Impact

### Testing

The project includes separate components for:
- Vehicle and pedestrian detection.
- Object tracking.
- Risk analysis.
- Road hazard detection.

The integrated web application is intended to allow video upload, backend processing and viewing of the available results.

### Target Road Safety Impact

RoadGuard AI aims to:
- Reduce the manual effort involved in reviewing road footage.
- Make potentially risky interactions easier to identify.
- Bring attention to visible road-surface hazards.
- Support road safety awareness and further analysis.

### Measurement Criteria

The following metrics can be used to evaluate the prototype:

| Area | Measurement |
|---|---|
| Object detection | Precision, recall and detection accuracy |
| Object tracking | Tracking consistency and ID switches |
| Risk analysis | Correctness of alerts in labelled test scenarios |
| Hazard detection | Precision and recall for supported hazard classes |
| Processing | Video processing time and successful completion rate |

**Current limitation:** The risk-analysis component uses heuristic rules. Its warnings are not validated collision predictions or guaranteed accident probabilities.

Actual measured performance values should be added after testing with a labelled dataset and documented test conditions.

---

## 7. Demo and Pitch Links

### Live Project

**Frontend:** https://road-guard-ai-henna.vercel.app/

**Backend:** https://roadguard-ai-backend-p8iz.onrender.com

### Demo Video

https://drive.google.com/file/d/1zqMb-jT0oOFWavC9xa4hUMzvRxhM2m1D/view?usp=sharing


pitch links:
https://docs.google.com/presentation/d/1xqAub6aphWgPwDeXLhAfAh8bXDefxOdP/edit?usp=sharing&ouid=116070063389293405842&rtpof=true&sd=true

https://docs.google.com/presentation/d/18QDCQaNd805r1qW7uMVQHLQk3JNmacV1/edit?usp=sharing&ouid=116070063389293405842&rtpof=true&sd=true


The demonstration video should show the working application rather than presentation slides.

Suggested demonstration:
1. Introduce the road safety problem.
2. Open the RoadGuard AI website.
3. Upload a sample road video.
4. Show object detection and tracking.
5. Show risk alerts and road hazard detection.
6. Present the dashboard and available results.

### Pitch Deck

[Insert Google Drive pitch deck link]

---

## 8. Feasibility, Cost and Team

### Feasibility

RoadGuard AI is developed using accessible open-source software and pretrained computer-vision models.

The prototype can be demonstrated using a computer, recorded road footage and an internet connection.

**Potential deployment users:**
- Road safety monitoring teams.
- Traffic management organisations.
- Researchers working on intelligent transportation systems.
- Organisations reviewing road infrastructure conditions.

### Estimated Prototype Cost

| Resource | Estimated Cost |
|---|---:|
| Python, React, Flask and OpenCV | ₹0 |
| Open-source pretrained models | ₹0, subject to model licensing |
| Development tools | ₹0 |
| Hosting | Free-tier services used for the prototype, subject to provider limits |
| Existing computer and internet | Existing resources |

*These are indicative development estimates, not a commercial deployment quotation. Large-scale deployment may require additional computing, storage and maintenance costs.*

### Team Contributions

| Team Member | Responsibility |
|---|---|
| [Member 1] | Built the detection, tracking, risk and hazard modules. |
| [Member 2] | Built the Flask API and SQLite storage.|
| [Member 3] | Designed the React dashboard and results pages. |
| [Member 4] | Integrated, tested and presented the prototype. |



---

## Limitations and Future Enhancements

### Current Limitations
- The current prototype processes recorded road videos.
- Detection performance depends on video quality and visibility.
- Risk alerts use heuristic analysis and need further validation.
- Road hazard detection is limited to supported pretrained model classes.
- The system is not a certified real-time accident prevention service.

### Future Enhancements
- Live camera and CCTV integration.
- More advanced trajectory analysis.
- Improved collision-risk estimation and validation.
- GPS-based road hazard location tagging.
- Broader testing across different roads and weather conditions.
- Integration with intelligent traffic management systems.

---

## Acknowledgements

We acknowledge the open-source technologies and pretrained models used in this project, including Ultralytics YOLO, ByteTrack, OpenCV, Flask and React.

---

**RoadGuard AI — Towards Safer Roads Through Intelligent Video Analysis.** 🚦

**GitHub Repository:** https://github.com/Perarasu02/RoadGuard-AI
