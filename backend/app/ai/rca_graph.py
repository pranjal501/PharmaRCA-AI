import json
import re
import time
from typing import Any, Literal, Optional, TypeVar, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field

from app.config import get_settings
from app.schemas import (
    CapaActionItem,
    DeviationSummary,
    EvidenceGapItem,
    ExecutionStepTelemetry,
    FishboneCategories,
    FishboneFactor,
    GapPriority,
    ManufacturingStage,
    OwnerRole,
    RCARecord,
    RootCauseItem,
    SeverityLevel,
    WhyStep,
)


TModel = TypeVar("TModel", bound=BaseModel)

VALID_STAGES: tuple[ManufacturingStage, ...] = (
    "Synthesis",
    "Crystallization",
    "Centrifugation",
    "Vacuum Drying",
    "Milling",
)
VALID_SEVERITIES: tuple[SeverityLevel, ...] = ("Critical", "Major", "Minor")
VALID_OWNER_ROLES: tuple[OwnerRole, ...] = (
    "QA Lead",
    "Process Engineering",
    "Production Supervisor",
    "QC Lab Manager",
)
VALID_PRIORITIES: tuple[GapPriority, ...] = ("High", "Medium", "Low")


class LLMDeviationSummary(BaseModel):
    deviation_id: str = Field(default="")
    api_product_name: str = Field(default="")
    batch_number: str = Field(default="")
    manufacturing_stage: Literal[
        "Synthesis", "Crystallization", "Centrifugation", "Vacuum Drying", "Milling"
    ] = Field(default="Synthesis")
    equipment_id: str = Field(default="")
    bmr_ref: str = Field(default="")
    severity: Literal["Critical", "Major", "Minor"] = Field(default="Major")
    oos_oot_result: str = Field(default="")
    problem_statement: str = Field(default="")


class LLMWhyStep(BaseModel):
    step_number: int = Field(default=1)
    question: str = Field(default="")
    finding: str = Field(default="")
    evidence_snippet: str = Field(default="")


class LLMFishboneFactor(BaseModel):
    description: str = Field(default="")
    evidence_snippet: str = Field(default="")


class LLMCausalAnalysisOutput(BaseModel):
    five_whys: list[LLMWhyStep] = Field(default_factory=list)
    man_factors: list[LLMFishboneFactor] = Field(default_factory=list)
    machine_factors: list[LLMFishboneFactor] = Field(default_factory=list)
    material_factors: list[LLMFishboneFactor] = Field(default_factory=list)
    method_factors: list[LLMFishboneFactor] = Field(default_factory=list)
    measurement_factors: list[LLMFishboneFactor] = Field(default_factory=list)
    environment_factors: list[LLMFishboneFactor] = Field(default_factory=list)


class LLMRootCause(BaseModel):
    cause_type: Literal["primary", "contributing"] = Field(default="primary")
    title: str = Field(default="")
    description: str = Field(default="")
    confidence: int = Field(default=75, ge=0, le=100)
    evidence_quote: str = Field(default="")


class LLMEvidenceGap(BaseModel):
    record_name: str = Field(default="")
    rationale: str = Field(default="")
    priority: Literal["High", "Medium", "Low"] = Field(default="Medium")


class LLMCausesAndGapsOutput(BaseModel):
    root_causes: list[LLMRootCause] = Field(default_factory=list)
    evidence_gaps: list[LLMEvidenceGap] = Field(default_factory=list)


class LLMCapaAction(BaseModel):
    action_type: Literal["corrective", "preventive"] = Field(default="corrective")
    title: str = Field(default="")
    rationale: str = Field(default="")
    owner_role: Literal[
        "QA Lead", "Process Engineering", "Production Supervisor", "QC Lab Manager"
    ] = Field(default="QA Lead")
    target_timeline: str = Field(default="30 Days")


class LLMCapaPlanOutput(BaseModel):
    capa_actions: list[LLMCapaAction] = Field(default_factory=list)


class LLMRefinementOutput(BaseModel):
    assistant_reply: str = Field(default="Applied requested refinement to RCA record.")
    updated_fields: list[str] = Field(default_factory=list)
    summary: Optional[DeviationSummary] = None
    five_whys: Optional[list[WhyStep]] = None
    fishbone: Optional[FishboneCategories] = None
    root_causes: Optional[list[RootCauseItem]] = None
    evidence_gaps: Optional[list[EvidenceGapItem]] = None
    capa_actions: Optional[list[CapaActionItem]] = None


