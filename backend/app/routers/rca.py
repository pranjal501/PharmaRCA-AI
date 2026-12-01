from datetime import datetime, timezone
from pathlib import Path
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.ai.rca_graph import (
    collect_extracted_field_keys,
    refine_rca_with_ai,
    run_rca_extraction,
)
from app.config import ROOT_DIR
from app.database import active_db_backend, get_db
from app.models import Investigation, User
from app.routes.auth import get_optional_current_user
from app.schemas import (
    AnalyzeResponse,
    AnalyzeTextRequest,
    InvestigationDetailResponse,
    InvestigationListItem,
    InvestigationSaveRequest,
    RCARecord,
    RefineRequest,
    RefineResponse,
    SourceDocument,
)
from app.services.pdf_extractor import extract_pdf_text

router = APIRouter(prefix="/api/rca", tags=["RCA"])

SAMPLE_DOCS_DIR = ROOT_DIR / "sample_docs"


def _handle_ai_error(exc: Exception) -> HTTPException:
    if isinstance(exc, ValueError):
        return HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    message = str(exc)
    if "401" in message or "invalid_api_key" in message.lower() or "authentication" in message.lower():
        return HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Groq API authentication failed. Verify GROQ_API_KEY in .env.",
        )
    return HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"AI workflow error: {message}",
    )


@router.post("/analyze-text", response_model=AnalyzeResponse)
def analyze_text(payload: AnalyzeTextRequest):
    composed_text = payload.raw_text.strip()
    if payload.intake_mode == "email":
        header_lines = []
        if payload.email_from:
            header_lines.append(f"From: {payload.email_from.strip()}")
        if payload.email_subject:
            header_lines.append(f"Subject: {payload.email_subject.strip()}")
        if header_lines:
            composed_text = "\n".join(header_lines) + "\n\n" + composed_text

    try:
        rca, telemetry, extracted_keys = run_rca_extraction(
            raw_text=composed_text,
            intake_mode=payload.intake_mode,
        )
    except Exception as exc:
        raise _handle_ai_error(exc) from exc

    source_doc = SourceDocument(
        intake_mode=payload.intake_mode,
        email_from=payload.email_from,
        email_subject=payload.email_subject,
        raw_text=composed_text,
    )
    return AnalyzeResponse(
        rca=rca,
        source_document=source_doc,
        ai_extracted_fields=extracted_keys,
        execution_steps=telemetry,
    )


@router.post("/analyze-pdf", response_model=AnalyzeResponse)
async def analyze_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF documents (.pdf) are supported.",
        )

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded PDF file is empty.",
        )

    try:
        extracted_text, page_count = extract_pdf_text(file_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Failed to parse PDF: {exc}",
        ) from exc

    try:
        rca, telemetry, extracted_keys = run_rca_extraction(
            raw_text=extracted_text,
            intake_mode="pdf",
        )
    except Exception as exc:
        raise _handle_ai_error(exc) from exc

    source_doc = SourceDocument(
        intake_mode="pdf",
        filename=file.filename,
        page_count=page_count,
        raw_text=extracted_text,
    )
    return AnalyzeResponse(
        rca=rca,
        source_document=source_doc,
        ai_extracted_fields=extracted_keys,
        execution_steps=telemetry,
    )


@router.post("/refine", response_model=RefineResponse)
def refine_rca(payload: RefineRequest):
    try:
        refined_rca, reply, updated_fields = refine_rca_with_ai(
            instruction=payload.instruction,
            current_rca=payload.current_rca,
            source_text=payload.source_text,
        )
    except Exception as exc:
        raise _handle_ai_error(exc) from exc

    if not updated_fields:
        updated_fields = collect_extracted_field_keys(refined_rca)

    return RefineResponse(
        rca=refined_rca,
        assistant_reply=reply,
        updated_fields=updated_fields,
    )


@router.get("/sample-pdfs")
def list_sample_pdfs():
    if not SAMPLE_DOCS_DIR.exists():
        return []
    files = sorted(SAMPLE_DOCS_DIR.glob("*.pdf"))
    return [
        {
            "filename": f.name,
            "size_bytes": f.stat().st_size,
            "download_url": f"/api/rca/sample-pdfs/{f.name}",
        }
        for f in files
    ]


