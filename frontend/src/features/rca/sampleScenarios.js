export const SAMPLE_SCENARIOS = [
  {
    id: "scenario-methanol-oos",
    label: "Batch #API-2026-084 — Residual Methanol OOS (4,250 ppm vs. <=3,000 ppm) in Vacuum Tray Dryer VTD-04",
    pdfFilename: "DEV-2026-084_Residual_Methanol_OOS_VTD04.pdf",
    intakeMode: "text",
    emailFrom: "qa.investigations@aivoa-pharma.com",
    emailSubject: "CRITICAL OOS Escalation: Batch #API-2026-084 Residual Methanol 4,250 ppm (VTD-04)",
    text: `cGMP DEVIATION & PHASE II OOS ESCALATION LOG
Deviation ID: DEV-2026-084 | Severity: Critical
Product: Sitagliptin Phosphate Monohydrate API | Batch / Lot: API-2026-084 (185.0 kg)
Stage: Vacuum Drying | Equipment: Vacuum Tray Dryer VTD-04 | BMR: BMR-SITA-VD-2026-084 Rev 04
OOS Result: Residual Methanol 4,250 ppm by Headspace GC (Method QC-GC-042) vs. ICH Q3C Limit <= 3,000 ppm.

Summary of Observations:
1. Phase I Lab Investigation (OOS-2026-031) confirmed GC system suitability, 99.4% standard recovery, and duplicate sample results of 4,210 ppm and 4,290 ppm. Analytical error was ruled out.
2. During drying on 2026-11-18, wet cake (LOD 14.8% w/w) was loaded across 24 trays in VTD-04 at 55 +/- 2 C and target vacuum <= 25 mbar.
3. SCADA historian showed pump header vacuum drifted up to 74-82 mbar for 9.5 hours after condenser C-04B defrost, while local chamber gauge PT-VTD04-02 remained stuck at 24 mbar due to dried API residue occluding its diaphragm seal.
4. Utility chilled brine supply to Condenser C-04B rose from -15 C to -4 C between 13:45 and 22:10 because return isolation valve V-409 was left 40% closed following preventive maintenance (WO-2026-1104).
5. Night-shift operator logged 20h total drying time and pulled a single IPC grab sample from Top Tray #2 only (LOD 0.42%) instead of Top/Middle/Bottom composite required by SOP-PRD-118 Rev 06. Trays #19-24 had cake depth of 42 mm vs. validated 25 mm limit; two temporary night operators had lapsed training on tray loading SOP.

Open GMP Gaps:
- Continuous SCADA condenser C-04B vacuum & brine temperature trend export
- Raw GC-Headspace chromatograms and sequence audit trail for OOS-2026-031
- PM work order WO-2026-1104 valve position verification sign-off
- Night-shift operator training matrix for SOP-PRD-118 Rev 06`,
  },
  {
    id: "scenario-impurity-rrt",
    label: "Batch #API-2026-112 — Unknown Impurity Peak at RRT 1.34 (0.28%) during Final Crystallization",
    pdfFilename: "DEV-2026-112_Unknown_Impurity_RRT_1.34_Crystallization.pdf",
    intakeMode: "email",
    emailFrom: "qc.manager@aivoa-pharma.com",
    emailSubject: "URGENT OOS Notification: Batch #API-2026-112 Unknown Impurity RRT 1.34 at 0.28%",
    text: `Deviation ID: DEV-2026-112 | Severity: Critical
API Product: Atorvastatin Calcium Trihydrate API | Batch Number: API-2026-112
Manufacturing Stage: Crystallization | Equipment: CR-201 (4,000 L Glass-Lined Crystallizer)
BMR Reference: BMR-ATOR-CR-2026-112 Rev 09
OOS Analytical Result: Unknown Impurity at RRT 1.34 = 0.28% w/w (ICH Q3A Qualification Limit <= 0.10%; historical 18-batch mean < 0.03%).

Investigation Findings:
- LC-MS/MS structural elucidation (m/z 541.2) identified RRT 1.34 as an oxidative lactone-ring degradation adduct formed at elevated temperature (> 48 C) with trace peroxide / dissolved oxygen.
- SCADA review for CR-201 showed chilled water supply pressure dropped at 21:10 IST during the 55 C to 10 C cooling ramp, holding the slurry at 51 C for 4 hours 25 minutes vs. the validated <= 45-minute window. The BMR lacked an automated high-hold-time alarm at 50 C.
- Nitrogen blanketing pressure on CR-201 dropped from 0.25 bar to 0.02 bar due to a cracked PTFE gasket on sight-glass flange SG-201, permitting oxygen ingress during the thermal hold.
- Secondary-vendor Methanol/Acetonitrile co-solvent Lot #SOL-26-4412 (ChemiPure Ltd., emergency procurement) was charged without peroxide screening because incoming CoA checklist SOP-QC-088 lacked a peroxide test requirement. Retain sample tested 18 ppm peroxide vs. < 2 ppm baseline.

Missing GMP Evidence:
- Full LC-MS/MS fragmentation report for RRT 1.34
- Incoming CoA and drum-by-drum peroxide titration for Lot #SOL-26-4412
- CR-201 pressure-decay leak test post SG-201 gasket replacement
- Nitrogen manifold header pressure log for 2026-11-22 night shift`,
  },
  {
    id: "scenario-reactor-exotherm",
    label: "Batch #API-2026-149 — Reactor R-102 Jacket Glycol Cooling Excursion during Grignard Addition",
    pdfFilename: "DEV-2026-149_Reactor_R102_Glycol_Cooling_Excursion.pdf",
    intakeMode: "text",
    emailFrom: "process.eng@aivoa-pharma.com",
    emailSubject: "Process Excursion DEV-2026-149: Reactor R-102 Grignard Exotherm +14.8 C",
    text: `cGMP PROCESS EXCURSION & DEVIATION REPORT
Deviation ID: DEV-2026-149 | Severity: Major
API Product: Montelukast Sodium Intermediate (Stage-II Key Intermediate)
Batch / Lot Number: API-2026-149 | Stage: Synthesis | Equipment: Reactor R-102 (2,500 L SS316L)
BMR Reference: BMR-MONT-SYN-2026-149 Rev 11
OOT / Analytical Result: Internal batch temperature TT-R102-01 peaked at +14.8 C for 19 min vs. CPP limit -5.0 to +2.0 C; IPC-SYN-04 HPLC assay dropped to 96.1% (Spec >= 98.0%) with 2.4% dimer impurity (typical <= 0.5%).

Technical Investigation Details:
1. During methylmagnesium chloride (Grignard) addition in THF, mass-flow controller MFC-102 dosed reagent at 4.8 kg/min instead of the validated 2.5 kg/min rate.
2. DCS high-temperature interlock (setpoint +1.5 C) failed to trip addition because it had been left in 'Maintenance Override' following a sensor check 48 hours earlier and was never restored under Permit-to-Work closeout SOP-ENG-054.
3. Reactor jacket supply glycol remained at -12 C, yet return delta-T was only 1.8 C (normal > 6.5 C). Mechanical inspection found scale fouling on jacket baffle nozzles and 18% stiction on proportional cooling valve TCV-102A.
4. Control room operator missed the +0.5 C pre-alarm for 11 minutes due to alarm flooding from five nuisance low-level THF header alerts.

Required Verification Gaps:
- DCS Alarm & Interlock Override Audit Log (user ID and timestamp for TT-R102-01 bypass)
- Calibration & stroke-test diagnostic report for valve TCV-102A and MFC-102
- Jacket chemical descaling and U-value heat-transfer qualification record for R-102
- Operator refresher training sign-off for SOP-ENG-054`,
  },
];