class RCAWorkflowState(TypedDict):
    raw_text: str
    intake_mode: str
    summary: DeviationSummary | None
    five_whys: list[WhyStep]
    fishbone: FishboneCategories | None
    root_causes: list[RootCauseItem]
    evidence_gaps: list[EvidenceGapItem]
    capa_actions: list[CapaActionItem]
    execution_steps: list[dict]


def _get_llm(max_tokens: int = 3000) -> ChatGroq:
    settings = get_settings()
    if not settings.groq_api_key or not settings.groq_api_key.strip():
        raise ValueError(
            "GROQ_API_KEY is not configured. Add a valid Groq API key to .env to run AI extraction."
        )
    return ChatGroq(
        api_key=settings.groq_api_key.strip(),
        model=settings.groq_model.strip() or "openai/gpt-oss-120b",
        temperature=0.1,
        max_tokens=max_tokens,
    )


def _normalize_stage(value: Any) -> ManufacturingStage:
    text = str(value or "").strip()
    for stage in VALID_STAGES:
        if stage.lower() == text.lower():
            return stage
    lowered = text.lower()
    if "dry" in lowered:
        return "Vacuum Drying"
    if "cryst" in lowered:
        return "Crystallization"
    if "centrif" in lowered:
        return "Centrifugation"
    if "mill" in lowered:
        return "Milling"
    return "Synthesis"


def _normalize_severity(value: Any) -> SeverityLevel:
    text = str(value or "").strip().lower()
    for sev in VALID_SEVERITIES:
        if sev.lower() == text:
            return sev
    if "crit" in text or "high" in text:
        return "Critical"
    if "min" in text or "low" in text:
        return "Minor"
    return "Major"


def _normalize_owner(value: Any) -> OwnerRole:
    text = str(value or "").strip()
    for role in VALID_OWNER_ROLES:
        if role.lower() == text.lower():
            return role
    lowered = text.lower()
    if "qc" in lowered or "lab" in lowered or "analyt" in lowered:
        return "QC Lab Manager"
    if "eng" in lowered or "maint" in lowered:
        return "Process Engineering"
    if "prod" in lowered or "oper" in lowered or "mfg" in lowered:
        return "Production Supervisor"
    return "QA Lead"


def _normalize_priority(value: Any) -> GapPriority:
    text = str(value or "").strip().lower()
    for pri in VALID_PRIORITIES:
        if pri.lower() == text:
            return pri
    if "high" in text or "crit" in text:
        return "High"
    if "low" in text:
        return "Low"
    return "Medium"


def _normalize_confidence(value: Any) -> int:
    if isinstance(value, bool):
        return 75
    if isinstance(value, (int, float)):
        num = float(value)
        if 0 < num <= 1.0:
            num *= 100.0
        return max(0, min(100, int(round(num))))
    if isinstance(value, str):
        match = re.search(r"(\d+(?:\.\d+)?)", value)
        if match:
            num = float(match.group(1))
            if 0 < num <= 1.0:
                num *= 100.0
            return max(0, min(100, int(round(num))))
    return 75


def _extract_json_dict(raw_content: Any) -> dict[str, Any]:
    if isinstance(raw_content, list):
        text = "".join(
            part.get("text", "") if isinstance(part, dict) else str(part)
            for part in raw_content
        )
    else:
        text = str(raw_content or "")

    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
        cleaned = cleaned.strip()

    try:
        parsed = json.loads(cleaned)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass

    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end > start:
        parsed = json.loads(cleaned[start : end + 1])
        if isinstance(parsed, dict):
            return parsed

    raise ValueError("LLM response did not contain a valid JSON object.")


def _normalize_summary_dict(item: Any) -> dict[str, Any]:
    raw = dict(item) if isinstance(item, dict) else {}
    if "manufacturing_stage" not in raw and "stage" in raw:
        raw["manufacturing_stage"] = raw.pop("stage")
    if "batch_number" not in raw:
        for alt in ("batch", "batch_no", "lot_number"):
            if alt in raw:
                raw["batch_number"] = raw.pop(alt)
                break
    if "api_product_name" not in raw and "product_name" in raw:
        raw["api_product_name"] = raw.pop("product_name")
    if "equipment_id" not in raw and "equipment" in raw:
        raw["equipment_id"] = raw.pop("equipment")
    if "oos_oot_result" not in raw and "oos_result" in raw:
        raw["oos_oot_result"] = raw.pop("oos_result")

    return {
        "deviation_id": str(raw.get("deviation_id") or ""),
        "api_product_name": str(raw.get("api_product_name") or ""),
        "batch_number": str(raw.get("batch_number") or ""),
        "manufacturing_stage": _normalize_stage(raw.get("manufacturing_stage")),
        "equipment_id": str(raw.get("equipment_id") or ""),
        "bmr_ref": str(raw.get("bmr_ref") or ""),
        "severity": _normalize_severity(raw.get("severity")),
        "oos_oot_result": str(raw.get("oos_oot_result") or ""),
        "problem_statement": str(raw.get("problem_statement") or ""),
    }


