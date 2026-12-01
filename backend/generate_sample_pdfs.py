from pathlib import Path
from fpdf import FPDF
from fpdf.enums import XPos, YPos


SAMPLE_DOCS_DIR = Path(__file__).resolve().parents[1] / "sample_docs"


SCENARIO_REPORTS = [
    {
        "filename": "DEV-2026-084_Residual_Methanol_OOS_VTD04.pdf",
        "doc_code": "QMS-DEV-2026-084",
        "title": "cGMP DEVIATION & OOS INVESTIGATION REPORT",
        "subtitle": "Residual Methanol OOS in Vacuum Tray Dryer VTD-04 (Batch #API-2026-084)",
        "metadata": [
            ("Deviation ID", "DEV-2026-084"),
            ("API Product", "Sitagliptin Phosphate Monohydrate API"),
            ("Batch / Lot Number", "API-2026-084"),
            ("Manufacturing Stage", "Vacuum Drying"),
            ("Equipment ID", "VTD-04 (Vacuum Tray Dryer, Block-B)"),
            ("BMR Reference", "BMR-SITA-VD-2026-084 Rev 04"),
            ("Severity Classification", "Critical"),
            ("OOS Analytical Result", "Residual Methanol: 4,250 ppm (ICH Q3C Spec: <= 3,000 ppm)"),
        ],
        "pages": [
            {
                "heading": "1. Executive Summary & Event Chronology",
                "body": (
                    "During finished API release testing of Sitagliptin Phosphate Monohydrate Batch #API-2026-084 "
                    "(Lot Size: 185.0 kg), QC Headspace Gas Chromatography (Method QC-GC-042) reported an Out-of-Specification "
                    "(OOS) residual methanol concentration of 4,250 ppm against the ICH Q3C Class 2 specification limit of <= 3,000 ppm. "
                    "Phase I Laboratory Investigation (OOS-2026-031) verified system suitability, standard recovery (99.4%), "
                    "and duplicate sample preparations (4,210 ppm and 4,290 ppm), invalidating analytical error and escalating "
                    "the event to a full manufacturing root cause investigation.\n\n"
                    "Event Timeline (BMR-SITA-VD-2026-084):\n"
                    "- 2026-11-18 06:15 IST: Wet cake (LOD 14.8% w/w) charged across 24 stainless steel trays in VTD-04.\n"
                    "- 2026-11-18 07:00 IST: Vacuum drying initiated per SOP-PRD-118; target jacket temp 55 +/- 2 C, target vacuum <= 25 mbar.\n"
                    "- 2026-11-18 14:30 IST: SCADA historian recorded chamber vacuum drifting from 22 mbar up to 78 mbar following "
                    "condenser C-04B defrost cycle, but local chamber gauge displayed 24 mbar due to a fouled diaphragm seal.\n"
                    "- 2026-11-19 03:00 IST: Night-shift operator recorded total drying time as 20 hours (meeting minimum 18-hour BMR hold) "
                    "and pulled a single composite grab sample from Top Tray #2 only (LOD 0.42%, passing IPC <= 0.50%).\n"
                    "- 2026-11-19 11:40 IST: Final composite sample submitted to QC yielded 4,250 ppm residual methanol (OOS)."
                ),
            },
            {
                "heading": "2. Engineering Inspection, SCADA Logs & Process Observations",
                "body": (
                    "Post-deviation mechanical inspection of Vacuum Tray Dryer VTD-04 by Process Engineering and Maintenance "
                    "revealed three converging issues:\n"
                    "1) Condenser Trap C-04B & Vacuum Gauge Discrepancy: The vacuum pressure transmitter PT-VTD04-02 was calibrated "
                    "6 months ago, but its isolation diaphragm seal was partially occluded with dried API cake residue, causing the "
                    "local operator HMI to read 24 mbar while the independent SCADA pump header transducer read 74-82 mbar for "
                    "nearly 9.5 hours of the drying cycle. Elevated chamber pressure suppressed methanol vapor mass transfer.\n"
                    "2) Chilled Brine Loop Flow Restriction: Utility logs showed glycol/brine supply to Condenser C-04B rose from "
                    "-15 C to -4 C between 13:45 and 22:10 due to a partially closed return isolation valve (V-409) left at 40% "
                    "post-PM, reducing methanol condensation efficiency and causing back-diffusion.\n"
                    "3) Non-Representative IPC Sampling & Tray Loading: SOP-PRD-118 Rev 06 specifies composite IPC sampling from "
                    "Top, Middle, and Bottom trays, yet BMR log shows only Top Tray #2 was sampled at 03:00. Tray #19-24 wet cake "
                    "depth was measured at 42 mm versus the validated 25 mm bed thickness limit because operator training on "
                    "uniform tray spreading had lapsed for two temporary night-shift operators."
                ),
            },
            {
                "heading": "3. Immediate Containment & Missing GMP Records Identified",
                "body": (
                    "Immediate Actions Taken:\n"
                    "- Batch #API-2026-084 (185.0 kg) placed under QA Hold Status (Quarantine Tag #Q-2026-884).\n"
                    "- VTD-04 tagged Out-of-Service pending diaphragm seal replacement, PT-VTD04-02 loop calibration, and valve V-409 verification.\n\n"
                    "Missing Evidence / Open GMP Documentation Gaps Flagged by Preliminary QA Review:\n"
                    "- High Priority: Continuous SCADA condenser C-04B vacuum & brine return temperature trend export (18-Nov to 19-Nov).\n"
                    "- High Priority: Raw GC-Headspace chromatograms and sequence integration audit trail for OOS-2026-031.\n"
                    "- High Priority: Preventive maintenance work order (WO-2026-1104) sign-off for valve V-409 lockout/position check.\n"
                    "- Medium Priority: Operator training matrix verification for night-shift personnel on SOP-PRD-118 Rev 06.\n"
                    "- Medium Priority: Tray-by-tray LOD and residual solvent mapping protocol to evaluate controlled re-drying."
                ),
            },
        ],
    },
    {
        "filename": "DEV-2026-112_Unknown_Impurity_RRT_1.34_Crystallization.pdf",
        "doc_code": "QMS-DEV-2026-112",
        "title": "cGMP DEVIATION & OOT/OOS INVESTIGATION REPORT",
        "subtitle": "Unknown Impurity Peak at RRT 1.34 (0.28%) during Final Crystallization (Batch #API-2026-112)",
        "metadata": [
            ("Deviation ID", "DEV-2026-112"),
            ("API Product", "Atorvastatin Calcium Trihydrate API"),
            ("Batch / Lot Number", "API-2026-112"),
            ("Manufacturing Stage", "Crystallization"),
            ("Equipment ID", "CR-201 (4,000 L Glass-Lined Crystallizer)"),
            ("BMR Reference", "BMR-ATOR-CR-2026-112 Rev 09"),
            ("Severity Classification", "Critical"),
            ("OOS Analytical Result", "Unknown Impurity RRT 1.34: 0.28% w/w (ICH Q3A Qualification Limit: <= 0.10%)"),
        ],
        "pages": [
            {
                "heading": "1. Deviation Overview & Analytical Findings",
                "body": (
                    "Quality Control HPLC Assay & Related Substances testing (Method QC-HPLC-109, UV 244 nm) on finished "
                    "Atorvastatin Calcium Trihydrate Batch #API-2026-112 detected a single unspecified impurity peak at Relative "
                    "Retention Time (RRT) 1.34 at 0.28% area/area, exceeding the ICH Q3A / specification limit of <= 0.10% for "
                    "any unknown impurity. Historical process capability across the preceding 18 batches (API-2026-094 to 111) "
                    "averaged < 0.03% at RRT 1.34.\n\n"
                    "LC-MS/MS structural elucidation initiated by Analytical R&D identified the RRT 1.34 peak (m/z 541.2) as the "
                    "oxidative lactone-ring degradation adduct formed under elevated temperature (> 48 C) in the presence of "
                    "trace peroxide/dissolved oxygen during prolonged slurry hold."
                ),
            },
            {
                "heading": "2. Batch Execution Review & Material/Process Deviations",
                "body": (
                    "Review of BMR-ATOR-CR-2026-112 and SCADA historian data for Crystallizer CR-201 uncovered multiple anomalies:\n"
                    "1) Unplanned Agitation & Cooling Hold: During controlled cooling ramp from 55 C to 10 C (specified rate: "
                    "0.25 C/min), chilled water supply pressure dropped at 21:10 IST, causing the batch to sit at 51 C for 4 hours "
                    "and 25 minutes instead of the validated <= 45 minute transfer/cooling window. No deviation was logged by shift "
                    "supervision at the time because the BMR lacked an explicit maximum hold-time alarm limit at 50 C.\n"
                    "2) Nitrogen Inerting Failure: Dissolved oxygen / headspace nitrogen purge pressure on CR-201 dropped from "
                    "0.25 bar to 0.02 bar due to a cracked PTFE gasket on sight-glass flange SG-201, allowing air ingress during "
                    "the elevated-temperature hold.\n"
                    "3) Solvent Drum Lot Change: Methanol/Acetonitrile co-solvent Lot #SOL-26-4412 (sourced from secondary vendor "
                    "ChemiPure Ltd. under emergency procurement) was charged without peroxide screening test (not currently listed "
                    "on incoming CoA verification checklist SOP-QC-088). Retain sample check showed 18 ppm peroxide versus < 2 ppm baseline."
                ),
            },
            {
                "heading": "3. GMP Impact Assessment & Open Evidence Gaps",
                "body": (
                    "Containment & Scope Assessment:\n"
                    "- Batch #API-2026-112 quarantined pending formal MRB disposition and investigation closure.\n"
                    "- Remaining 14 drums of Co-Solvent Lot #SOL-26-4412 blocked in Warehouse Zone C.\n\n"
                    "Required Evidence & Verification Gaps:\n"
                    "- High Priority: Full LC-MS/MS fragmentation spectrum report confirming RRT 1.34 structure & degradation pathway.\n"
                    "- High Priority: Incoming CoA and peroxide titration results for Co-Solvent Lot #SOL-26-4412 across all drums.\n"
                    "- High Priority: CR-201 mechanical integrity & pressure-decay leak test record post-SG-201 gasket replacement.\n"
                    "- Medium Priority: Cleanroom HVAC / nitrogen manifold header pressure log for 2026-11-22 night shift.\n"
                    "- Low Priority: Historical HPLC chromatogram overlay for batches API-2026-108 through 112."
                ),
            },
        ],
    },
    {
        "filename": "DEV-2026-149_Reactor_R102_Glycol_Cooling_Excursion.pdf",
        "doc_code": "QMS-DEV-2026-149",
        "title": "cGMP PROCESS EXCURSION & DEVIATION REPORT",
        "subtitle": "Reactor R-102 Jacket Glycol Cooling Excursion during Grignard Addition (Batch #API-2026-149)",
        "metadata": [
            ("Deviation ID", "DEV-2026-149"),
            ("API Product", "Montelukast Sodium Intermediate (Stage-II Key Intermediate)"),
            ("Batch / Lot Number", "API-2026-149"),
            ("Manufacturing Stage", "Synthesis"),
            ("Equipment ID", "R-102 (2,500 L SS316L Jacketed Reactor)"),
            ("BMR Reference", "BMR-MONT-SYN-2026-149 Rev 11"),
            ("Severity Classification", "Major"),
            ("OOT / Process Result", "Batch Exotherm Peak: +14.8 C vs. Spec -5.0 to +2.0 C; Assay 96.1% (Spec >= 98.0%)"),
        ],
        "pages": [
            {
                "heading": "1. Excursion Summary & Reaction Telemetry",
                "body": (
                    "During the exothermic Grignard reagent (methylmagnesium chloride in THF) addition step in Reactor R-102 "
                    "for Batch #API-2026-149, the internal batch temperature TT-R102-01 exceeded the upper BMR critical process "
                    "parameter (CPP) limit of +2.0 C, peaking at +14.8 C for 19 minutes before emergency addition stop was triggered.\n\n"
                    "Subsequent in-process HPLC check (IPC-SYN-04) indicated incomplete conversion with elevated dimer/over-addition "
                    "byproduct (2.4% vs. <= 0.5% typical) and reduced assay of 96.1% against the >= 98.0% intermediate acceptance criterion."
                ),
            },
            {
                "heading": "2. Engineering & Operational Root Cause Findings",
                "body": (
                    "Investigation across DCS historian trends, valve actuator diagnostics, and shift logbooks identified:\n"
                    "1) Automated Addition Interlock Bypassed / Threshold Drift: The mass-flow controller MFC-102 dosed Grignard "
                    "solution at 4.8 kg/min instead of the validated 2.5 kg/min rate because the DCS high-temperature interlock "
                    "(setpoint +1.5 C) had been placed in 'Maintenance Override' during a sensor check two days prior and was "
                    "not restored per SOP-ENG-054 Permit-to-Work closeout.\n"
                    "2) Jacket Glycol Fouling & Control Valve Hysteresis: Jacket supply glycol temperature remained at -12 C, "
                    "but the jacket return temperature delta was only 1.8 C (normal > 6.5 C). Inspection revealed scale fouling on "
                    "the reactor jacket baffle nozzles plus 18% stiction on proportional control valve TCV-102A, limiting cooling capacity.\n"
                    "3) Operator Alarm Fatigue & Delayed Response: Five nuisance low-level THF header alarms masked the High-Temp "
                    "pre-alarm (+0.5 C) on the control room screen for 11 minutes before manual intervention."
                ),
            },
            {
                "heading": "3. Containment & Verification Evidence Gaps",
                "body": (
                    "Containment Actions:\n"
                    "- Batch #API-2026-149 held in R-102 / transfer tank TK-105 pending QA & Process Chemistry rework/purge feasibility.\n"
                    "- DCS Maintenance Override audit conducted across all Stage-II synthesis reactors (R-101 to R-104).\n\n"
                    "Outstanding Evidence Gaps Requiring QA Verification:\n"
                    "- High Priority: DCS Alarm & Interlock Override Audit Log showing user ID and timestamp for TT-R102-01 bypass.\n"
                    "- High Priority: Calibration certificate & stroke-test diagnostic report for proportional valve TCV-102A and MFC-102.\n"
                    "- Medium Priority: Jacket chemical descaling & heat-transfer U-value qualification record for R-102.\n"
                    "- Medium Priority: Shift handover logbook pages and operator refresher training sign-off for SOP-ENG-054."
                ),
            },
        ],
    },
]


