from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


ManufacturingStage = Literal[
    "Synthesis",
    "Crystallization",
    "Centrifugation",
    "Vacuum Drying",
    "Milling",
]

SeverityLevel = Literal["Critical", "Major", "Minor"]

WorkflowStatus = Literal[
    "Draft",
    "AI Populated — Under QA Review",
    "QA Verified & Closed",
]

FishboneCategoryKey = Literal[
    "Man",
    "Machine",
    "Material",
    "Method",
    "Measurement",
    "Environment",
]

GapPriority = Literal["High", "Medium", "Low"]

OwnerRole = Literal[
    "QA Lead",
    "Process Engineering",
    "Production Supervisor",
    "QC Lab Manager",
]


class DeviationSummary(BaseModel):
    deviation_id: str = Field(default="", description="cGMP Deviation ID, e.g. DEV-2026-084")
    api_product_name: str = Field(default="", description="Active Pharmaceutical Ingredient name")
    batch_number: str = Field(default="", description="Batch or Lot number, e.g. API-2026-084")
    manufacturing_stage: ManufacturingStage = Field(default="Synthesis")
    equipment_id: str = Field(default="", description="Equipment or Reactor ID, e.g. VTD-04 or R-102")
    bmr_ref: str = Field(default="", description="Batch Manufacturing Record reference code")
    severity: SeverityLevel = Field(default="Major")
    oos_oot_result: str = Field(default="", description="OOS or OOT analytical test result vs specification")
    problem_statement: str = Field(default="", description="Concise cGMP executive problem statement")


class WhyStep(BaseModel):
    id: str
    step_number: int = Field(ge=1)
    question: str = Field(default="")
    finding: str = Field(default="")
    evidence_snippet: str = Field(default="")


class FishboneFactor(BaseModel):
    id: str
    description: str
    evidence_snippet: str = ""


class FishboneCategories(BaseModel):
    Man: list[FishboneFactor] = Field(default_factory=list)
    Machine: list[FishboneFactor] = Field(default_factory=list)
    Material: list[FishboneFactor] = Field(default_factory=list)
    Method: list[FishboneFactor] = Field(default_factory=list)
    Measurement: list[FishboneFactor] = Field(default_factory=list)
    Environment: list[FishboneFactor] = Field(default_factory=list)


class RootCauseItem(BaseModel):
    id: str
    cause_type: Literal["primary", "contributing"] = "primary"
    title: str = ""
    description: str = ""
    confidence: int = Field(default=75, ge=0, le=100)
    evidence_quote: str = ""
    verified: bool = False


class EvidenceGapItem(BaseModel):
    id: str
    record_name: str = ""
    rationale: str = ""
    priority: GapPriority = "Medium"
    resolved: bool = False
    qa_note: str = ""


class CapaActionItem(BaseModel):
    id: str
    action_type: Literal["corrective", "preventive"] = "corrective"
    title: str = ""
    rationale: str = ""
    owner_role: OwnerRole = "QA Lead"
    target_timeline: str = "30 Days"
    approved: bool = False


class RCARecord(BaseModel):
    summary: DeviationSummary = Field(default_factory=DeviationSummary)
    five_whys: list[WhyStep] = Field(default_factory=list)
    fishbone: FishboneCategories = Field(default_factory=FishboneCategories)
    root_causes: list[RootCauseItem] = Field(default_factory=list)
    evidence_gaps: list[EvidenceGapItem] = Field(default_factory=list)
    capa_actions: list[CapaActionItem] = Field(default_factory=list)


class SourceDocument(BaseModel):
    intake_mode: Literal["pdf", "text", "email"] = "text"
    filename: Optional[str] = None
    page_count: Optional[int] = None
    email_from: Optional[str] = None
    email_subject: Optional[str] = None
    raw_text: str = ""


class AuditTrailEntry(BaseModel):
    id: str
    timestamp: str
    actor: Literal["AI Co-Pilot", "QA Reviewer", "System"]
    actor_name: Optional[str] = None
    action: str
    section: str
    detail: str


class UserPublic(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    organization: str
    created_at: str


class SignupRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=255)
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    role: str = Field(default="QA Lead", min_length=2, max_length=128)
    organization: str = Field(default="AIVOA Pharma", min_length=2, max_length=255)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic


class ExecutionStepTelemetry(BaseModel):
    step: int
    name: str
    status: Literal["completed", "skipped"] = "completed"
    duration_ms: int


class AnalyzeTextRequest(BaseModel):
    intake_mode: Literal["text", "email"] = "text"
    raw_text: str = Field(..., min_length=20)
    email_from: Optional[str] = None
    email_subject: Optional[str] = None


class AnalyzeResponse(BaseModel):
    rca: RCARecord
    source_document: SourceDocument
    ai_extracted_fields: list[str]
    execution_steps: list[ExecutionStepTelemetry]


class RefineRequest(BaseModel):
    instruction: str = Field(..., min_length=3)
    current_rca: RCARecord
    source_text: str = ""


class RefineResponse(BaseModel):
    rca: RCARecord
    assistant_reply: str
    updated_fields: list[str]


class InvestigationSaveRequest(BaseModel):
    id: Optional[str] = None
    workflow_status: WorkflowStatus = "AI Populated — Under QA Review"
    rca_data: RCARecord
    source_document: SourceDocument
    ai_extracted_fields: list[str] = Field(default_factory=list)
    qa_edited_fields: list[str] = Field(default_factory=list)
    audit_trail: list[AuditTrailEntry] = Field(default_factory=list)


class InvestigationListItem(BaseModel):
    id: str
    deviation_id: str
    product_name: str
    batch_number: str
    severity: str
    workflow_status: str
    problem_statement: str
    created_by_email: Optional[str] = None
    created_by_name: Optional[str] = None
    created_at: str
    updated_at: str


class InvestigationDetailResponse(BaseModel):
    id: str
    workflow_status: WorkflowStatus
    rca_data: RCARecord
    source_document: SourceDocument
    ai_extracted_fields: list[str]
    qa_edited_fields: list[str]
    audit_trail: list[AuditTrailEntry]
    created_by_email: Optional[str] = None
    created_by_name: Optional[str] = None
    created_at: str
    updated_at: str
    db_backend: Optional[str] = None


class HealthResponse(BaseModel):
    status: str
    db_backend: str
    groq_configured: bool
    model: str
    details: Optional[dict[str, Any]] = None