def _normalize_why_list(items: Any, include_id: bool = False) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    normalized: list[dict[str, Any]] = []
    for idx, raw in enumerate(items, start=1):
        if not isinstance(raw, dict):
            continue
        item = dict(raw)
        if "finding" not in item:
            for alt in ("findings", "answer", "cause", "observation", "description"):
                if alt in item:
                    item["finding"] = item.pop(alt)
                    break
        if "evidence_snippet" not in item:
            for alt in ("evidence", "evidence_quote", "quote", "source_quote"):
                if alt in item:
                    item["evidence_snippet"] = item.pop(alt)
                    break
        if "question" not in item and "why" in item:
            item["question"] = item.pop("why")
        if "step_number" not in item and "step" in item:
            item["step_number"] = item.pop("step")

        try:
            step_num = max(1, int(item.get("step_number") or idx))
        except (TypeError, ValueError):
            step_num = idx

        entry: dict[str, Any] = {
            "step_number": step_num,
            "question": str(item.get("question") or f"Why #{step_num}?"),
            "finding": str(item.get("finding") or ""),
            "evidence_snippet": str(item.get("evidence_snippet") or ""),
        }
        if include_id:
            entry["id"] = str(item.get("id") or f"why-{idx}")
        normalized.append(entry)
    return normalized


def _normalize_factor_list(
    items: Any, prefix: str = "factor", include_id: bool = False
) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    normalized: list[dict[str, Any]] = []
    for idx, raw in enumerate(items, start=1):
        if isinstance(raw, str):
            entry: dict[str, Any] = {"description": raw, "evidence_snippet": ""}
            if include_id:
                entry["id"] = f"fish-{prefix}-{idx}"
            normalized.append(entry)
            continue
        if not isinstance(raw, dict):
            continue
        item = dict(raw)
        if "description" not in item:
            for alt in ("factor", "title", "name", "cause"):
                if alt in item:
                    item["description"] = item.pop(alt)
                    break
        if "evidence_snippet" not in item:
            for alt in ("evidence", "evidence_quote", "quote"):
                if alt in item:
                    item["evidence_snippet"] = item.pop(alt)
                    break
        entry = {
            "description": str(item.get("description") or ""),
            "evidence_snippet": str(item.get("evidence_snippet") or ""),
        }
        if include_id:
            entry["id"] = str(item.get("id") or f"fish-{prefix}-{idx}")
        normalized.append(entry)
    return normalized


def _normalize_root_causes_list(
    items: Any, include_defaults: bool = False
) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    normalized: list[dict[str, Any]] = []
    for idx, raw in enumerate(items, start=1):
        if not isinstance(raw, dict):
            continue
        item = dict(raw)
        raw_type = str(
            item.get("cause_type") or item.get("type") or item.get("category") or "primary"
        ).lower()
        cause_type = "primary" if "prim" in raw_type else "contributing"

        if "evidence_quote" not in item:
            for alt in ("evidence", "evidence_snippet", "quote", "source_quote"):
                if alt in item:
                    item["evidence_quote"] = item.pop(alt)
                    break

        entry: dict[str, Any] = {
            "cause_type": cause_type,
            "title": str(item.get("title") or f"Root Cause {idx}"),
            "description": str(item.get("description") or item.get("summary") or ""),
            "confidence": _normalize_confidence(item.get("confidence", 75)),
            "evidence_quote": str(item.get("evidence_quote") or ""),
        }
        if include_defaults:
            entry["id"] = str(item.get("id") or f"rc-{idx}")
            entry["verified"] = bool(item.get("verified", False))
        normalized.append(entry)
    return normalized