class PharmaReportPDF(FPDF):
    def __init__(self, doc_code: str, title: str):
        super().__init__()
        self.doc_code = doc_code
        self.report_title = title
        self.set_auto_page_break(auto=True, margin=18)

    def header(self):
        self.set_fill_color(15, 23, 42)
        self.rect(0, 0, 210, 18, "F")
        self.set_xy(12, 5)
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(255, 255, 255)
        self.cell(120, 8, f"AIVOA QMS  |  {self.report_title}", new_x=XPos.RIGHT, new_y=YPos.TOP)
        self.set_font("Courier", "B", 9)
        self.cell(66, 8, self.doc_code, new_x=XPos.LMARGIN, new_y=YPos.NEXT, align="R")
        self.ln(8)

    def footer(self):
        self.set_y(-13)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(100, 116, 139)
        self.cell(0, 8, f"Confidential cGMP / ICH Q7 Quality Record  |  Page {self.page_no()}/{{nb}}", align="C")


def build_pdf(scenario: dict) -> Path:
    SAMPLE_DOCS_DIR.mkdir(parents=True, exist_ok=True)
    pdf = PharmaReportPDF(doc_code=scenario["doc_code"], title=scenario["title"])
    pdf.alias_nb_pages()

    pdf.add_page()
    pdf.set_font("Helvetica", "B", 14)
    pdf.set_text_color(15, 23, 42)
    pdf.multi_cell(0, 7, scenario["subtitle"])
    pdf.ln(3)

    pdf.set_fill_color(248, 250, 252)
    pdf.set_draw_color(226, 232, 240)
    for label, value in scenario["metadata"]:
        pdf.set_font("Helvetica", "B", 9)
        pdf.set_text_color(71, 85, 105)
        pdf.cell(52, 7, label, border=1, fill=True)
        pdf.set_font("Courier", "", 9)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(138, 7, value, border=1, new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    pdf.ln(5)
    for idx, section in enumerate(scenario["pages"]):
        if idx > 0:
            pdf.add_page()
        pdf.set_font("Helvetica", "B", 12)
        pdf.set_text_color(37, 99, 235)
        pdf.cell(0, 8, section["heading"], new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        pdf.set_draw_color(226, 232, 240)
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())
        pdf.ln(3)
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(30, 41, 59)
        pdf.multi_cell(0, 5.5, section["body"])
        pdf.ln(3)

    output_path = SAMPLE_DOCS_DIR / scenario["filename"]
    pdf.output(str(output_path))
    return output_path


def main():
    generated = [build_pdf(item) for item in SCENARIO_REPORTS]
    for path in generated:
        print(f"Generated sample PDF: {path}")


if __name__ == "__main__":
    main()
