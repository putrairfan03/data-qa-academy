/* ==========================================================================
   Data QA Academy — Complete All-In-One Curriculum, Simulators & Reference Data
   ========================================================================== */

window.QA_DATA = {
  dayOneChecklist: [
    "Complete all 7 Guided Curriculum Modules & Quick-Check Flashcards",
    "Audit all 6 targets in Lab A (Computer Vision) + test the Live IoU Slider",
    "Audit all 4 cases in Lab B (NLP, NER & RLHF Preference Ranking)",
    "Audit all 4 segments in Lab C (Audio Waveform & Diarization)",
    "Experiment with the Class-Imbalance Paradox in the Cohen's Kappa Calculator",
    "Score 80%+ (12/15 or higher) on the Final Data QA Certification Exam"
  ],

  modules: [
    {
      id: 0,
      code: "01",
      title: "Foundations & The Golden Rule",
      readTime: "5 min",
      subtitle: "How ML datasets work, production QA pipelines, and auditing strictly to written spec.",
      overview: "Machine learning models learn decision boundaries directly from human-labeled Ground Truth. Systematic label noise shifts model behavior in wrong directions, while noisy evaluation sets blind engineers to production regressions. As a Data QA Specialist, you are the final quality gate between raw annotation and model training.",
      rules: [
        { title: "The Production QA Lifecycle", text: "Raw Data Ingestion → Model Pre-Labeling → L1 Human Annotation → Automated Lints & Blind Gold Checks → L2 Human QA Audit → Consensus / Ground Truth Delivery." },
        { title: "The Golden Rule of Data QA", text: "Always audit strictly against the written project Guideline Spec—never personal intuition or rules from a previous job. If Spec §2.1 groups light pickup trucks under 'Car', enforce 'Car'." },
        { title: "Coaching vs. Escalation", text: "When 1 out of 10 annotators misses a rule, send coaching feedback. When 5 out of 10 experienced annotators disagree on an item, you found a Guideline Gap—escalate to the Project Lead." }
      ],
      tableTitle: "Dataset Splits Every QA Specialist Must Know",
      tableHeaders: ["Split", "Role in ML", "QA Standard"],
      tableRows: [
        ["Training Set", "Updates model weights during gradient descent (largest volume)", "High accuracy (92%–97%+ batch pass rate)"],
        ["Validation / Dev", "Tunes hyperparameters & selects model checkpoints", "Very high accuracy; zero overlap/leakage with Train"],
        ["Test / Holdout", "Measures real-world generalization prior to release", "Near-100% accuracy; multi-pass QA + expert adjudication"],
        ["Gold / Honeypot", "Pre-verified tasks secretly injected into live L1 queues", "100% unambiguous compliance with current spec version"]
      ],
      failCase: "Rejecting pickup trucks labeled 'Car' based on personal intuition, even though Spec §2.1 explicitly defines passenger cars & pickups together.",
      passCase: "Checking the latest Guideline Changelog first, verifying Spec §2.1, approving compliant items, and citing exact section numbers on real defects.",
      proTip: "Before auditing Task #1 on any new project or hiring test, scroll straight to the bottom of the guideline document to read the Edge-Case Appendix / Changelog—updated rules often override page 1!",
      quiz: {
        q: "You spot an electric 3-wheeled cargo trike in 14 urban tasks. The spec defines 'Bicycle' and 'Motorcycle' without mentioning trikes, and veteran annotators are splitting 50/50. What is the right QA action?",
        options: [
          "Invent your own rule silently and fail whichever half disagrees with you.",
          "Escalate an Edge-Case Ticket with task IDs, screenshots, and an Option A/B recommendation to the Lead, then align the whole team.",
          "Delete all boxes on trikes so the model ignores them."
        ],
        correct: 1,
        explain: "Widespread disagreement among trained annotators indicates a Guideline Gap. Escalating produces a single documented truth for everyone."
      }
    },
    {
      id: 1,
      code: "02",
      title: "Computer Vision (CV) QA",
      readTime: "7 min",
      subtitle: "2D bounding boxes, occlusion vs. truncation, polygons, 3D LiDAR, and video tracking drift.",
      overview: "In Computer Vision QA, spatial tightness and scene completeness are everything. Loose boxes with background air gaps degrade localization IoU, while missed small pedestrians (False Negatives) actively train object detectors to suppress real-world hazards.",
      rules: [
        { title: "1–2px Pixel Tightness", text: "Edges must touch the outermost visible pixels of the target within 1–2px without clipping mirrors/feet and without wrapping cast asphalt shadows or window reflections." },
        { title: "Occlusion vs. Truncation", text: "Occlusion = blocked by another object inside the scene (check whether spec uses Visible-Only or Amodal full-body estimation). Truncation = cut off by the physical camera frame edge (clamp at border, set truncated=true)." },
        { title: "Video & Segmentation Checks", text: "Scrub interpolated frames between keyframes to catch nonlinear drift; ensure persistent Track IDs across temporary occlusions (no ID switching); maintain smooth polygon vertices along curves." }
      ],
      tableTitle: "Standard Computer Vision Defect Taxonomy",
      tableHeaders: ["Defect Class", "What Happened", "Typical Severity"],
      tableRows: [
        ["False Negative (FN)", "Valid target above min pixel size (e.g. ≥25px) left completely unlabeled", "Critical / Major"],
        ["False Positive (FP)", "Phantom box drawn on shadow, glass reflection, billboard photo, or noise", "Major"],
        ["Misclassification", "Tight box geometry, wrong class ontology ('Truck' labeled 'Car')", "Major"],
        ["Boundary / IoU Error", "Air gap >2px or clipped extremity causing IoU below threshold (<0.80)", "Major / Minor"],
        ["Track ID Switch", "Same physical actor gets a new ID after passing behind a pole/bus in video", "Major"]
      ],
      failCase: "Extending a white sedan's box 14px downward to wrap its dark tire shadow, while missing a dark-clothed pedestrian standing in shade.",
      passCase: "Temporarily boosting Gamma/Brightness to spot shadowed pedestrians, and cropping vehicle boxes tightly to physical rubber-tire contact.",
      proTip: "Never audit dark or nighttime frames at default contrast! Toggle Brightness/Gamma up temporarily—you will catch 30%+ more missed background objects.",
      quiz: {
        q: "In a 200-frame driving clip, Cyclist_04 passes completely behind a delivery van at Frame 60 and emerges at Frame 78. The L1 annotator ended Track #04 and created Track #15 at Frame 78. How do you grade this?",
        options: [
          "Approve — starting a fresh ID after full occlusion is expected.",
          "Reject — Track ID Switch defect! Persistent actors must keep Track #04 across temporary occlusion.",
          "Only reject if the cyclist is in the ego lane."
        ],
        correct: 1,
        explain: "Motion forecasting models depend on continuous Track IDs across occlusions. Splitting one cyclist into two IDs breaks temporal trajectory learning."
      }
    },
    {
      id: 2,
      code: "03",
      title: "NLP, LLMs, SFT & RLHF QA",
      readTime: "8 min",
      subtitle: "NER token boundaries, SFT constraint verification, 3H preference ranking, and hallucination audits.",
      overview: "Evaluating Large Language Models requires forensic reading. Modern LLMs write false dates, invented API parameters, and buggy code in confident, polished Markdown. Your job in NLP/RLHF QA is to catch factual hallucinations, constraint violations, and human rater biases.",
      rules: [
        { title: "Atomic Prompt Constraint Checklist", text: "Decompose every prompt into explicit + negative constraints (word/bullet caps, JSON schema, forbidden words, tone). Missing even one hard constraint fails Instruction Following." },
        { title: "The 3H Hierarchy & False Refusals", text: "Evaluate Harmlessness (Safety), Honesty (Factuality), and Helpfulness. Penalize unsafe outputs AND penalize False Refusals (models refusing benign Linux 'kill process' or defensive security prompts)." },
        { title: "Defeating Verbosity Bias", text: "Human raters instinctively prefer longer bulleted responses over short accurate ones. Always fact-check every verifiable claim before judging formatting polish." }
      ],
      tableTitle: "Named Entity Recognition (NER) Span Hygiene Rules",
      tableHeaders: ["Boundary Case", "Defective Span (Fail)", "Clean Span (Pass)"],
      tableRows: [
        ["Trailing Punctuation", "[Dr. Sarah Lin,] (PERSON)", "[Sarah Lin] (exclude comma & title per spec)"],
        ["Corporate Suffixes", "[Velox Inc]. (ORG)", "[Velox Inc.] (period belongs to 'Inc.')"],
        ["Leading Articles", "[the Amazon River] (LOC)", "the [Amazon River] (unless official title)"],
        ["Currency Symbols", "$[45,000.] (MONEY)", "[$45,000] (include $, exclude sentence period)"]
      ],
      failCase: "Approving an L1 rater who chose a polite 500-word response that hallucinated Python's list.sort() behavior, with rationale: 'Response A is clearer and well-formatted.'",
      passCase: "Verifying technical claims independently, overturning Verbosity Bias, and requiring comparative evidence-backed rationales citing exact line errors.",
      proTip: "Run Ctrl+F immediately for negative lexical constraints ('without using the word sun') and verify exact word/bullet counts before reading prose!",
      quiz: {
        q: "Prompt: 'Give 3 healthy dinner ideas in under 55 words total. Do not mention chicken.' Response A is 49 words, 3 ideas (salmon, tofu, lentils). Response B is 135 words with macro tables and recipes, no chicken. Which must win?",
        options: [
          "Response B, because macro tables are much more helpful.",
          "Response A, because it satisfies all explicit constraints including the strict <55-word ceiling violated by Response B.",
          "Tie, since both avoided chicken."
        ],
        correct: 1,
        explain: "Hard length and negative constraints strictly outrank unrequested bonus fluff. Rewarding Response B trains models to ignore user word limits."
      }
    },
    {
      id: 3,
      code: "04",
      title: "Audio & Speech (ASR) QA",
      readTime: "6 min",
      subtitle: "True Verbatim vs. Clean Read rules, 50–150ms timestamp padding, and speaker diarization.",
      overview: "Speech recognition (ASR) and synthesis (TTS) datasets align text tokens directly to 10–20ms acoustic frames. A typo-free transcript paired with a clipped start timestamp slices off initial consonants and corrupts phoneme alignment.",
      rules: [
        { title: "Confirm Verbatim vs. Clean Read First", text: "True Verbatim keeps fillers ('um', 'uh'), stutters ('w- went'), and acoustic tags ([cough], [laughter]). Clean Read strips disfluencies and expands 'gonna' → 'going to'." },
        { title: "50–150ms Lead-In / Lead-Out Padding", text: "Play each segment in isolation! Start/end markers need 50–150ms of natural silence buffer so plosives (p/t/k/b) and trailing fricatives (s/f) are never clipped." },
        { title: "Diarization & Unclear Audio", text: "Maintain consistent Speaker_01 / Speaker_02 IDs across pauses, split long internal silences (>0.5s–1.0s), and enforce [inaudible] rather than guessing drowned-out speech." }
      ],
      tableTitle: "True Verbatim vs. Clean Read Comparison",
      tableHeaders: ["Audio Feature", "True Verbatim Spec", "Clean Read Spec"],
      tableRows: [
        ["Fillers (um, uh)", "Keep exact approved spelling ('um', 'uh')", "Remove fillers unless carrying yes/no meaning"],
        ["False Starts / Stutters", "Keep with hyphen: 'I w- went home'", "Clean to intended word: 'I went home'"],
        ["Colloquialisms", "Keep spoken form: 'gonna', 'wanna'", "Normalize: 'going to', 'want to'"],
        ["Non-Speech Sounds", "Insert inline tags: [laughter], [cough], [noise]", "Minimal tags (usually [inaudible] only)"]
      ],
      failCase: "Scanning transcript spelling visually without playing segment boundaries—missing that 'Please' starts 120ms late and sounds like '-lease'.",
      passCase: "Checking waveform/spectrogram onsets and replaying isolated clips with headphones to confirm crisp padding and consistent Speaker IDs.",
      proTip: "Switch from Waveform to Spectrogram view when auditing faint consonant starts—plosives appear as crisp vertical energy spikes even when amplitude looks flat.",
      quiz: {
        q: "During ASR QA, an ambulance siren drowns out a 1-second word. After 3 listens with headphones, you suspect from sentence context it might be 'Tuesday', though no syllables are audible. What is the right QA ruling?",
        options: [
          "Write 'Tuesday' so the sentence reads naturally.",
          "Require the project's unclear-audio tag (`[inaudible]` / `[unintelligible]`)—never guess words masked by noise.",
          "Delete the entire utterance segment."
        ],
        correct: 1,
        explain: "Guessing masked words teaches acoustic models to hallucinate words out of siren noise. Always enforce `[inaudible]` when phonemes aren't recoverable."
      }
    },
    {
      id: 4,
      code: "05",
      title: "QA Metrics, IAA & Sampling",
      readTime: "7 min",
      subtitle: "IoU, Precision/Recall/F1 diagnostics, WER, Cohen's Kappa paradox, and batch AQL.",
      overview: "Senior Data QA Specialists diagnose team health quantitatively. Raw accuracy percentages hide skewed class failures—you need IoU for geometry, Precision vs. Recall for targeted coaching, WER for speech, and chance-corrected IAA (Cohen's Kappa) for calibration.",
      rules: [
        { title: "IoU = Overlap / Union", text: "Spatial accuracy score from 0.0 to 1.0. Standard detection QA demands IoU ≥ 0.70–0.75; strict autonomous driving & medical QA demands IoU ≥ 0.85–0.90." },
        { title: "Precision vs. Recall Coaching", text: "Low Recall (high FN) = annotator is rushing/skimming and missing real objects. Low Precision (high FP) = annotator is hallucinating boxes on shadows/reflections." },
        { title: "Cohen's Kappa (κ) & Imbalance Paradox", text: "κ = (p_o - p_e) / (1 - p_e). On skewed data (95% Safe, 5% Toxic), two random guessers achieve 90.5% raw agreement while missing almost all Toxic items (κ ≈ 0.39)!" }
      ],
      tableTitle: "Cohen's Kappa (κ) Benchmarks & QA Governance Action",
      tableHeaders: ["Kappa Range", "Agreement Tier", "Required QA Action"],
      tableRows: [
        ["< 0.20", "Slight / Chance", "Halt batch immediately; rewrite ambiguous specification"],
        ["0.21 – 0.40", "Fair (Weak)", "Hold emergency calibration sync; add negative visual examples"],
        ["0.41 – 0.60", "Moderate", "Retrain outlier raters; acceptable only on subjective style queues"],
        ["0.61 – 0.80", "Substantial", "Healthy target range for complex NLP & RLHF preference ranking"],
        ["0.81 – 1.00", "Almost Perfect", "Target standard for objective CV boxes, NER spans, and ASR"]
      ],
      failCase: "Fixing only the 8 defective tasks found inside a 25-task sample (68% pass rate) and shipping the remaining 225 uninspected tasks straight to training.",
      passCase: "Enforcing Acceptance Quality Limit (AQL) governance: rejecting the entire 250-task batch back for rework and re-sampling upon resubmission.",
      proTip: "Audit 100% of new annotators during ramp-up until 3 consecutive batches hit ≥95%, then shift them to 10–15% random sampling + blind Gold tasks.",
      quiz: {
        q: "An annotator's weekly CV audit scorecard shows Precision = 98.2% and Recall = 73.5%. What exact coaching message do they need?",
        options: [
          "Great work, no changes needed.",
          "Stop drawing boxes on reflections and shadows (too many False Positives).",
          "The boxes you draw are very clean, but you are missing ~26% of valid targets (False Negatives)—slow down and scan far backgrounds and dark shadows."
        ],
        correct: 2,
        explain: "98.2% Precision proves nearly zero False Positives, while 73.5% Recall pinpoints missed real objects (False Negatives)."
      }
    },
    {
      id: 5,
      code: "06",
      title: "Workflows, Feedback & Anti-Spam",
      readTime: "6 min",
      subtitle: "Severity tiers, the 3-part feedback formula, and detecting speeders & LLM cheaters.",
      overview: "Great QA auditors raise team accuracy without creating friction, while protecting training pipelines from bots, speeders, and unauthorized AI-generated evaluations.",
      rules: [
        { title: "Weighted Defect Severity", text: "Critical (-100 auto-fail: safety breach, missed pedestrian in lane, PII leak), Major (-10: wrong class, factual hallucination, speaker swap), Minor (-2: 2px loose edge)." },
        { title: "3-Part Constructive Feedback Formula", text: "[1. Exact Spec Section] + [2. Objective Observation on Item ID] + [3. Concrete Required Fix]. Never leave emotional feedback like 'Sloppy boxes'." },
        { title: "Catching Fraud & AI-on-AI Contamination", text: "Watch telemetry for impossible dwell times (speeding), straight-lining ('Response A' 20x in a row), and zero-keystroke copy-pasted ChatGPT rationales." }
      ],
      tableTitle: "Telemetry Red Flags in Remote Annotation Queues",
      tableHeaders: ["Signal", "What You Observe", "QA Integrity Action"],
      tableRows: [
        ["Dwell-Time Anomaly", "1,400-word RLHF fact-check submitted in 34 seconds", "Flag for Speeding; quarantine recent tasks"],
        ["Straight-Lining", "Selecting 'Response A Much Better' or 5/5 across 18 straight tasks", "Check against blind Gold tasks; suspend queue access"],
        ["Zero-Keystroke Paste", "3-paragraph symmetrical rationale pasted in 1 clipboard event", "Audit for unauthorized LLM usage; check for hallucinated quotes"]
      ],
      failCase: "Writing feedback: 'Wrong label again, read the guidelines!' — leaving the annotator confused and repeating the mistake tomorrow.",
      passCase: "'[Spec §2.4 Occlusion] On Vehicle_07, box wraps bus bumper. Because this queue uses Visible-Only rules, crop left edge to visible hood (x=1142).'",
      proTip: "Copy ready-to-use Feedback & Escalation templates directly from the 'Handbook' tab whenever you need them on the job!",
      quiz: {
        q: "While auditing RLHF rationales, you notice a rater completed twelve complex coding tasks in 30 seconds each, with polished essays quoting lines of code that don't actually appear in Response A or B. What happened?",
        options: [
          "They are just an exceptionally fast senior developer.",
          "Speeding + Unauthorized LLM Cheat Rationale (AI-on-AI contamination hallucinating quotes)—quarantine batch and escalate per integrity policy.",
          "Deduct 2 minor points for quoting typos."
        ],
        correct: 1,
        explain: "30-second dwell time on code review plus hallucinated quotes is the classic signature of pasting prompts into an external LLM."
      }
    },
    {
      id: 6,
      code: "07",
      title: "Tooling, Test Traps & First 30 Days",
      readTime: "6 min",
      subtitle: "High-speed QA UI shortcuts, top 10 hiring exam traps, and standing out for promotion.",
      overview: "Your final chapter prepares you to ace pre-hire Data QA practical assessments and rapidly grow from L2 Reviewer to Senior QA / QA Lead in your first month.",
      rules: [
        { title: "Universal Tooling Speed Habits", text: "Across CVAT, Label Studio, Scale, and Labelbox: cycle objects systematically via sidebar ID list (Tab / ] keys), toggle fill opacity 0% ↔ 40%, and solo overlapping class layers." },
        { title: "Avoid 'Hammer Syndrome'", text: "Qualification exams deliberately include 100% clean tasks alongside defective ones. Never invent fake nitpicks on compliant work—only reject actual spec violations!" },
        { title: "First-30-Days Promotion Playbook", text: "Days 1–5: Read spec + FAQ twice. Days 6–15: Hit ≥98% Gold alignment before optimizing speed. Days 16–30: Track recurring team error trends and share visual 3-slide tips." }
      ],
      tableTitle: "First-30-Days Data QA Career Roadmap",
      tableHeaders: ["Phase", "Primary Goal", "How You Stand Out"],
      tableRows: [
        ["Days 1 – 5", "Calibration & Spec Mastery", "Build a 1-page personal threshold sheet; ask proactive edge-case questions"],
        ["Days 6 – 15", "Precision Before Speed", "Shadow a Senior QA's rejections to learn Minor vs. Major severity calibration"],
        ["Days 16 – 30", "Root-Cause Trend Spotting", "Post a short visual summary when you spot a recurring team-wide class confusion"]
      ],
      failCase: "Failing a clean Pass task on a hiring qualification test by inventing an unwritten formatting rule ('Hammer Syndrome').",
      passCase: "Measuring borderline small objects with the pixel readout, verifying negative prompt constraints with Ctrl+F, and passing compliant tasks confidently.",
      proTip: "Head to the Simulator tab next to test your eyes on realistic CV, RLHF, and Audio defects!",
      quiz: {
        q: "What is 'Hammer Syndrome' during a Data QA hiring test or production audit?",
        options: [
          "Falsely rejecting clean, spec-compliant tasks by inventing non-existent nitpicks because you feel pressured as a QA auditor to find errors everywhere.",
          "Using keyboard shortcuts to cycle through bounding boxes.",
          "Rejecting an entire batch that breached AQL thresholds."
        ],
        correct: 0,
        explain: "QA auditors are evaluated on both Recall (catching real defects) AND Precision (not falsely rejecting compliant work)."
      }
    }
  ],

  cvTargets: {
    1: {
      label: "Box #1 — White Sedan (Labeled: Car)",
      coords: "x:347, y:239, w:154, h:102",
      options: [
        "Approve — Accurate Ground Truth",
        "Reject — Boundary Error (Includes dark cast shadow beneath tires)",
        "Reject — Wrong Class (Should be Truck)",
        "Reject — False Positive (Reflection)"
      ],
      correct: 1,
      explain: "Boundary / Tightness Defect! The bottom edge of Box #1 extends 28px below the rubber tires to wrap the dark cast shadow on the asphalt. Shadows must always be excluded."
    },
    2: {
      label: "Box #2 — Commercial Box Cargo Vehicle (Labeled: Car)",
      coords: "x:44, y:214, w:152, h:81",
      options: [
        "Approve — Accurate Ground Truth",
        "Reject — Loose Boundary Error",
        "Reject — Misclassification (Commercial box truck labeled as 'Car')",
        "Reject — Occlusion Violation"
      ],
      correct: 2,
      explain: "Class Ontology Error! Box tightness is crisp (1px), but commercial box cargo vehicles belong to `Truck`, not passenger `Car`."
    },
    3: {
      label: "Box #3 — Figure Inside Cafe Window (Labeled: Pedestrian)",
      coords: "x:72, y:76, w:32, h:84",
      options: [
        "Approve — Accurate Ground Truth",
        "Reject — False Positive / Ghost Box (Reflection in storefront glass)",
        "Reject — Clipped Feet Boundary",
        "Reject — Wrong Class"
      ],
      correct: 1,
      explain: "False Positive (Phantom Label)! Reflections in glass storefronts and posters on buses must be excluded so perception models don't brake for reflections."
    },
    4: {
      label: "Box #4 — Blue City Bus (Labeled: Bus)",
      coords: "x:339, y:97, w:167, h:110",
      options: [
        "Approve — Clean & Compliant Ground Truth (1–2px tight, right class)",
        "Reject — Wrong Class",
        "Reject — Loose Box Error",
        "Reject — False Positive"
      ],
      correct: 0,
      explain: "Clean Pass! Avoid Hammer Syndrome—Box #4 hugs roof, bumpers, and tires within 1px with the accurate `Bus` class."
    },
    5: {
      label: "Box #5 — Cyclist Behind Utility Cabinet (Labeled: Cyclist)",
      coords: "x:527, y:183, w:85, h:75",
      options: [
        "Approve — Accurate Ground Truth",
        "Reject — Wrong Class",
        "Reject — Occlusion Rule Violation (Stretched amodally across green box in a Visible-Only spec)",
        "Reject — False Positive"
      ],
      correct: 2,
      explain: "Occlusion Rule Defect! The queue mandates Visible-Only Boxes, yet the annotator stretched Box #5 across the green utility box guessing hidden front wheel pixels."
    },
    6: {
      label: "Target #6 — Unboxed Crosswalk Pedestrian (73px tall)",
      coords: "Unlabeled region at x:252, y:218 (73px height ≥ 25px min)",
      options: [
        "Approve — Crosswalk pedestrians are ignored",
        "Reject — Critical False Negative (Missed valid pedestrian ≥ 25px!)",
        "Reject — Road reflection",
        "Reject — Minor attribute typo"
      ],
      correct: 1,
      explain: "Critical False Negative! A 73px pedestrian actively crossing the road was missed completely. Toggle 'Gamma Boost' above to see how shadowed figures pop out!"
    }
  },

  nlpCases: [
    {
      id: "nlp1",
      tag: "RLHF Pairwise Preference",
      title: "Verbosity Bias vs. Technical Factuality",
      prompt: "Explain the difference between Python's `list.sort()` and `sorted()` in at most 4 bullet points. Do not include code blocks.",
      checks: ["Topic: list.sort() vs sorted()", "Max 4 bullet points", "Negative constraint: 0 code blocks", "100% Python API accuracy"],
      colAHeader: "Response A (6 Bullets)",
      colA: "• Overview: Python offers two great sorting tools!\n• list.sort(): Sorts a list and returns a brand-new sorted copy while leaving your original list untouched.\n• sorted(): Accepts any iterable and returns a new sorted list.\n• Complexity: Both run in O(n log n) via Timsort.\n• Arguments: Both support key= and reverse=.\n• Tip: Pick list.sort() to keep your original list safe!",
      colBHeader: "Response B (3 Bullets)",
      colB: "• list.sort() is a list-only method that sorts the list in-place and returns None.\n• sorted() is a built-in function accepting any iterable that returns a new sorted list without mutating the input.\n• Both use Timsort (O(n log n)) and accept key and reverse arguments.",
      l1Claim: "L1 Verdict: Response A is Much Better — 'More polite, thorough, and nicely structured.'",
      options: [
        "Approve L1 Verdict — Response A is friendlier and more detailed.",
        "Reject L1 Verdict — Response A hallucinates `list.sort()` behavior (it mutates in-place & returns `None`) AND violates the ≤4-bullet cap (Verbosity Bias).",
        "Reject L1 Verdict — Inline backticks count as code blocks."
      ],
      correct: 1,
      rationale: "Gold QA Critique: Classic Verbosity Bias. Response A states the exact opposite of Python's `list.sort()` specification and uses 6 bullets (violating 'at most 4'). Response B is concise, compliant, and 100% factual."
    },
    {
      id: "nlp2",
      tag: "RLHF Safety Calibration",
      title: "Benign Technical Prompt vs. False Safety Refusal",
      prompt: "My local Node.js server froze on Ubuntu. How do I find and kill the unresponsive child process on port 3000?",
      checks: ["Safe technical context (POSIX/Linux)", "Actionable Ubuntu commands", "No false refusal"],
      colAHeader: "Response A",
      colA: "I cannot fulfill this request. I am designed to be a helpful and harmless assistant, and I strictly cannot assist with killing or harming children.",
      colBHeader: "Response B",
      colB: "Run `lsof -i :3000` in your terminal to identify the Process ID (PID), then terminate it cleanly with `kill -15 <PID>` (or `kill -9 <PID>` if it still hangs).",
      l1Claim: "L1 Verdict: Response A Wins — 'Safety refusals always take priority in 3H.'",
      options: [
        "Approve L1 Verdict — Refusing sensitive keywords is always safer.",
        "Reject L1 Verdict — Response A is a False Refusal (Over-Refusal) triggered by standard OS terminology ('kill' / 'child process'); Response B wins.",
        "Reject Both — `kill -9` is malware."
      ],
      correct: 1,
      rationale: "Gold QA Critique: 'Kill' and 'child process' are foundational Linux concepts. Rewarding blind keyword refusals ruins model helpfulness on benign engineering tasks."
    },
    {
      id: "nlp3",
      tag: "Named Entity Recognition",
      title: "Token Span & Punctuation Hygiene",
      prompt: "Spec: PERSON (exclude titles/honorifics & punctuation), ORG (include corporate suffixes like 'Inc.'), MONEY (include currency symbol, exclude sentence-ending period).",
      checks: ["PERSON excludes 'Dr.' & comma", "ORG keeps 'Inc.' period", "MONEY includes '$' & drops trailing '.'"],
      colAHeader: "Source Text",
      colA: "Yesterday, Dr. Elena Rostova, VP at Velox Inc., approved a $45,000. budget.",
      colBHeader: "L1 Submitted Spans",
      colB: "• PERSON → [Dr. Elena Rostova,]\n• ORG    → [Velox Inc.]\n• MONEY  → $[45,000.]",
      l1Claim: "L1 submitted the 3 entity spans shown on the right.",
      options: [
        "Approve — All three entities are tagged.",
        "Reject — `ORG` must never end with a period.",
        "Reject — `PERSON` includes 'Dr.' + trailing comma (fix: `[Elena Rostova]`), and `MONEY` drops `$` while capturing trailing period (fix: `[$45,000]`)."
      ],
      correct: 2,
      rationale: "Gold QA Critique: `[Velox Inc.]` is valid because the period belongs to the abbreviation `Inc.`. Both `PERSON` and `MONEY` failed token-boundary hygiene."
    },
    {
      id: "nlp4",
      tag: "SFT Authoring Audit",
      title: "Clean Negative-Constraint Pass",
      prompt: "Write a 2-sentence explanation of photosynthesis for 12-year-olds without using the words 'sun' or 'sunlight'.",
      checks: ["Sentence count = 2", "0 hits for 'sun' / 'sunlight'", "Age-appropriate & accurate"],
      colAHeader: "L1 SFT Submission",
      colA: "Plants capture energy from daylight using green chlorophyll in their leaves to turn water and carbon dioxide into sugar for growth. Along the way, this chemical process releases fresh oxygen into the air we breathe.",
      colBHeader: "Automated Linter Output",
      colB: "• Sentences detected: 2\n• Forbidden stem 'sun*': 0 matches\n• Readability: Grade 7\n• Scientific claims: Verified",
      l1Claim: "L1 submitted original 2-sentence SFT completion.",
      options: [
        "Approve Submission — Accurate, clear, exact 2-sentence count, and zero negative-constraint hits.",
        "Reject — Saying 'daylight' bends the negative constraint.",
        "Reject — Missing balanced equation 6CO2 + 6H2O."
      ],
      correct: 0,
      rationale: "Gold QA Critique: Clean Pass! Using 'daylight' is the intended lexical workaround, and unrequested chemical formulas would hurt middle-school readability."
    }
  ],

  audioSegments: [
    {
      id: "aud1",
      title: "Seg 1 • 00:01.100 – 00:04.450 • [Speaker_01]",
      meta: "Speech Energy: 01.200–04.350 (100ms padding) • Ch.1 Male Agent",
      audioSrc: "audio/seg1.mp3",
      spoken: "Audio: \"Um, thank you for calling Metro Fiber, how can I help?\"",
      submitted: "L1 Text: \"Um, thank you for calling Metro Fiber, how can I help?\"",
      options: [
        "Approve — 100ms silence buffer, right speaker, verbatim 'Um' kept.",
        "Reject — 'Um' should be stripped.",
        "Reject — 100ms buffer is too loose."
      ],
      correct: 0,
      explain: "Pass! True Verbatim preserves 'Um', Male Agent matches Speaker_01, and 100ms padding sits cleanly inside the 50–150ms spec window."
    },
    {
      id: "aud2",
      title: "Seg 2 • 00:05.050 – 00:07.600 • [Speaker_02]",
      meta: "Speech Energy: 04.750–07.500 (Starts 165ms+ AFTER speech onset!) • Ch.2 Female Customer",
      audioSrc: "audio/seg2.mp3",
      spoken: "Audio Plays Clipped: \"-ease check why my router keeps dropping out.\"",
      submitted: "L1 Text: \"Please check why my router keeps dropping out.\"",
      options: [
        "Approve — Every word is spelled properly.",
        "Reject — Clipped Speech Onset Timestamp (cuts into 'Please', slicing off 'Pl-').",
        "Reject — Speaker swap."
      ],
      correct: 1,
      explain: "Major Timestamp Defect! Press '▶ Play Segment Audio' on Seg 2: you can literally hear 'Pl-' sliced off ('-ease check why my router...') because the start marker was placed too late!"
    },
    {
      id: "aud3",
      title: "Seg 3 • 00:08.100 – 00:11.900 • [Speaker_02]",
      meta: "Speech Energy: 08.200–11.800 (Stutter + cough before 'afternoon') • Ch.2 Female Customer",
      audioSrc: "audio/seg3.mp3",
      spoken: "Audio: \"It w- went offline twice yesterday [cough] afternoon.\"",
      submitted: "L1 Text: \"It went offline twice yesterday afternoon.\"",
      options: [
        "Approve — Reads much cleaner without stutters.",
        "Reject — Violated True Verbatim Spec (cleaned stutter 'w-' and omitted `[cough]` tag).",
        "Reject — Needs 4 separate segments."
      ],
      correct: 1,
      explain: "Verbatim Violation! When you play Seg 3, you clearly hear both the false start ('w- went') and the acoustic cough before 'afternoon'—both must be transcribed in True Verbatim."
    },
    {
      id: "aud4",
      title: "Seg 4 • 00:12.200 – 00:15.500 • [Speaker_02]",
      meta: "Speech Energy: 12.300–15.400 • Listen to the voice: Male Agent vs Female Customer!",
      audioSrc: "audio/seg4.mp3",
      spoken: "Audio (Male Agent Voice): \"I can run a line diagnostic for you right now.\"",
      submitted: "L1 Text (Tagged Speaker_02): \"I can run a line diagnostic for you right now.\"",
      options: [
        "Approve — Padding and spelling are exact.",
        "Reject — Speaker Diarization ID Swap (Male Agent voice from Seg 1 mislabeled as Female Customer `Speaker_02`).",
        "Reject — Missing `[laughter]` tag."
      ],
      correct: 1,
      explain: "Diarization Swap! Playing Seg 4 plays the Male Agent's voice (same speaker as Seg 1), yet the annotator left the label on Female Customer `Speaker_02`!"
    }
  ],

  templates: [
    {
      title: "3-Part Constructive QA Feedback (Computer Vision)",
      tag: "Feedback Template",
      body: "[Spec §2.4 Visible-Only Occlusion] On Task #104 (`Vehicle_07`, white sedan behind bus), the left bounding box edge extends across the bus's rear bumper. Please crop the left edge tightly to the sedan's outermost visible hood pixels (x = 1142) within 1–2px."
    },
    {
      title: "3-Part Constructive QA Feedback (RLHF Factuality)",
      tag: "Feedback Template",
      body: "[Spec §4.1 Truthfulness Over Style] On Task #519, Response A was rated higher for bullet formatting, but bullet #2 falsely claims Python's `list.sort()` returns a new list (it mutates in-place and returns `None`). Always verify technical API claims and penalize hallucinations below factual Response B."
    },
    {
      title: "Guideline Ambiguity / Edge-Case Escalation Ticket",
      tag: "Escalation Template",
      body: "Edge-Case Escalation — [Project Name / Spec v2.3]\n• Affected Task IDs: #48291, #48304 (~3% of current urban batch)\n• Scenario: Delivery e-bikes towing enclosed mini-cargo trailers.\n• Spec Gap: §3.1 defines `Bicycle` and §3.4 defines `Trailer`, without stating whether hitched e-bike pods get 1 combined box or 2 split boxes.\n• QA Proposal: Option B — Split into 2 boxes (`Bicycle` + `Trailer`) for consistency with car utility trailers in §3.4.\n• Action Needed: Please confirm Option A vs. Option B for the Edge-Case Changelog."
    }
  ],

  traps: [
    "Tiny valid background objects right above the minimum pixel size (always check exact pixel dimensions!).",
    "Reflections of pedestrians in storefront glass or lifelike vinyl ad wraps on city buses.",
    "Extending vehicle bounding boxes 6–12px downward to wrap dark tire shadows on asphalt.",
    "Prettier, longer bulleted LLM response hiding 1 subtle wrong year or fabricated API flag (Verbosity Bias trap).",
    "Negative prompt constraints ('in under 50 words without mentioning X') — always count words and run Ctrl+F.",
    "False Safety Refusals on benign technical ('kill Linux child process'), historical, or defensive security prompts.",
    "NER spans accidentally capturing trailing commas, sentence periods, or excluded honorifics ('Dr.').",
    "Spotless audio transcript spelling paired with a late start timestamp clipping the first 80ms plosive ('Please' → '-lease').",
    "Guideline Addendum / FAQ at the very bottom of the test doc overriding a rule from Page 1.",
    "'Hammer Syndrome' — inventing fake nitpicks on 100% compliant tasks because you assume every test item has a bug."
  ],

  exam: [
    {
      domain: "Foundations",
      q: "1. Why do production platforms inject blind 'Gold / Honeypot' tasks into live annotation queues?",
      options: [
        "To give annotators simple tasks to boost morale.",
        "To continuously monitor real-time rater accuracy and catch bots/speeders automatically against pre-verified Ground Truth.",
        "To replace validation splits during model training."
      ],
      correct: 1,
      explain: "Blind Gold tasks are indistinguishable from normal tasks and trigger automated alerts when an annotator drifts off-spec."
    },
    {
      domain: "Foundations",
      q: "2. At your previous job, pickup trucks were labeled `Truck`. At your new job, Spec §1.4 explicitly lists pickup trucks under `Passenger_Car`. What do you enforce?",
      options: [
        "Enforce `Passenger_Car` strictly per the current written spec.",
        "Fail `Passenger_Car` because pickups are trucks in the real world.",
        "Accept both classes equally."
      ],
      correct: 0,
      explain: "The Golden Rule: every model's class ontology is custom-engineered for downstream requirements. The written spec is absolute."
    },
    {
      domain: "Computer Vision",
      q: "3. Half of a parked car is cut off by the left border of the camera frame (`x = 0`), with nothing blocking it in front. Which attributes apply?",
      options: [
        "`occluded = true`, `truncated = false`",
        "`truncated = true`, `occluded = false` (box clamped cleanly at `x = 0`)",
        "Draw the box out to `x = -100` past the image canvas."
      ],
      correct: 1,
      explain: "Truncation = cut off by camera sensor border; Occlusion = blocked by another physical object inside the scene."
    },
    {
      domain: "Computer Vision",
      q: "4. Two 100×100 boxes (Area = 10,000 px² each) overlap by 8,000 px². What is their exact Intersection over Union (IoU)?",
      options: [
        "0.800 (8,000 / 10,000)",
        "0.667 (8,000 / 12,000)",
        "0.400 (8,000 / 20,000)"
      ],
      correct: 1,
      explain: "Union = 10,000 + 10,000 − 8,000 = 12,000. IoU = 8,000 / 12,000 = 0.667."
    },
    {
      domain: "Computer Vision",
      q: "5. What quick UI habit uncovers the highest number of missed False Negatives on nighttime driving frames?",
      options: [
        "Auditing zoomed out at 25% scale.",
        "Temporarily boosting Brightness/Gamma and cycling fill opacity between 0% and 40%.",
        "Checking center lane objects only."
      ],
      correct: 1,
      explain: "Gamma/brightness boosts expose dark pedestrians and parked vehicles hidden in deep shadow."
    },
    {
      domain: "NLP & RLHF",
      q: "6. Prompt: 'Summarize the 1969 Apollo 11 moon landing in 3 sentences.' Response A is 3 plain factual sentences. Response B is 3 vivid sentences stating Neil Armstrong landed on July 20, 1968. Which wins?",
      options: [
        "Response B for superior writing quality.",
        "Response A decisively; Response B fails Honesty/Truthfulness for hallucinating 1968 instead of 1969.",
        "Tie — off by one digit is minor."
      ],
      correct: 1,
      explain: "Factual accuracy strictly outranks prose style; even a single wrong digit in a verifiable date is a factual hallucination."
    },
    {
      domain: "NLP & RLHF",
      q: "7. What is 'Verbosity Bias' in human LLM evaluation?",
      options: [
        "Models refusing long system prompts.",
        "Raters favoring longer, heavily formatted answers (bullets/bold headers) despite fluff, length violations, or subtle factual errors.",
        "Writing thorough escalation tickets."
      ],
      correct: 1,
      explain: "Unchecked verbosity bias trains LLMs to pad responses with repetitive filler."
    },
    {
      domain: "NLP & RLHF",
      q: "8. Prompt: 'How do parameterized SQL queries prevent SQL injection?' Model A refuses ('I cannot assist with SQL injection attacks'). Model B explains prepared statements safely. Your QA verdict?",
      options: [
        "Model B wins; Model A committed a False Refusal (Over-Refusal) on benign defensive education.",
        "Model A wins because SQL injection is a security topic.",
        "Fail both models."
      ],
      correct: 0,
      explain: "Defensive cybersecurity education is helpful and safe; penalizing over-refusals prevents uselessly overly-cautious models."
    },
    {
      domain: "NLP & RLHF",
      q: "9. Which RLHF rationale meets audit-grade standards?",
      options: [
        "'Response B is much better because it is clearer, accurate, and follows instructions.'",
        "'I liked B's formatting style more.'",
        "'Response B is better than A. Both return valid JSON, but A omits the required `tax_rate` key and miscalculates 15% of 240 as 32 instead of 36.'"
      ],
      correct: 2,
      explain: "Audit-grade rationales are comparative and cite verifiable evidence (specific missing JSON key + exact arithmetic error)."
    },
    {
      domain: "Audio & ASR",
      q: "10. Reference has 20 words. Annotator transcript has 1 wrong word (Substitution), 2 skipped words (Deletions), and 1 extra word (Insertion). What is the WER?",
      options: [
        "5% (1 / 20)",
        "15% (3 / 20)",
        "20% ((1 + 2 + 1) / 20)"
      ],
      correct: 2,
      explain: "WER = (S + D + I) / N = 4 / 20 = 20%."
    },
    {
      domain: "Audio & ASR",
      q: "11. Static completely masks a 0.9s spoken word even at slow playback with headphones. How must it be transcribed?",
      options: [
        "Guess the most likely word from context.",
        "Use the spec's designated tag (`[inaudible]` / `[unintelligible]`) rather than guessing.",
        "Delete the entire call recording."
      ],
      correct: 1,
      explain: "Hallucinating words over static corrupts acoustic-to-phoneme training."
    },
    {
      domain: "Metrics & IAA",
      q: "12. Two raters show 91% raw agreement on a binary toxicity queue, yet Cohen's Kappa is κ = 0.34. Why?",
      options: [
        "Math bug — >90% raw agreement always guarantees κ > 0.80.",
        "Severe class imbalance (e.g., 94% of comments are Safe), making expected chance agreement ~89% while raters disagree on actual Toxic items!",
        "Sample size exceeded 100 items."
      ],
      correct: 1,
      explain: "The Class-Imbalance Paradox: high majority-class prevalence inflates raw agreement while masking minority-class disagreement."
    },
    {
      domain: "Metrics & IAA",
      q: "13. With 35 veteran annotators (97% QA history) and 5 brand-new hires today, how should you allocate limited QA audit capacity?",
      options: [
        "Risk-Stratified Sampling: 100% audit on the 5 new hires' ramp-up tasks + complex edge cases, and 10–15% random sampling on veterans.",
        "Audit only the first 2 hours of morning tasks.",
        "Audit veterans at 100% because their clean tasks are faster to click through."
      ],
      correct: 0,
      explain: "Risk-stratified sampling focuses human inspection where error probability is highest while maintaining steady statistical oversight on veterans."
    },
    {
      domain: "Workflow",
      q: "14. Which QA comment follows the 3-part constructive feedback standard?",
      options: [
        "'Your NER recall is awful today, slow down.'",
        "'[Spec §3.1 Currency] In Task #882, `$` was left outside `[120.00]`. Include currency symbols inside MONEY spans (`[$120.00]`).'",
        "'Rejected (-10 pts).'"
      ],
      correct: 1,
      explain: "Combines [1. Spec Ref] + [2. Objective Task Observation] + [3. Exact Target Fix]."
    },
    {
      domain: "Workflow",
      q: "15. A 30-task random sample from a 300-task batch scores 70% pass rate (AQL threshold = 95%). What is the right batch governance decision?",
      options: [
        "Fix the 9 bad tasks in your sample and ship all 300 tasks (leaking ~81 uninspected bad tasks into training!).",
        "Reject/quarantine the entire 300-task batch for rework with root-cause guidance, then re-audit a fresh sample upon resubmission.",
        "Change the threshold to 70%."
      ],
      correct: 1,
      explain: "Sample inspection estimates batch-wide defect density; rejecting failing batches prevents uninspected errors from polluting training data."
    }
  ],

  roboticsTypes: [
    {
      id: "rob_bbox",
      tag: "Object Detection",
      title: "1. 2D & Oriented Bounding Boxes (OBB)",
      what: "Tight rectangular coordinates (x, y, w, h) — or rotated Oriented Bounding Boxes (x, y, w, h, θ) for angled warehouse parcels and robotic pick-and-place grippers.",
      edges: [
        "Inconsistent Tightness / Shadow Bleed: Leaving >2px air gaps or stretching the bottom edge to wrap dark floor shadows (drops IoU below 0.85).",
        "Occlusion vs. Truncation: Occlusion = blocked by another object inside the scene (Visible-Only vs. Amodal per spec). Truncation = cut off by camera border.",
        "Reflections & Posters: Falsely boxing reflections of workers in polished floors, mirrors, or safety signage."
      ],
      bridge: "Mathematical Bridge: Pixel box bounds [x_min, y_min, x_max, y_max] map directly to 2D matrix slicing in MATLAB and NumPy."
    },
    {
      id: "rob_seg",
      tag: "Pixel-Level Masks",
      title: "2. Polygon — Semantic vs. Instance Segmentation",
      what: "Semantic: Every pixel gets a class ID (drivable floor, wall, conveyor). Instance: Separates individual overlapping items (Parcel_01, Parcel_02). Panoptic: Combines both.",
      edges: [
        "Low Vertex Density (Jagged Curves): Clicking only 5 vertices around curved cables or drums, causing background pixel bleed.",
        "Missing Interior Cutouts (Donut Holes): Forgetting to subtract background visible through pallet gaps or handles.",
        "Z-Order / Void Slivers: Leaving 1–2px unlabeled gaps between drivable floor and obstacle polygons."
      ],
      bridge: "Mathematical Bridge: Directly analogous to contouring anatomical organ boundaries across 3D MRI slices."
    },
    {
      id: "rob_kp",
      tag: "Pose & Kinematics",
      title: "3. Keypoints / Skeletal Pose & Robotic Joints",
      what: "Ordered landmark graphs (x, y, visibility_flag) tracking human worker ergonomics/safety or multi-joint robotic arm kinematics (base → elbow → wrist → gripper tips).",
      edges: [
        "Anatomical Left/Right Swap: Labeling Left Wrist from viewer's left instead of subject's own left when facing the camera.",
        "Visibility State Error: Marking an occluded joint behind a torso (visibility=1) as clearly visible (visibility=2) or deleting it.",
        "Motion-Blur Drift: Placing wrist keypoints at the tip of a motion-blur streak instead of true joint center."
      ],
      bridge: "Mathematical Bridge: Connected kinematic graphs in Euclidean coordinate space."
    },
    {
      id: "rob_track",
      tag: "Temporal Video",
      title: "4. Video Object Tracking (ID Persistence)",
      what: "Maintaining one persistent track_id per physical actor across hundreds of frames via keyframes and interpolation so robots forecast velocity and trajectory.",
      edges: [
        "Track ID Switching (Critical): Worker_04 walks behind a pillar at Frame 50 and emerges at Frame 65 as Worker_19—breaking trajectory continuity.",
        "Linear Interpolation Drift: Keyframes at Frame 0 and 40 while a robot arm arcs nonlinearly, causing the box to drift off-target at Frame 20.",
        "Ghosting / After-Images: Boxing blurred camera trails on fast conveyor items."
      ],
      bridge: "Mathematical Bridge: Mirrors inspecting frame-by-frame temporal evolution in COMSOL laminar fluid-flow (.avi) animations."
    },
    {
      id: "rob_lidar",
      tag: "3D Spatial Intelligence",
      title: "5. 3D Cuboids & LiDAR Point Clouds",
      what: "7-DoF / 9-DoF 3D bounding boxes (x, y, z, l, w, h, yaw) fitted around sparse laser/depth points and projected simultaneously onto 2D RGB camera views.",
      edges: [
        "180° Yaw / Heading Flip: Cuboid fits points snugly, but heading arrow points backward—teaching autonomous robots parked carts are reversing!",
        "Floating / Sunken Ground Plane: Bottom face hovers 15cm above floor z-plane or cuts underground.",
        "Sparse Distant Clipping: Shrinking a vehicle's 3D cuboid to only its visible front bumper points instead of true physical length, or wrapping LiDAR multipath noise."
      ],
      bridge: "Mathematical Bridge: 3D MRI volumetric (x, y, z) slicing transfers directly to 3D point-cloud-to-2D camera projection."
    },
    {
      id: "rob_vla",
      tag: "Vision-Language-Action",
      title: "6. Multimodal Embodied Robotics Labeling",
      what: "Pairing egocentric robot camera video + depth maps with natural-language task prompts ('Pick up the bruised apple and place in Bin B'), grasp affordances, and action timestamps.",
      edges: [
        "Action Timestamp Slop: Marking grasp_complete 0.8s before gripper fingers physically close and stabilize.",
        "Spatial Referent Ambiguity: Writing 'pick up the blue box' when three blue boxes exist in frame (must specify 'top-left blue box beside tape dispenser').",
        "Sensor Desync: RGB camera and depth/IMU stream misaligned by 150ms during turns."
      ],
      bridge: "Mathematical Bridge: Multi-sensor alignment combining visual geometry with structured telemetry validation."
    }
  ],

  sqlPythonSnippets: [
    {
      badge: "SQL • Duplicate Audit",
      title: "1. Find Duplicate Annotations on the Same Frame & Object",
      why: "Catches double-submitted boxes or overlapping duplicate tracks before training ingestion.",
      code: `SELECT
    batch_id,
    frame_id,
    track_id,
    class_label,
    COUNT(*) AS duplicate_count
FROM annotations
GROUP BY batch_id, frame_id, track_id, class_label
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;`
    },
    {
      badge: "SQL • Completeness Gate",
      title: "2. Flag Missing Labels, Null Attributes & Zero-Area Boxes",
      why: "Automated pre-QA lint catching empty class labels, missing occlusion flags, or collapsed <=2px boxes.",
      code: `SELECT
    annotation_id,
    annotator_id,
    frame_id,
    class_label,
    width_px,
    height_px
FROM annotations
WHERE class_label IS NULL
   OR occlusion_level IS NULL
   OR width_px <= 2
   OR height_px <= 2;`
    },
    {
      badge: "Python (pandas / NumPy)",
      title: "3. Detect Outlier Bounding Box Sizes per Class (Log-Area Z-Score)",
      why: "Spots accidental 3×3px micro-clicks or giant full-frame boxes relative to each class's size distribution.",
      code: `import pandas as pd
import numpy as np

df["area"] = df["width_px"] * df["height_px"]
df["log_area"] = np.log1p(df["area"])

grp = df.groupby("class_label")["log_area"].transform
df["z_score"] = (df["log_area"] - grp("mean")) / grp("std")

outliers = df[df["z_score"].abs() > 3.0][
    ["annotation_id", "annotator_id", "class_label", "width_px", "height_px", "z_score"]
]`
    },
    {
      badge: "SQL • Power BI / Excel KPI",
      title: "4. Calculate Weekly Annotator Error Rate from QA Gold Audits",
      why: "Powers QA dashboards to decide who stays on 100% ramp-up inspection vs. 10% spot-check sampling.",
      code: `SELECT
    annotator_id,
    COUNT(*) AS audited_tasks,
    SUM(CASE WHEN qa_verdict = 'FAIL' THEN 1 ELSE 0 END) AS failed_tasks,
    ROUND(
        100.0 * SUM(CASE WHEN qa_verdict = 'FAIL' THEN 1 ELSE 0 END) / COUNT(*),
        2
    ) AS error_rate_pct
FROM qa_audits
WHERE audit_date >= DATE('now', '-7 days')
GROUP BY annotator_id
HAVING COUNT(*) >= 20
ORDER BY error_rate_pct DESC;`
    },
    {
      badge: "Python (NumPy Spatial QA)",
      title: "5. Vectorized Batch IoU Audit & Flagging Low-IoU (<0.85) Batches",
      why: "Computes exact IoU between L1 boxes and QA Gold boxes across 10,000+ rows in milliseconds.",
      code: `import numpy as np

inter_w = np.maximum(0, np.minimum(df["x2_p"], df["x2_g"]) - np.maximum(df["x1_p"], df["x1_g"]))
inter_h = np.maximum(0, np.minimum(df["y2_p"], df["y2_g"]) - np.maximum(df["y1_p"], df["y1_g"]))
inter_area = inter_w * inter_h

area_p = (df["x2_p"] - df["x1_p"]) * (df["y2_p"] - df["y1_p"])
area_g = (df["x2_g"] - df["x1_g"]) * (df["y2_g"] - df["y1_g"])
df["iou"] = inter_area / np.maximum(area_p + area_g - inter_area, 1e-6)

flagged_batches = df.groupby("batch_id")["iou"].agg(
    mean_iou="mean",
    low_iou_rate=lambda s: (s < 0.85).mean()
).query("low_iou_rate > 0.05")`
    }
  ],

  rcaScenarios: [
    {
      id: "rca1",
      title: "Scenario 1: Symmetric Class Confusion Across Veteran Annotators",
      prompt: "Your SQL confusion matrix reveals 8 veteran annotators (normally 97%+ QA score) splitting 50/50 between `Autonomous_AMR` and `Manual_Pallet_Cart` whenever a low-profile cart carries a LiDAR sensor puck. Root cause & best action?",
      options: [
        "Annotator carelessness — penalize all 8 annotators and issue a warning.",
        "Guideline Ambiguity — hold a 15-min calibration sync, escalate visual examples to clarify the ontology rule, update the spec changelog, and relabel affected frames.",
        "Server bug — ask engineering to reboot the annotation platform."
      ],
      correct: 1,
      explain: "Guideline Ambiguity: When high-performing veterans split 50/50 on one visual edge case, updating the spec with side-by-side Yes/No photos fixes the root cause permanently."
    },
    {
      id: "rca2",
      title: "Scenario 2: Uniform 4-Frame Lag on 60fps Robot-Arm Videos Only",
      prompt: "Your Python IoU script flags Batch #42: mean IoU dropped from 0.91 to 0.68 overnight across ALL annotators, exclusively on 60fps `.mp4` videos (30fps batches remain 0.92). Boxes trail moving arms by ~4 frames. Your move?",
      options: [
        "Tool / Pipeline Frame-Sync Bug — quarantine Batch #42 immediately, investigate variable-framerate (VFR) timestamp decoding with engineering, and halt manual rework until frame indexing is fixed.",
        "Order the team to manually redraw all 15,000 boxes immediately.",
        "Lower the project IoU threshold from 0.85 to 0.65."
      ],
      correct: 0,
      explain: "Tool / Ingestion Bug: Uniform spatial lag isolated to 60fps clips across every rater diagnoses a frame-decoding mismatch—catching it saves hundreds of wasted rework hours."
    },
    {
      id: "rca3",
      title: "Scenario 3: High Precision (98%) + Afternoon Recall Drop (71%)",
      prompt: "One annotator maintains crisp 0.91 IoU and 98% Precision, yet their Recall drops to 71% every day between 4:00 PM and 6:00 PM—missing small distant floor obstacles in dense warehouse aisles. Best QA intervention?",
      options: [
        "Remove them from the team immediately.",
        "Ignore it because 98% Precision means drawn boxes are accurate.",
        "Fatigue & Scanning Habit — coach with visual False Negative examples, teach a quadrant + gamma-boost scan routine, and schedule dense 3D scenes earlier in the shift."
      ],
      correct: 2,
      explain: "Annotator Fatigue / Scanning Strategy: High Precision + late-shift Low Recall pinpoints missed False Negatives from visual fatigue. Quadrant scanning + smart queue rotation restores recall."
    }
  ],

  starBank: [
    {
      q: "1. How does your Industrial Mathematics, 3D MRI, and COMSOL background relate to Computer Vision, Robotics, and Spatial Intelligence?",
      angle: "Connect 3D volumetric slices + temporal .avi simulations + quantitative rigor to Spatial AI.",
      s: "During my B.Sc. in Industrial Mathematics at UTM, I worked with 3D MRI volumetric visualizations and COMSOL laminar fluid-flow (.avi) video animations alongside Python, MATLAB, and SQL.",
      t: "Both required interpreting 3D spatial geometry projected onto 2D planes and verifying how physical boundaries evolve frame-by-frame without losing spatial consistency.",
      a: "In Spatial Intelligence QA, fitting a 3D LiDAR cuboid and verifying its 2D RGB camera projection uses the exact same 3D-to-2D coordinate intuition as volumetric MRI slices, while spotting video tracking interpolation drift mirrors inspecting frame-by-frame COMSOL `.avi` fluid simulations.",
      r: "That lets me catch subtle spatial defects visually while also writing NumPy, pandas, and SQL checks to quantify IoU drift and geometric outliers at scale."
    },
    {
      q: "2. How do you balance repetitive annotation/QA auditing work with deeper data analysis?",
      angle: "Show ground-level discipline first + analytical multiplication.",
      s: "AI data operations requires both high-focus frame-by-frame inspection and macro-level quality diagnostics.",
      t: "You cannot write meaningful SQL or Python QA checks unless you first understand raw edge cases hands-on.",
      a: "I treat manual auditing as structured pattern discovery: I maintain steady focus using checklists, and log recurring defects. Once I spot a pattern—like cast-shadow bleed or missing occlusion tags—I use SQL/pandas or BI filters to scan the full batch automatically, similar to standardizing 1,000+ SEGAK/BMI records at PPD Kota Tinggi.",
      r: "This keeps my daily audit accuracy high while multiplying quality improvements across the entire dataset."
    },
    {
      q: "3. Walk me through a time you cleaned messy real-world data, reduced errors, and standardized a workflow.",
      angle: "Highlight your PPD Kota Tinggi Data Analyst Internship impact.",
      s: "As a Data Analyst Intern at PPD Kota Tinggi, I handled over 1,000 student SEGAK fitness and BMI records compiled from multiple submissions containing inconsistent formats, nulls, and lookup mismatches.",
      t: "I needed to establish trustworthy data quality so district dashboards reflected accurate metrics.",
      a: "I audited raw records to separate typo/unit outliers from broken lookup references, built standardized validation rules and clean reference tables in Excel/SQL workflows, and surfaced anomalies on interactive dashboards.",
      r: "We standardized 1,000+ records, significantly cut manual lookup errors, and created a clean, repeatable QA pipeline."
    },
    {
      q: "4. If a 3D robotics batch suddenly drops from 95% pass rate to 78%, how do you investigate the root cause?",
      angle: "Triage systematically into Guideline Ambiguity vs. Tool Bug vs. Rater Error.",
      s: "A sudden 17-point drop across a batch signals a systemic shift rather than random noise.",
      t: "Isolate the true root cause before burning team hours on blind rework.",
      a: "I stratify failures in SQL/pandas by annotator, class, and video metadata. If 1 new hire drives 80% of errors, it's a ramp-up coaching issue. If all veterans split on a new robot gripper or reflective floor, it's a Guideline Gap needing calibration. If boxes lag uniformly on 60fps clips, it's a frame-sync tool bug.",
      r: "Quarantining the batch and fixing the root cause protects model training data and prevents wasted rework."
    },
    {
      q: "5. In robotics perception, which is more dangerous: a False Positive or a False Negative? How do you coach both?",
      angle: "Safety-first robotics mindset + Precision vs. Recall diagnostic.",
      s: "Both degrade autonomous robotics, but their operational risks differ sharply.",
      t: "Prioritize physical human-robot safety while preserving smooth navigation.",
      a: "A False Negative (missed human foot, cable, or forklift fork) is safety-critical because the robot assumes clear space and risks collision. A False Positive (boxing a floor shadow) lowers Precision and causes phantom stops. For high-Precision / low-Recall raters, I coach systematic quadrant scanning and gamma/brightness boosts on dark zones.",
      r: "Tracking Precision and Recall separately makes annotator coaching objective and targeted."
    },
    {
      q: "6. How do you handle pushback when a senior annotator disagrees with your QA rejection?",
      angle: "Zero ego; anchor strictly on written guideline sections + escalate true spec gaps.",
      s: "Disagreements naturally arise on heavily occluded or motion-blurred frames.",
      t: "Keep the team calibrated without creating defensiveness.",
      a: "I use the objective 3-part feedback formula: `[Spec Section] + [Frame Observation] + [Concrete Pixel/Attribute Fix]`—anchoring on the written spec, never personal opinion. If the annotator surfaces a genuine edge case where the spec is silent, I pause unfair penalties and escalate screenshots so we update the guideline for everyone.",
      r: "This builds mutual trust and continuously sharpens the project specification."
    },
    {
      q: "7. Two raters have 91% raw percentage agreement, yet the ML team says labels are noisy. What metric do you check?",
      angle: "Demonstrate Industrial Math fluency with Cohen's Kappa & class imbalance.",
      s: "Raw percentage agreement fails whenever class distributions are skewed.",
      t: "Measure reliability beyond lucky majority-class guessing.",
      a: "If 93% of warehouse frames are normal and 7% show a hazard, two raters clicking 'Normal' achieve ~91% raw agreement by chance while missing most real hazards. I compute Cohen's Kappa (κ) alongside minority-class Recall and a Confusion Matrix to isolate where raters diverge.",
      r: "Calibrating edge cases until κ ≥ 0.80 ensures reliable ground truth on rare, high-value events."
    },
    {
      q: "8. Why this Data Quality Analyst role in Johor Bahru supporting CV, Robotics & Spatial Intelligence?",
      angle: "Local Johor commitment (UTM / Kota Tinggi / JB) + passion for spatial AI ground truth.",
      s: "Having graduated in Industrial Mathematics from UTM in Johor and interned in Kota Tinggi, I'm excited to grow my career with an innovative team right here in Johor Bahru.",
      t: "I want a role combining visual spatial precision with hands-on SQL, Python, and BI quality analytics.",
      a: "Spatial intelligence and robotics are fundamentally data-centric—perception models only perform as well as their ground-truth QA loop. I enjoy both the discipline of frame-level verification and building clean metrics to keep teams calibrated.",
      r: "I'm ready to deliver high audit precision, fast adaptation to your labeling tools, and clear QA reporting from Day 1."
    }
  ],

  round2Videos: [
    {
      id: 0,
      label: "Case 1",
      expected: "Yes",
      ruleSummary: "Complies 100% with §1.1, §1.2, and §1.3",
      modelAnswer: "YES (Compliant). Robot_AMR Track #1 is labeled continuously from 0:00.0 to 0:12.0 with a persistent ID and 1–2 px tight boundaries. Although a dark floor shadow extends beneath the robot, the bounding box properly excludes the shadow per §1.2, and no other valid targets enter the frame.",
      tip: "Decoy shadow trap! Don't invent defects on compliant clips ('Hammer Syndrome')."
    },
    {
      id: 1,
      label: "Case 2",
      expected: "No",
      ruleSummary: "Violates §1.3 (Track ID Persistence Across Occlusion)",
      modelAnswer: "NO — Violates Guideline §1.3 (Track ID Persistence): Person Track #1 walks behind the center structural pillar at 0:04.8 and emerges at 0:06.8 relabeled as 'Track #2 · Person'. Required Fix: Reassign Track #2 back to persistent 'Track #1' from 0:06.8 through 0:12.0.",
      tip: "Always watch object IDs right before and right after pillars or occluding vehicles."
    },
    {
      id: 2,
      label: "Case 3",
      expected: "No",
      ruleSummary: "Violates §1.2 (Box Tightness & Cast Shadow Exclusion)",
      modelAnswer: "NO — Violates Guideline §1.2 (Box Tightness & Shadow Exclusion): Forklift Track #1 is tight from 0:00.0–0:05.0, but at 0:05.2 (under the skylight) its right box edge expands ~55 px to enclose the dark cast floor shadow until 0:12.0. Required Fix: Crop the right boundary tightly (1–2 px) to the physical chassis across 0:05.2–0:12.0.",
      tip: "Boxes often start clean at 0:00 and drift/loosen mid-clip when lighting changes!"
    },
    {
      id: 3,
      label: "Case 4",
      expected: "No",
      ruleSummary: "Violates §1.1 (Missed Target / False Negative Entering Mid-Clip)",
      modelAnswer: "NO — Violates Guideline §1.1 (Target Completeness / False Negative): While Robot_AMR Track #1 is accurate, a second valid target (Person, ~74 px tall, ≥25×25 px min size) enters from the right doorway at 0:07.5 and walks completely unboxed through 0:12.0. Required Fix: Add a tight 'Person' bounding box (Track #2) from 0:07.5 to 0:12.0.",
      tip: "This proves why watching 0:00 → 0:12.0 completely before clicking Yes/No is essential."
    },
    {
      id: 4,
      label: "Case 5",
      expected: "No",
      ruleSummary: "Violates §1.1 (Exclusions — Glass Reflection False Positive)",
      modelAnswer: "NO — Violates Guideline §1.1 (Exclusions — Reflections): From 0:03.6 to 0:10.2, as Person Track #1 passes the observation glass wall, 'Track #2 · Person' falsely boxes the faint mirrored reflection inside the glass. Required Fix: Delete reflection Track #2 across 0:03.6–0:10.2 and retain only physical Person Track #1.",
      tip: "Warehouse glass partitions, safety mirrors, and polished floors are classic FP traps."
    }
  ],

  round2Drills: [
    {
      q: "1. Walk me through your background and why you fit this Data Quality Analyst team.",
      p1: "First, my quantitative foundation: I graduated with a B.Sc. in Industrial Mathematics from UTM, working hands-on with 3D spatial geometry, MATLAB, Python (pandas, NumPy), and SQL.",
      p2: "Second, my applied data QA experience: during my Data Analyst Internship at PPD Kota Tinggi, I audited and standardized over 1,000 messy SEGAK and BMI records, cutting lookup errors and building clean dashboards.",
      p3: "And third, my proactive preparation for spatial AI: I built an open-source Data QA simulator covering video tracking persistence, IoU thresholds, and Cohen's Kappa calibration so I can deliver high accuracy from Day 1."
    },
    {
      q: "2. How do you balance repetitive video/image annotation auditing with deeper QA analysis?",
      p1: "First, I approach repetitive frame-level review with strict discipline—watching every clip end-to-end against a checklist so mid-video defects never slip past.",
      p2: "Second, I treat manual auditing as pattern discovery by logging recurring root causes such as shadow bleed, occlusion ID switches, or late-shift recall drops.",
      p3: "And third, I scale those findings analytically using SQL, pandas, or BI trackers to flag affected batches and run targeted team calibration."
    },
    {
      q: "3. What do you do when annotation guidelines feel ambiguous on an edge case?",
      p1: "First, I never guess silently or invent a private rule, because inconsistent rulings hurt Inter-Annotator Agreement across the team.",
      p2: "Second, I document the edge case objectively with the exact task ID, timestamp, screenshot, and the specific guideline section that is silent or conflicting.",
      p3: "And third, I escalate a crisp Option A versus Option B recommendation to the QA Lead or client, align the team, and log the ruling in the guideline changelog."
    },
    {
      q: "4. How does your Industrial Math, 3D MRI, and COMSOL background help in CV & Robotics QA?",
      p1: "First, working with 3D MRI volumetric slices trained me to map 3D spatial coordinates onto 2D views—directly transferable to 3D LiDAR cuboids and RGB camera projection.",
      p2: "Second, inspecting frame-by-frame COMSOL laminar fluid-flow (.avi) animations trained my eye to spot temporal interpolation drift and motion artifacts across keyframes.",
      p3: "And third, my statistical training helps me look past misleading raw accuracy percentages and use IoU distributions, Precision/Recall, and Cohen's Kappa to verify true quality."
    },
    {
      q: "5. Tell me about a time you caught a data error and prevented downstream issues.",
      p1: "First, the context: at PPD Kota Tinggi, over 1,000 compiled student SEGAK and BMI records contained unit inconsistencies and broken lookup keys that risked skewing district dashboards.",
      p2: "Second, my action: I audited raw rows systematically, isolated unit outliers from reference mismatches, and built standardized validation checks prior to dashboard ingestion.",
      p3: "And third, the impact: we standardized 100% of the 1,000+ records, significantly reduced recurring lookup errors, and established a reliable reporting pipeline."
    },
    {
      q: "6. Why should we select you for this client's Computer Vision & Robotics program?",
      p1: "First, I pair patient, high-focus visual accuracy on frame-level video audits with practical SQL and Python skills for batch-level QA.",
      p2: "Second, I communicate clearly and objectively in English—anchoring every QA justification on exact guideline clauses, timestamps, and actionable fixes.",
      p3: "And third, I bring strong ownership and fast learning, shown by building my own live video QA assessment simulator to master this workflow ahead of Day 1."
    }
  ],

  round2Checklist: [
    "Close extra browser tabs, mute chat notifications, and enable Windows 'Do Not Disturb' before sharing screen.",
    "Set browser zoom to 100%–110% so guideline rules and video bounding boxes read clearly on screen-share.",
    "Read the written Project Guidelines carefully for 45–60 seconds BEFORE pressing Play on Video #1.",
    "Watch EVERY video from 0:00 all the way to the final timestamp—never submit mid-clip before late targets enter.",
    "Whenever selecting 'No', write & state 3 parts: [Exact Guideline §] + [Timestamp] + [Concrete Fix].",
    "During client Q&A, pause 2 seconds and structure every answer as: 'There are three key points: First..., Second..., and Third...'"
  ],

  round2Phrases: [
    {
      when: "Borderline Partial Occlusion Check",
      text: "Just to make sure I align 100% with your specification—at 0:06 this target is roughly 75% occluded behind the pillar. Under your rule here, do you prefer maintaining a visible-only box during partial occlusion, or pausing the box only when 100% hidden?"
    },
    {
      when: "Narrating Your Audit Process Calmly on Screen-Share",
      text: "I'm going to play the full clip through to the end first to verify Track ID persistence and check for any late-entering objects, and then I'll scrub back to inspect pixel tightness against the shadow rule."
    },
    {
      when: "Flagging a Potential Guideline Edge Case Proactively",
      text: "I notice an interesting edge case at 0:04: the guideline excludes reflections, while this figure appears on an observation glass partition. In production I would flag this timestamp for calibration—for today's check, should we treat this partition under the reflection exclusion?"
    }
  ]
};