def _normalize_gaps_list(items: Any, include_defaults: bool = False) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    normalized: list[dict[str, Any]] = []
    for idx, raw in enumerate(items, start=1):
        if not isinstance(raw, dict):
            continue
        item = dict(raw)
        if "record_name" not in item:
            for alt in ("record", "title", "name", "item", "gap"):
                if alt in item:
                    item["record_name"] = item.pop(alt)
                    break
        if "rationale" not in item:
            for alt in ("reason", "description", "justification"):
                if alt in item:
                    item["rationale"] = item.pop(alt)
                    break
        entry: dict[str, Any] = {
            "record_name": str(item.get("record_name") or ""),
            "rationale": str(item.get("rationale") or ""),
            "priority": _normalize_priority(item.get("priority")),
        }
        if include_defaults:
            entry["id"] = str(item.get("id") or f"gap-{idx}")
            entry["resolved"] = bool(item.get("resolved", False))
            entry["qa_note"] = str(item.get("qa_note") or "")
        normalized.append(entry)
    return normalized


def _normalize_capa_list(items: Any, include_defaults: bool = False) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    normalized: list[dict[str, Any]] = []
    for idx, raw in enumerate(items, start=1):
        if not isinstance(raw, dict):
            continue
        item = dict(raw)
        raw_type = str(
            item.get("action_type") or item.get("type") or item.get("category") or "corrective"
        ).lower()
        action_type = "preventive" if "prev" in raw_type else "corrective"

        if "rationale" not in item:
            for alt in ("description", "justification", "details"):
                if alt in item:
                    item["rationale"] = item.pop(alt)
                    break
        if "owner_role" not in item:
            for alt in ("owner", "role", "assignee"):
                if alt in item:
                    item["owner_role"] = item.pop(alt)
                    break
        if "target_timeline" not in item and "timeline" in item:
            item["target_timeline"] = item.pop("timeline")

        entry: dict[str, Any] = {
            "action_type": action_type,
            "title": str(item.get("title") or f"CAPA Action {idx}"),
            "rationale": str(item.get("rationale") or ""),
            "owner_role": _normalize_owner(item.get("owner_role")),
            "target_timeline": str(item.get("target_timeline") or "30 Days"),
        }
        if include_defaults:
            entry["id"] = str(item.get("id") or f"capa-{idx}")
            entry["approved"] = bool(item.get("approved", False))
        normalized.append(entry)
    return normalized


def _normalize_llm_payload(data: dict[str, Any], schema_cls: type[TModel]) -> dict[str, Any]:
    out = dict(data)

    if schema_cls is LLMDeviationSummary:
        return _normalize_summary_dict(out)

    if schema_cls is LLMCausalAnalysisOutput:
        if "five_whys" not in out and "whys" in out:
            out["five_whys"] = out.pop("whys")
        out["five_whys"] = _normalize_why_list(out.get("five_whys"), include_id=False)

        nested_fish = out.get("fishbone")
        if isinstance(nested_fish, dict):
            mapping = {
                "Man": "man_factors",
                "Machine": "machine_factors",
                "Material": "material_factors",
                "Method": "method_factors",
                "Measurement": "measurement_factors",
                "Environment": "environment_factors",
            }
            for src_key, dst_key in mapping.items():
                if dst_key not in out:
                    out[dst_key] = nested_fish.get(src_key) or nested_fish.get(src_key.lower()) or []

        for key in (
            "man_factors",
            "machine_factors",
            "material_factors",
            "method_factors",
            "measurement_factors",
            "environment_factors",
        ):
            out[key] = _normalize_factor_list(out.get(key), include_id=False)
        return out

    if schema_cls is LLMCausesAndGapsOutput:
        out["root_causes"] = _normalize_root_causes_list(
            out.get("root_causes"), include_defaults=False
        )
        out["evidence_gaps"] = _normalize_gaps_list(
            out.get("evidence_gaps"), include_defaults=False
        )
        return out

    if schema_cls is LLMCapaPlanOutput:
        out["capa_actions"] = _normalize_capa_list(
            out.get("capa_actions"), include_defaults=False
        )
        return out

    if schema_cls is LLMRefinementOutput:
        if out.get("summary") is not None:
            out["summary"] = _normalize_summary_dict(out["summary"])
        if out.get("five_whys") is not None:
            out["five_whys"] = _normalize_why_list(out["five_whys"], include_id=True)
        if isinstance(out.get("fishbone"), dict):
            fb = dict(out["fishbone"])
            normalized_fb = {}
            for cat in ("Man", "Machine", "Material", "Method", "Measurement", "Environment"):
                raw_cat = fb.get(cat) if cat in fb else fb.get(cat.lower(), [])
                normalized_fb[cat] = _normalize_factor_list(
                    raw_cat, prefix=cat.lower(), include_id=True
                )
            out["fishbone"] = normalized_fb
        if out.get("root_causes") is not None:
            out["root_causes"] = _normalize_root_causes_list(
                out["root_causes"], include_defaults=True
            )
        if out.get("evidence_gaps") is not None:
            out["evidence_gaps"] = _normalize_gaps_list(
                out["evidence_gaps"], include_defaults=True
            )
        if out.get("capa_actions") is not None:
            out["capa_actions"] = _normalize_capa_list(
                out["capa_actions"], include_defaults=True
            )

        updated = out.get("updated_fields")
        if isinstance(updated, str):
            out["updated_fields"] = [updated]
        elif not isinstance(updated, list):
            inferred = [
                sec
                for sec in (
                    "summary",
                    "five_whys",
                    "fishbone",
                    "root_causes",
                    "evidence_gaps",
                    "capa_actions",
                )
                if out.get(sec) is not None
            ]
            out["updated_fields"] = inferred
        else:
            out["updated_fields"] = [str(x) for x in updated]

        if not out.get("assistant_reply"):
            out["assistant_reply"] = "Applied requested refinement to the RCA record."
        return out

    return out


