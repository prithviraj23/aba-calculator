# Mednect ABA Medical Necessity Calculator

The **Mednect ABA Medical Necessity Calculator** is a modern, web-based application designed to streamline and bring transparency to the Applied Behavior Analysis (ABA) therapy authorization process. It acts as a domain expertise layer that serves both clinicians (BCBAs) and insurance reviewers by providing a structured, mathematically justified approach to determining recommended therapy hours.

## Purpose & Problem Solved
Historically, ABA authorization processes suffer from a "black box" problem where clinicians request hours based on qualitative judgement, and insurers approve or deny based on internal, often opaque policies. This application bridges that gap by:
1. Translating clinical assessments (like VABS-3 or VB-MAPP) into specific, measurable functional-impact language.
2. Generating a mathematically justified requested hours calculation based on payer-specific policies.
3. Providing Insurers with an automated discrepancy analysis to quickly align requested hours with their specific medical necessity criteria.

## Features

### 1. Clinician Portal
The Clinician View allows Board Certified Behavior Analysts (BCBAs) to:
- **Input Patient Data:** Enter demographic details and functional impairment scores across key domains (Social Communication, Restrictive Behaviors, Adaptive Behavior Composite).
- **Target specific Payers:** Select the target insurance provider (e.g., UnitedHealthcare, Aetna, Medicaid). The calculation engine dynamically adjusts its underlying multipliers and hour caps based on the selected payer's real-world policies.
- **Transparent Calculation:** View a transparent breakdown of exactly how recommended hours are calculated via interactive tooltips, illustrating the weighted impact of each score.
- **Final Requested Hours Override:** Manually override the mathematically calculated baseline to request higher or lower intensity, reflecting real-world clinical needs.
- **Generate Medical Necessity Narratives:** Automatically compile an insurer-approved medical necessity justification that incorporates the patient's scores, the calculated hours, and payer-specific verbiage.

### 2. Insurer Portal
The Insurer View flips the perspective for utilization reviewers, enabling them to:
- **Review Submissions:** See queued authorization requests with requested hours and diagnoses.
- **Inspect Calculation Logic:** Trace the exact mathematical steps the clinician used to arrive at the requested hours, with tooltips explaining the specific payer policies applied.
- **Automated Discrepancy Analysis:** Run an automated check that strictly compares the clinician's potentially overridden *requested hours* against the rigidly calculated *policy limits*. The system generates transparent, readable flags explaining exactly mathematically why a request is unsupported by the specific payer's rules.

## Architecture & Technical Stack

The application is a single-page React frontend built for speed, responsiveness, and a premium "glassmorphism" healthcare aesthetic complete with snappy hover transitions and micro-animations.

- **Framework:** React + Vite
- **Styling:** Vanilla CSS (Glassmorphism design system)
- **Icons:** `lucide-react`
- **Logic Engine:** 
  - `NecessityCalculator.js`: Houses the `PAYER_MATRIX` and the core mathematical formulas for translating 1-5 domain scores into recommended weekly hours.
  - `LanguageLibrary.js`: Contains structured semantic strings for generating necessity narratives tailored to specific severity levels and payer nuances.

### The Calculation Engine (`PAYER_MATRIX`)
The application uses a flexible weighted scoring model. For instance:
- **Social Deficits Base:** (Score 1-5) $\times$ Payer Multiplier (e.g., 3.5 for UHC)
- **Restrictive Behaviors:** (Score 1-5) $\times$ Payer Multiplier (e.g., 2.0 for UHC)
- **Adaptive Gap Allowance:** Baseline hours awarded based on standard deviation gaps (e.g., <70 Standard Score yields higher baseline hours than an 85).
- **Maximum Caps:** Total hours are capped at payer-defined maximums (e.g., 40 hours for commercial, 35 for Medicaid).

## Getting Started

To run the application locally on your machine:

1. **Install Dependencies:**
   Navigate to the project directory and install the required npm packages.
   ```bash
   npm install
   ```

2. **Run the Development Server:**
   Start the Vite development server.
   ```bash
   npm run dev
   ```

3. **View the Application:**
   Open your browser and navigate to the URL provided in the terminal (typically `http://localhost:5173`). Have fun testing the clinical inputs and toggling between the Clinician and Insurer views.

## Project Structure

```text
aba-calculator/
├── src/
│   ├── components/
│   │   ├── ClinicianPortal.jsx    # Clinician-facing interface and form
│   │   └── InsurerPortal.jsx      # Reviewer-facing dashboard and analysis
│   ├── engine/
│   │   ├── NecessityCalculator.js # Core calculation logic and Payer Matrix
│   │   └── LanguageLibrary.js     # Narrative string generation
│   ├── App.jsx                    # Main application component and view router
│   ├── main.jsx                   # React entry point
│   └── index.css                  # Global styles and glassmorphism UI
├── package.json
└── README.md
```