@router.get("/sample-pdfs/{filename}")
def download_sample_pdf(filename: str):
    safe_name = Path(filename).name
    target = SAMPLE_DOCS_DIR / safe_name
    if not target.exists() or not target.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sample PDF not found.")
    return FileResponse(path=str(target), media_type="application/pdf", filename=safe_name)


@router.post("/investigations", response_model=InvestigationDetailResponse, status_code=status.HTTP_201_CREATED)
def save_investigation(
    payload: InvestigationSaveRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
):
    now = datetime.now(timezone.utc)
    record: Investigation | None = None
    if payload.id:
        record = db.query(Investigation).filter(Investigation.id == payload.id).first()

    summary = payload.rca_data.summary
    deviation_id = summary.deviation_id.strip() or f"DEV-{now.strftime('%Y%m%d-%H%M')}"

    if record is None:
        record = Investigation(
            id=payload.id or str(uuid.uuid4()),
            deviation_id=deviation_id,
            product_name=summary.api_product_name,
            batch_number=summary.batch_number,
            severity=summary.severity,
            workflow_status=payload.workflow_status,
            problem_statement=summary.problem_statement,
            created_by_email=current_user.email if current_user else None,
            created_by_name=f"{current_user.full_name} ({current_user.role})" if current_user else None,
            rca_data=payload.rca_data.model_dump(),
            source_document=payload.source_document.model_dump(),
            ai_extracted_fields=payload.ai_extracted_fields,
            qa_edited_fields=payload.qa_edited_fields,
            audit_trail=[entry.model_dump() for entry in payload.audit_trail],
            created_at=now,
            updated_at=now,
        )
        db.add(record)
    else:
        record.deviation_id = deviation_id
        record.product_name = summary.api_product_name
        record.batch_number = summary.batch_number
        record.severity = summary.severity
        record.workflow_status = payload.workflow_status
        record.problem_statement = summary.problem_statement
        if current_user and not record.created_by_email:
            record.created_by_email = current_user.email
            record.created_by_name = f"{current_user.full_name} ({current_user.role})"
        record.rca_data = payload.rca_data.model_dump()
        record.source_document = payload.source_document.model_dump()
        record.ai_extracted_fields = payload.ai_extracted_fields
        record.qa_edited_fields = payload.qa_edited_fields
        record.audit_trail = [entry.model_dump() for entry in payload.audit_trail]
        record.updated_at = now

    db.commit()
    db.refresh(record)
    return _to_detail_response(record)


@router.get("/investigations", response_model=list[InvestigationListItem])
def list_investigations(db: Session = Depends(get_db)):
    rows = db.query(Investigation).order_by(Investigation.updated_at.desc()).all()
    return [
        InvestigationListItem(
            id=row.id,
            deviation_id=row.deviation_id,
            product_name=row.product_name,
            batch_number=row.batch_number,
            severity=row.severity,
            workflow_status=row.workflow_status,
            problem_statement=row.problem_statement,
            created_by_email=row.created_by_email,
            created_by_name=row.created_by_name,
            created_at=row.created_at.isoformat(),
            updated_at=row.updated_at.isoformat(),
        )
        for row in rows
    ]


@router.get("/investigations/{investigation_id}", response_model=InvestigationDetailResponse)
def get_investigation(investigation_id: str, db: Session = Depends(get_db)):
    record = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigation record not found.")
    return _to_detail_response(record)


@router.delete("/investigations/{investigation_id}")
def delete_investigation(investigation_id: str, db: Session = Depends(get_db)):
    record = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigation record not found.")
    db.delete(record)
    db.commit()
    return {"deleted": True, "id": investigation_id}


def _to_detail_response(record: Investigation) -> InvestigationDetailResponse:
    return InvestigationDetailResponse(
        id=record.id,
        workflow_status=record.workflow_status,  # type: ignore[arg-type]
        rca_data=RCARecord.model_validate(record.rca_data),
        source_document=SourceDocument.model_validate(record.source_document),
        ai_extracted_fields=list(record.ai_extracted_fields or []),
        qa_edited_fields=list(record.qa_edited_fields or []),
        audit_trail=list(record.audit_trail or []),
        created_by_email=record.created_by_email,
        created_by_name=record.created_by_name,
        created_at=record.created_at.isoformat(),
        updated_at=record.updated_at.isoformat(),
        db_backend=active_db_backend,
    )