def invoke_structured_llm(
    llm: ChatGroq,
    schema_cls: type[TModel],
    system_prompt: str,
    user_prompt: str,
    max_tokens: int = 3000,
) -> TModel:
    json_llm = llm.bind(
        response_format={"type": "json_object"},
        max_tokens=max_tokens,
    )
    last_error: Exception | None = None
    retry_hint = ""

    for _attempt in range(2):
        prompt_text = user_prompt if not retry_hint else f"{user_prompt}\n\n{retry_hint}"
        response = json_llm.invoke(
            [
                SystemMessage(content=system_prompt),
                HumanMessage(content=prompt_text),
            ]
        )
        try:
            raw_dict = _extract_json_dict(response.content)
            normalized = _normalize_llm_payload(raw_dict, schema_cls)
            return schema_cls.model_validate(normalized)
        except Exception as exc:
            last_error = exc
            retry_hint = (
                f"Previous JSON output failed validation ({exc}). "
                "Return ONLY one valid JSON object matching the exact field names."
            )

    raise ValueError(f"Structured JSON extraction failed after retries: {last_error}")


def parse_deviation_context(state: RCAWorkflowState) -> dict:
    started = time.perf_counter()
    llm = _get_llm(max_tokens=2000)
    system_prompt = (
        "You are a Principal Pharmaceutical QA & cGMP/ICH Q7 Root Cause Analysis specialist "
        "for Active Pharmaceutical Ingredient (API) manufacturing. "
        "Extract the Deviation & Batch Summary accurately from the source document without inventing IDs or numbers.\n\n"
        "Return ONLY valid JSON with these exact top-level keys:\n"
        "{\n"
        '  "deviation_id": "string, e.g. DEV-2026-084",\n'
        '  "api_product_name": "string",\n'
        '  "batch_number": "string, e.g. API-2026-084",\n'
        '  "manufacturing_stage": "one of: Synthesis | Crystallization | Centrifugation | Vacuum Drying | Milling",\n'
        '  "equipment_id": "string, e.g. VTD-04",\n'
        '  "bmr_ref": "string",\n'
        '  "severity": "one of: Critical | Major | Minor",\n'
        '  "oos_oot_result": "string",\n'
        '  "problem_statement": "string (2-3 sentences)"\n'
        "}"
    )
    user_prompt = f"Intake Mode: {state['intake_mode']}\n\nSource Document:\n{state['raw_text'][:7000]}"
    result = invoke_structured_llm(
        llm, LLMDeviationSummary, system_prompt, user_prompt, max_tokens=2000
    )
    summary = DeviationSummary(
        deviation_id=result.deviation_id,
        api_product_name=result.api_product_name,
        batch_number=result.batch_number,
        manufacturing_stage=_normalize_stage(result.manufacturing_stage),
        equipment_id=result.equipment_id,
        bmr_ref=result.bmr_ref,
        severity=_normalize_severity(result.severity),
        oos_oot_result=result.oos_oot_result,
        problem_statement=result.problem_statement,
    )
    elapsed_ms = int((time.perf_counter() - started) * 1000)
    steps = list(state.get("execution_steps", []))
    steps.append(
        {
            "step": 1,
            "name": "Parsing Deviation & Batch Context",
            "status": "completed",
            "duration_ms": elapsed_ms,
        }
    )
    return {"summary": summary, "execution_steps": steps}


