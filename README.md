# Data QA Academy

A minimalist, interactive all-in-one training studio for **Data Annotation & Data Quality Assurance (Data QA)** specialists covering Computer Vision, NLP / RLHF, Audio / ASR, and Statistical Inter-Annotator Agreement (IAA).

**Live App:** [https://putrairfan03.github.io/data-qa-academy/](https://putrairfan03.github.io/data-qa-academy/)  
**CV, Robotics & SQL/Python QA Playbook:** [https://putrairfan03.github.io/data-qa-academy/DataAnnotationPrep.html](https://putrairfan03.github.io/data-qa-academy/DataAnnotationPrep.html)

## Features

- **7-Module Curriculum & Active Recall Flashcards** — ML dataset splits, production QA pipelines, Computer Vision (tightness, occlusion vs. truncation, polygons, video ID switches, 3D LiDAR), NLP/RLHF (NER span hygiene, SFT negative constraints, 3H preference ranking, verbosity bias, false refusals), Audio/ASR (True Verbatim vs. Clean Read, 50–150ms boundary padding, diarization), QA Metrics, and First-30-Days workflows.
- **3 Hands-On QA Simulator Workbenches**:
  - **Computer Vision Lab**: Interactive 6-target urban scene audit with Gamma Boost toggle and a real-time **IoU Threshold Sandbox**.
  - **NLP & RLHF Lab**: Tickable constraint auditing across hallucination, verbosity bias, false safety refusal, and NER token boundaries.
  - **Audio & Diarization Lab**: Acoustic timeline audit with Web Audio API synthetic boundary playback (hear clean 100ms padding vs. clipped speech onsets).
- **Live Statistical QA Calculators**:
  - **Cohen's Kappa ($\kappa$)** 2×2 matrix with one-click *Class-Imbalance Paradox* preset.
  - **Precision, Recall & $F_1$** automated annotator coaching diagnostic.
  - **Word-Diff ASR Word Error Rate (WER)** Levenshtein calculator.
- **Desk Handbook & Templates** — Interactive 3-Part Constructive QA Feedback Builder, one-click copy Escalation Tickets, and Top 10 Qualification Test Traps checklist.
- **15-Question Certification Mock Exam** — Instant domain breakdown and detailed audit rationales.
- **CV, Robotics & Spatial Intelligence QA Playbook (`DataAnnotationPrep.html`)** — Dedicated dark-navy engineering module covering 3D LiDAR Point Clouds, Video Tracking ID persistence, Multimodal VLA robotics labeling, interactive IoU & Cohen's Kappa calibration sliders, 5 production SQL & Python (`pandas`/`NumPy`) dataset audit scripts, Root-Cause Analysis scenarios, and structured STAR case studies.
- **Minimalist Design + Micro-Interactions** — Sliding magnetic navigation indicator, SVG progress ring, `Ctrl+K` quick-jump command palette, light/dark studio themes, and zero build dependencies.

## Run Locally

Open `index.html` directly in any modern browser, or serve statically:

```bash
npx serve .
```