def build_causal_analysis(state: RCAWorkflowState) -> dict:
    started = time.perf_counter()
    llm = _get_llm(max_tokens=3500)
    summary = state["summary"]
    system_prompt = (
        "You are an expert API Pharmaceutical Process & Quality Engineer aligned with ICH Q7 and FDA cGMP. "
        "Construct a 5 Whys causal chain (5 sequential steps) and a 6M Fishbone analysis (1-3 concise factors per branch).\n\n"
        "Return ONLY valid JSON with these exact top-level keys:\n"
        "{\n"
        '  "five_whys": [{"step_number": 1, "question": "string", "finding": "string", "evidence_snippet": "verbatim quote"}],\n'
        '  "man_factors": [{"description": "max 14 words", "evidence_snippet": "string"}],\n'
        '  "machine_factors": [{"description": "max 14 words", "evidence_snippet": "string"}],\n'
        '  "material_factors": [{"description": "max 14 words", "evidence_snippet": "string"}],\n'
        '  "method_factors": [{"description": "max 14 words", "evidence_snippet": "string"}],\n'
        '  "measurement_factors": [{"description": "max 14 words", "evidence_snippet": "string"}],\n'
        '  "environment_factors": [{"description": "max 14 words", "evidence_snippet": "string"}]\n'
        "}"
    )
    user_prompt = (
        f"Deviation Summary:{summary.model_dump_json() if summary else '{}'}\n\n"
        f"Source Document:\n{state['raw_text'][:6500]}"
    )
    result = invoke_structured_llm(
        llm, LLMCausalAnalysisOutput, system_prompt, user_prompt, max_tokens=3500
    )

    five_whys = [
        WhyStep(
            id=f"why-{idx}",
            step_number=idx,
            question=step.question,
            finding=step.finding,
            evidence_snippet=step.evidence_snippet,
        )
        for idx, step in enumerate(result.five_whys, start=1)
    ]

    def _map_factors(prefix: str, items: list[LLMFishboneFactor]) -> list[FishboneFactor]:
        return [
            FishboneFactor(
                id=f"fish-{prefix}-{idx}",
                description=item.description,
                evidence_snippet=item.evidence_snippet,
            )
            for idx, item in enumerate(items, start=1)
        ]

    fishbone = FishboneCategories(
        Man=_map_factors("man", result.man_factors),
        Machine=_map_factors("machine", result.machine_factors),
        Material=_map_factors("material", result.material_factors),
        Method=_map_factors("method", result.method_factors),
        Measurement=_map_factors("measurement", result.measurement_factors),
        Environment=_map_factors("environment", result.environment_factors),
    )

    elapsed_ms = int((time.perf_counter() - started) * 1000)
    steps = list(state.get("execution_steps", []))
    steps.append(
        {
            "step": 2,
            "name": "Building 5 Whys & 6M Fishbone",
            "status": "completed",
            "duration_ms": elapsed_ms,
        }
    )
    return {"five_whys": five_whys, "fishbone": fishbone, "execution_steps": steps}


def evaluate_causes_and_gaps(state: RCAWorkflowState) -> dict:
    started = time.perf_counter()
    llm = _get_llm(max_tokens=3000)
    summary = state["summary"]
    whys_text = "\n".join(
        f"Why {w.step_number}: {w.question} -> {w.finding}" for w in state.get("five_whys", [])
    )
    system_prompt = (
        "You are a Senior Pharmaceutical QA Investigator performing ICH Q7 root cause determination.\n"
        "Identify 1-2 primary root causes, 2-3 contributing factors, and 3-5 concrete missing GMP evidence gaps.\n\n"
        "Return ONLY valid JSON with these exact top-level keys:\n"
        "{\n"
        '  "root_causes": [{"cause_type": "primary or contributing", "title": "string", "description": "string", "confidence": 85, "evidence_quote": "verbatim quote"}],\n'
        '  "evidence_gaps": [{"record_name": "string", "rationale": "string", "priority": "High or Medium or Low"}]\n'
        "}"
    )
    user_prompt = (
        f"Summary:{summary.model_dump_json() if summary else '{}'}\n\n"
        f"5 Whys:\n{whys_text}\n\n"
        f"Source Document:\n{state['raw_text'][:5500]}"
    )
    result = invoke_structured_llm(
        llm, LLMCausesAndGapsOutput, system_prompt, user_prompt, max_tokens=3000
    )

    root_causes = [
        RootCauseItem(
            id=f"rc-{idx}",
            cause_type=rc.cause_type,
            title=rc.title,
            description=rc.description,
            confidence=max(0, min(100, rc.confidence)),
            evidence_quote=rc.evidence_quote,
            verified=False,
        )
        for idx, rc in enumerate(result.root_causes, start=1)
    ]

    evidence_gaps = [
        EvidenceGapItem(
            id=f"gap-{idx}",
            record_name=gap.record_name,
            rationale=gap.rationale,
            priority=gap.priority,
            resolved=False,
            qa_note="",
        )
        for idx, gap in enumerate(result.evidence_gaps, start=1)
    ]

    elapsed_ms = int((time.perf_counter() - started) * 1000)
    steps = list(state.get("execution_steps", []))
    steps.append(
        {
            "step": 3,
            "name": "Evaluating Root Causes & GMP Gaps",
            "status": "completed",
            "duration_ms": elapsed_ms,
        }
    )
    return {
        "root_causes": root_causes,
        "evidence_gaps": evidence_gaps,
        "execution_steps": steps,
    }


def draft_capa_plan(state: RCAWorkflowState) -> dict:
    started = time.perf_counter()
    llm = _get_llm(max_tokens=3000)
    summary = state["summary"]
    causes_text = "\n".join(
        f"- [{c.cause_type.upper()}] {c.title}: {c.description}" for c in state.get("root_causes", [])
    )
    gaps_text = "\n".join(
        f"- [{g.priority}] {g.record_name}" for g in state.get("evidence_gaps", [])
    )
    system_prompt = (
        "You are a Pharmaceutical Quality Systems Director drafting an ICH Q7 / Q10 CAPA Plan.\n"
        "Create 2-3 corrective actions (immediate containment) and 2-3 preventive actions (systemic SOP/engineering/training).\n\n"
        "Return ONLY valid JSON with these exact top-level keys:\n"
        "{\n"
        '  "capa_actions": [{\n'
        '    "action_type": "corrective or preventive",\n'
        '    "title": "string",\n'
        '    "rationale": "string",\n'
        '    "owner_role": "one of: QA Lead | Process Engineering | Production Supervisor | QC Lab Manager",\n'
        '    "target_timeline": "string, e.g. Immediate (48 Hours), 30 Days"\n'
        "  }]\n"
        "}"
    )
    user_prompt = (
        f"Summary:{summary.model_dump_json() if summary else '{}'}\n\n"
        f"Root Causes:\n{causes_text}\n\n"
        f"Evidence Gaps:\n{gaps_text}"
    )
    result = invoke_structured_llm(
        llm, LLMCapaPlanOutput, system_prompt, user_prompt, max_tokens=3000
    )

    capa_actions = [
        CapaActionItem(
            id=f"capa-{idx}",
            action_type=act.action_type,
            title=act.title,
            rationale=act.rationale,
            owner_role=_normalize_owner(act.owner_role),
            target_timeline=act.target_timeline,
            approved=False,
        )
        for idx, act in enumerate(result.capa_actions, start=1)
    ]

    elapsed_ms = int((time.perf_counter() - started) * 1000)
    steps = list(state.get("execution_steps", []))
    steps.append(
        {
            "step": 4,
            "name": "Drafting CAPA Plan",
            "status": "completed",
            "duration_ms": elapsed_ms,
        }
    )
    return {"capa_actions": capa_actions, "execution_steps": steps}


def _build_rca_graph():
    builder = StateGraph(RCAWorkflowState)
    builder.add_node("parse_deviation_context", parse_deviation_context)
    builder.add_node("build_causal_analysis", build_causal_analysis)
    builder.add_node("evaluate_causes_and_gaps", evaluate_causes_and_gaps)
    builder.add_node("draft_capa_plan", draft_capa_plan)

    builder.add_edge(START, "parse_deviation_context")
    builder.add_edge("parse_deviation_context", "build_causal_analysis")
    builder.add_edge("build_causal_analysis", "evaluate_causes_and_gaps")
    builder.add_edge("evaluate_causes_and_gaps", "draft_capa_plan")
    builder.add_edge("draft_capa_plan", END)
    return builder.compile()


rca_workflow_graph = _build_rca_graph()


def collect_extracted_field_keys(rca: RCARecord) -> list[str]:
    keys: list[str] = [
        "summary.deviation_id",
        "summary.api_product_name",
        "summary.batch_number",
        "summary.manufacturing_stage",
        "summary.equipment_id",
        "summary.bmr_ref",
        "summary.severity",
        "summary.oos_oot_result",
        "summary.problem_statement",
    ]
    for step in rca.five_whys:
        keys.append(f"five_whys.{step.id}")
    for cat_name in ("Man", "Machine", "Material", "Method", "Measurement", "Environment"):
        factors = getattr(rca.fishbone, cat_name, [])
        for factor in factors:
            keys.append(f"fishbone.{cat_name}.{factor.id}")
    for cause in rca.root_causes:
        keys.append(f"root_causes.{cause.id}")
    for gap in rca.evidence_gaps:
        keys.append(f"evidence_gaps.{gap.id}")
    for capa in rca.capa_actions:
        keys.append(f"capa_actions.{capa.id}")
    return keys


def run_rca_extraction(
    raw_text: str, intake_mode: str = "text"
) -> tuple[RCARecord, list[ExecutionStepTelemetry], list[str]]:
    initial_state: RCAWorkflowState = {
        "raw_text": raw_text,
        "intake_mode": intake_mode,
        "summary": None,
        "five_whys": [],
        "fishbone": None,
        "root_causes": [],
        "evidence_gaps": [],
        "capa_actions": [],
        "execution_steps": [],
    }
    final_state = rca_workflow_graph.invoke(initial_state)
    record = RCARecord(
        summary=final_state["summary"] or DeviationSummary(),
        five_whys=final_state["five_whys"],
        fishbone=final_state["fishbone"] or FishboneCategories(),
        root_causes=final_state["root_causes"],
        evidence_gaps=final_state["evidence_gaps"],
        capa_actions=final_state["capa_actions"],
    )
    telemetry = [ExecutionStepTelemetry(**item) for item in final_state.get("execution_steps", [])]
    extracted_keys = collect_extracted_field_keys(record)
    return record, telemetry, extracted_keys


def refine_rca_with_ai(
    instruction: str,
    current_rca: RCARecord,
    source_text: str = "",
) -> tuple[RCARecord, str, list[str]]:
    llm = _get_llm(max_tokens=3000)
    system_prompt = (
        "You are an AIVOA QMS AI Co-Pilot assisting a Pharmaceutical QA Reviewer in refining a live cGMP RCA record.\n"
        "Apply ONLY the requested change while preserving existing verified, resolved, approved flags and IDs.\n\n"
        "Return ONLY valid JSON with these exact top-level keys:\n"
        "{\n"
        '  "assistant_reply": "concise summary of applied changes",\n'
        '  "updated_fields": ["list of modified section names, e.g. five_whys, fishbone, root_causes, evidence_gaps, capa_actions, summary"],\n'
        '  "summary": null or full DeviationSummary object,\n'
        '  "five_whys": null or full array of {"id","step_number","question","finding","evidence_snippet"},\n'
        '  "fishbone": null or {"Man":[...],"Machine":[...],"Material":[...],"Method":[...],"Measurement":[...],"Environment":[...]},\n'
        '  "root_causes": null or full array of {"id","cause_type","title","description","confidence","evidence_quote","verified"},\n'
        '  "evidence_gaps": null or full array of {"id","record_name","rationale","priority","resolved","qa_note"},\n'
        '  "capa_actions": null or full array of {"id","action_type","title","rationale","owner_role","target_timeline","approved"}\n'
        "}\n"
        "Leave all unmodified sections as null."
    )
    source_excerpt = f"\nSource Excerpt:\n{source_text[:2000]}" if source_text else ""
    user_prompt = (
        f"QA Reviewer Instruction:\n{instruction}\n\n"
        f"Current RCA JSON:\n{current_rca.model_dump_json()}"
        f"{source_excerpt}"
    )
    result = invoke_structured_llm(
        llm, LLMRefinementOutput, system_prompt, user_prompt, max_tokens=3000
    )
    merged = current_rca.model_copy(deep=True)
    if result.summary is not None:
        merged.summary = result.summary
    if result.five_whys is not None:
        merged.five_whys = result.five_whys
    if result.fishbone is not None:
        merged.fishbone = result.fishbone
    if result.root_causes is not None:
        merged.root_causes = result.root_causes
    if result.evidence_gaps is not None:
        merged.evidence_gaps = result.evidence_gaps
    if result.capa_actions is not None:
        merged.capa_actions = result.capa_actions
    return merged, result.assistant_reply, result.updated_fields
