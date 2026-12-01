import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient, extractApiError } from "../../api/client";
import {
  loadCurrentUser,
  loginUser,
  logoutUser,
  signupUser,
} from "../../store/authSlice";

const API_BASE = "/api/rca";

export const createEmptyRca = () => ({
  summary: {
    deviation_id: "",
    api_product_name: "",
    batch_number: "",
    manufacturing_stage: "Synthesis",
    equipment_id: "",
    bmr_ref: "",
    severity: "Major",
    oos_oot_result: "",
    problem_statement: "",
  },
  five_whys: [],
  fishbone: {
    Man: [],
    Machine: [],
    Material: [],
    Method: [],
    Measurement: [],
    Environment: [],
  },
  root_causes: [],
  evidence_gaps: [],
  capa_actions: [],
});

const createEmptySourceDocument = () => ({
  intake_mode: "text",
  filename: null,
  page_count: null,
  email_from: "",
  email_subject: "",
  raw_text: "",
});

const nowIso = () => new Date().toISOString();

const reviewerTag = (reviewer) =>
  reviewer ? `${reviewer.full_name} (${reviewer.role})` : null;

const makeAuditEntry = (actor, action, section, detail, reviewer = null) => ({
  id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  timestamp: nowIso(),
  actor,
  actor_name: actor === "QA Reviewer" ? reviewerTag(reviewer) : null,
  action,
  section,
  detail,
});

const evaluateWorkflowStatus = (state) => {
  const { root_causes, evidence_gaps, capa_actions } = state.currentRca;
  const confirmedCauses = root_causes.filter((c) => c.verified).length;
  const resolvedGaps = evidence_gaps.filter((g) => g.resolved).length;
  const approvedCapas = capa_actions.filter((c) => c.approved).length;

  const allGapsResolved = evidence_gaps.length > 0 && resolvedGaps === evidence_gaps.length;
  if (confirmedCauses >= 1 && allGapsResolved && approvedCapas >= 1) {
    if (state.workflowStatus !== "QA Verified & Closed") {
      state.workflowStatus = "QA Verified & Closed";
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "QA Verification Complete",
          "Workflow Status",
          "All evidence gaps resolved, root cause verified, and CAPA approved. Investigation closed.",
          state.currentReviewer
        )
      );
    }
    return;
  }

  if (state.aiExtractedFields.length > 0 || state.currentRca.summary.deviation_id) {
    if (state.workflowStatus === "QA Verified & Closed") {
      state.workflowStatus = "AI Populated — Under QA Review";
    }
  }
};

const markQaEdited = (state, fieldKey, sectionLabel, detail) => {
  if (!state.qaEditedFields.includes(fieldKey)) {
    state.qaEditedFields.push(fieldKey);
  }
  const last = state.auditTrail[0];
  if (
    last &&
    last.actor === "QA Reviewer" &&
    last.section === sectionLabel &&
    last.action === "Field Edited" &&
    Date.now() - new Date(last.timestamp).getTime() < 5000
  ) {
    last.detail = detail;
    last.actor_name = reviewerTag(state.currentReviewer);
    last.timestamp = nowIso();
  } else {
    state.auditTrail.unshift(
      makeAuditEntry("QA Reviewer", "Field Edited", sectionLabel, detail, state.currentReviewer)
    );
  }
};

export const analyzeText = createAsyncThunk(
  "rca/analyzeText",
  async ({ intake_mode, raw_text, email_from, email_subject }, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post(`${API_BASE}/analyze-text`, {
        intake_mode,
        raw_text,
        email_from,
        email_subject,
      });
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Network error during AI extraction."));
    }
  }
);

export const analyzePdf = createAsyncThunk(
  "rca/analyzePdf",
  async (file, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await apiClient.post(`${API_BASE}/analyze-pdf`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Network error during PDF upload."));
    }
  }
);

export const refineRca = createAsyncThunk(
  "rca/refineRca",
  async ({ instruction }, { getState, rejectWithValue }) => {
    try {
      const { rca } = getState();
      const { data } = await apiClient.post(`${API_BASE}/refine`, {
        instruction,
        current_rca: rca.currentRca,
        source_text: rca.sourceDocument.raw_text || "",
      });
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Network error during AI refinement."));
    }
  }
);

export const fetchInvestigations = createAsyncThunk(
  "rca/fetchInvestigations",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${API_BASE}/investigations`);
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Failed to load saved investigations."));
    }
  }
);

export const loadInvestigation = createAsyncThunk(
  "rca/loadInvestigation",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${API_BASE}/investigations/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Failed to load investigation record."));
    }
  }
);

export const saveInvestigation = createAsyncThunk(
  "rca/saveInvestigation",
  async (_, { getState, dispatch, rejectWithValue }) => {
    try {
      const { rca } = getState();
      const { data } = await apiClient.post(`${API_BASE}/investigations`, {
        id: rca.activeInvestigationId,
        workflow_status: rca.workflowStatus,
        rca_data: rca.currentRca,
        source_document: rca.sourceDocument,
        ai_extracted_fields: rca.aiExtractedFields,
        qa_edited_fields: rca.qaEditedFields,
        audit_trail: rca.auditTrail,
      });
      dispatch(fetchInvestigations());
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Failed to save investigation."));
    }
  }
);

export const deleteInvestigation = createAsyncThunk(
  "rca/deleteInvestigation",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await apiClient.delete(`${API_BASE}/investigations/${id}`);
      dispatch(fetchInvestigations());
      return id;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Failed to delete investigation."));
    }
  }
);

const initialState = {
  activeInvestigationId: null,
  workflowStatus: "Draft",
  currentReviewer: null,
  currentRca: createEmptyRca(),
  sourceDocument: createEmptySourceDocument(),
  aiExtractedFields: [],
  qaEditedFields: [],
  auditTrail: [],
  savedList: [],
  isAnalyzing: false,
  analysisStep: 0,
  executionTelemetry: [],
  isRefining: false,
  refinementHistory: [],
  isSaving: false,
  isLoadingList: false,
  pulseNonce: 0,
  toast: null,
  error: null,
};

const rcaSlice = createSlice({
  name: "rca",
  initialState,
  reducers: {
    resetInvestigation(state) {
      state.activeInvestigationId = null;
      state.workflowStatus = "Draft";
      state.currentRca = createEmptyRca();
      state.sourceDocument = createEmptySourceDocument();
      state.aiExtractedFields = [];
      state.qaEditedFields = [];
      state.auditTrail = [
        makeAuditEntry(
          "System",
          "Session Initialized",
          "Workspace",
          state.currentReviewer
            ? `Started new blank RCA investigation (${reviewerTag(state.currentReviewer)}).`
            : "Started new blank RCA investigation."
        ),
      ];
      state.executionTelemetry = [];
      state.refinementHistory = [];
      state.analysisStep = 0;
      state.error = null;
      state.toast = { type: "info", message: "Started new RCA investigation workspace." };
    },
    showToast(state, action) {
      state.toast = action.payload;
    },
    setAnalysisStep(state, action) {
      state.analysisStep = action.payload;
    },
    clearToast(state) {
      state.toast = null;
    },
    clearError(state) {
      state.error = null;
    },
    updateSourceDocument(state, action) {
      state.sourceDocument = { ...state.sourceDocument, ...action.payload };
    },
    updateSummaryField(state, action) {
      const { field, value } = action.payload;
      state.currentRca.summary[field] = value;
      markQaEdited(
        state,
        `summary.${field}`,
        "Deviation & Batch Summary",
        `Updated ${field.replace(/_/g, " ")} to "${String(value).slice(0, 80)}"`
      );
    },
    updateWhyStep(state, action) {
      const { id, field, value } = action.payload;
      const step = state.currentRca.five_whys.find((w) => w.id === id);
      if (!step) return;
      step[field] = value;
      markQaEdited(
        state,
        `five_whys.${id}`,
        "5 Whys Causal Chain",
        `Edited Why #${step.step_number} (${field})`
      );
    },
    addWhyStep(state) {
      const nextNum = state.currentRca.five_whys.length + 1;
      const id = `why-${Date.now()}`;
      state.currentRca.five_whys.push({
        id,
        step_number: nextNum,
        question: `Why did step ${nextNum - 1} occur?`,
        finding: "",
        evidence_snippet: "",
      });
      state.qaEditedFields.push(`five_whys.${id}`);
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "Step Added",
          "5 Whys Causal Chain",
          `Added manual Why #${nextNum}.`,
          state.currentReviewer
        )
      );
    },
    removeWhyStep(state, action) {
      const id = action.payload;
      state.currentRca.five_whys = state.currentRca.five_whys
        .filter((w) => w.id !== id)
        .map((w, idx) => ({ ...w, step_number: idx + 1 }));
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "Step Removed",
          "5 Whys Causal Chain",
          `Removed Why step (${id}).`,
          state.currentReviewer
        )
      );
    },
    addFishboneFactor(state, action) {
      const { category, description, evidence_snippet = "" } = action.payload;
      const id = `fish-${category.toLowerCase()}-${Date.now()}`;
      state.currentRca.fishbone[category].push({
        id,
        description,
        evidence_snippet,
      });
      state.qaEditedFields.push(`fishbone.${category}.${id}`);
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "Factor Added",
          `6M Fishbone (${category})`,
          `Added factor: "${description}"`,
          state.currentReviewer
        )
      );
    },
    updateFishboneFactor(state, action) {
      const { category, id, description, evidence_snippet } = action.payload;
      const factor = state.currentRca.fishbone[category]?.find((f) => f.id === id);
      if (!factor) return;
      if (description !== undefined) factor.description = description;
      if (evidence_snippet !== undefined) factor.evidence_snippet = evidence_snippet;
      markQaEdited(
        state,
        `fishbone.${category}.${id}`,
        `6M Fishbone (${category})`,
        `Updated factor "${factor.description.slice(0, 60)}"`
      );
    },
    removeFishboneFactor(state, action) {
      const { category, id } = action.payload;
      state.currentRca.fishbone[category] = state.currentRca.fishbone[category].filter(
        (f) => f.id !== id
      );
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "Factor Removed",
          `6M Fishbone (${category})`,
          `Removed factor ${id}.`,
          state.currentReviewer
        )
      );
    },
    updateRootCause(state, action) {
      const { id, field, value } = action.payload;
      const cause = state.currentRca.root_causes.find((c) => c.id === id);
      if (!cause) return;
      cause[field] = value;
      markQaEdited(
        state,
        `root_causes.${id}`,
        "Root Causes",
        `Modified ${cause.cause_type} cause "${cause.title || id}"`
      );
    },
    toggleRootCauseVerified(state, action) {
      const id = action.payload;
      const cause = state.currentRca.root_causes.find((c) => c.id === id);
      if (!cause) return;
      cause.verified = !cause.verified;
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          cause.verified ? "Cause Verified" : "Verification Revoked",
          "Root Causes",
          `${cause.verified ? "Confirmed" : "Unverified"} "${cause.title || cause.description.slice(0, 50)}"`,
          state.currentReviewer
        )
      );
      evaluateWorkflowStatus(state);
    },
    addManualRootCause(state, action) {
      const { cause_type = "primary" } = action.payload || {};
      const id = `rc-${Date.now()}`;
      state.currentRca.root_causes.push({
        id,
        cause_type,
        title: "Manual QA Identified Cause",
        description: "",
        confidence: 85,
        evidence_quote: "",
        verified: false,
      });
      state.qaEditedFields.push(`root_causes.${id}`);
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "Cause Added",
          "Root Causes",
          `Added manual ${cause_type} root cause.`,
          state.currentReviewer
        )
      );
      evaluateWorkflowStatus(state);
    },
    removeRootCause(state, action) {
      const id = action.payload;
      state.currentRca.root_causes = state.currentRca.root_causes.filter((c) => c.id !== id);
      evaluateWorkflowStatus(state);
    },
    toggleEvidenceGapResolved(state, action) {
      const id = action.payload;
      const gap = state.currentRca.evidence_gaps.find((g) => g.id === id);
      if (!gap) return;
      gap.resolved = !gap.resolved;
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          gap.resolved ? "Evidence Gap Resolved" : "Evidence Gap Reopened",
          "Missing Evidence",
          `${gap.resolved ? "Verified" : "Reopened"}: "${gap.record_name}"`,
          state.currentReviewer
        )
      );
      evaluateWorkflowStatus(state);
    },
    updateEvidenceGap(state, action) {
      const { id, field, value } = action.payload;
      const gap = state.currentRca.evidence_gaps.find((g) => g.id === id);
      if (!gap) return;
      gap[field] = value;
      markQaEdited(
        state,
        `evidence_gaps.${id}`,
        "Missing Evidence",
        `Updated ${field} for "${gap.record_name}"`
      );
    },
    addEvidenceGap(state, action) {
      const { record_name, rationale, priority = "Medium" } = action.payload;
      const id = `gap-${Date.now()}`;
      state.currentRca.evidence_gaps.push({
        id,
        record_name,
        rationale,
        priority,
        resolved: false,
        qa_note: "",
      });
      state.qaEditedFields.push(`evidence_gaps.${id}`);
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "Evidence Item Added",
          "Missing Evidence",
          `Added "${record_name}" (${priority})`,
          state.currentReviewer
        )
      );
      evaluateWorkflowStatus(state);
    },
    removeEvidenceGap(state, action) {
      const id = action.payload;
      state.currentRca.evidence_gaps = state.currentRca.evidence_gaps.filter((g) => g.id !== id);
      evaluateWorkflowStatus(state);
    },
    updateCapaAction(state, action) {
      const { id, field, value } = action.payload;
      const capa = state.currentRca.capa_actions.find((c) => c.id === id);
      if (!capa) return;
      capa[field] = value;
      markQaEdited(
        state,
        `capa_actions.${id}`,
        "CAPA Recommendations",
        `Edited ${capa.action_type} CAPA "${capa.title || id}" (${field})`
      );
    },
    toggleCapaApproved(state, action) {
      const id = action.payload;
      const capa = state.currentRca.capa_actions.find((c) => c.id === id);
      if (!capa) return;
      capa.approved = !capa.approved;
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          capa.approved ? "CAPA Approved" : "CAPA Approval Revoked",
          "CAPA Recommendations",
          `${capa.approved ? "Approved" : "Revoked"} ${capa.action_type} CAPA: "${capa.title}"`,
          state.currentReviewer
        )
      );
      evaluateWorkflowStatus(state);
    },
    addCapaAction(state, action) {
      const { action_type = "corrective" } = action.payload || {};
      const id = `capa-${Date.now()}`;
      state.currentRca.capa_actions.push({
        id,
        action_type,
        title: action_type === "corrective" ? "New Corrective Action" : "New Preventive Action",
        rationale: "",
        owner_role: "QA Lead",
        target_timeline: action_type === "corrective" ? "Immediate (48 Hours)" : "30 Days",
        approved: false,
      });
      state.qaEditedFields.push(`capa_actions.${id}`);
      state.auditTrail.unshift(
        makeAuditEntry(
          "QA Reviewer",
          "CAPA Added",
          "CAPA Recommendations",
          `Added manual ${action_type} action.`,
          state.currentReviewer
        )
      );
      evaluateWorkflowStatus(state);
    },
    removeCapaAction(state, action) {
      const id = action.payload;
      state.currentRca.capa_actions = state.currentRca.capa_actions.filter((c) => c.id !== id);
      evaluateWorkflowStatus(state);
    },
  },
  extraReducers: (builder) => {
    const handleAnalysisPending = (state) => {
      state.isAnalyzing = true;
      state.analysisStep = 1;
      state.error = null;
      state.executionTelemetry = [];
    };

    const handleAnalysisFulfilled = (state, action) => {
      const { rca, source_document, ai_extracted_fields, execution_steps } = action.payload;
      state.isAnalyzing = false;
      state.analysisStep = 4;
      state.currentRca = rca;
      state.sourceDocument = source_document;
      state.aiExtractedFields = ai_extracted_fields || [];
      state.qaEditedFields = [];
      state.executionTelemetry = execution_steps || [];
      state.workflowStatus = "AI Populated — Under QA Review";
      state.pulseNonce += 1;
      state.auditTrail.unshift(
        makeAuditEntry(
          "AI Co-Pilot",
          "LangGraph RCA Extraction",
          "Full Investigation",
          `Populated ${rca.summary?.deviation_id || "Deviation"} (${source_document.intake_mode.toUpperCase()}) with ${rca.five_whys?.length || 0} Whys, ${rca.root_causes?.length || 0} Root Causes, ${rca.evidence_gaps?.length || 0} GMP Gaps, and ${rca.capa_actions?.length || 0} CAPAs.`
        )
      );
      state.toast = {
        type: "success",
        message: `AI Co-Pilot populated ${rca.summary?.deviation_id || "RCA record"} for QA review.`,
      };
    };

    const handleAnalysisRejected = (state, action) => {
      state.isAnalyzing = false;
      state.analysisStep = 0;
      state.error = action.payload || "AI extraction failed.";
      state.toast = { type: "error", message: state.error };
    };

    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        state.currentReviewer = action.payload.user;
        state.toast = {
          type: "success",
          message: `Signed in as ${action.payload.user.full_name} (${action.payload.user.role}).`,
        };
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.currentReviewer = action.payload.user;
        state.toast = {
          type: "success",
          message: `Account created for ${action.payload.user.full_name}.`,
        };
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.currentReviewer = action.payload;
      })
      .addCase(logoutUser, (state) => {
        state.currentReviewer = null;
        state.toast = { type: "info", message: "Signed out of AIVOA QMS." };
      })

      .addCase(analyzeText.pending, handleAnalysisPending)
      .addCase(analyzeText.fulfilled, handleAnalysisFulfilled)
      .addCase(analyzeText.rejected, handleAnalysisRejected)
      .addCase(analyzePdf.pending, handleAnalysisPending)
      .addCase(analyzePdf.fulfilled, handleAnalysisFulfilled)
      .addCase(analyzePdf.rejected, handleAnalysisRejected)

      .addCase(refineRca.pending, (state, action) => {
        state.isRefining = true;
        state.error = null;
        state.refinementHistory.push({
          id: `msg-user-${Date.now()}`,
          role: "user",
          content: action.meta.arg.instruction,
          timestamp: nowIso(),
        });
      })
      .addCase(refineRca.fulfilled, (state, action) => {
        const { rca, assistant_reply, updated_fields } = action.payload;
        state.isRefining = false;
        state.currentRca = rca;
        state.pulseNonce += 1;
        const newlyAi = new Set([...state.aiExtractedFields, ...(updated_fields || [])]);
        state.aiExtractedFields = Array.from(newlyAi);
        state.refinementHistory.push({
          id: `msg-ai-${Date.now()}`,
          role: "assistant",
          content: assistant_reply,
          updatedFields: updated_fields || [],
          timestamp: nowIso(),
        });
        state.auditTrail.unshift(
          makeAuditEntry(
            "AI Co-Pilot",
            "AI Refinement Applied",
            (updated_fields || []).join(", ") || "RCA Record",
            assistant_reply
          )
        );
        evaluateWorkflowStatus(state);
        state.toast = { type: "success", message: "AI refinement applied to RCA record." };
      })
      .addCase(refineRca.rejected, (state, action) => {
        state.isRefining = false;
        state.error = action.payload || "Refinement failed.";
        state.refinementHistory.push({
          id: `msg-err-${Date.now()}`,
          role: "assistant",
          content: `Refinement error: ${state.error}`,
          isError: true,
          timestamp: nowIso(),
        });
        state.toast = { type: "error", message: state.error };
      })

      .addCase(fetchInvestigations.pending, (state) => {
        state.isLoadingList = true;
      })
      .addCase(fetchInvestigations.fulfilled, (state, action) => {
        state.isLoadingList = false;
        state.savedList = action.payload || [];
      })
      .addCase(fetchInvestigations.rejected, (state, action) => {
        state.isLoadingList = false;
        state.error = action.payload;
      })

      .addCase(loadInvestigation.fulfilled, (state, action) => {
        const doc = action.payload;
        state.activeInvestigationId = doc.id;
        state.workflowStatus = doc.workflow_status;
        state.currentRca = doc.rca_data;
        state.sourceDocument = doc.source_document;
        state.aiExtractedFields = doc.ai_extracted_fields || [];
        state.qaEditedFields = doc.qa_edited_fields || [];
        state.auditTrail = doc.audit_trail || [];
        state.pulseNonce += 1;
        state.toast = {
          type: "success",
          message: `Loaded ${doc.rca_data?.summary?.deviation_id || "investigation"} from database.`,
        };
      })
      .addCase(loadInvestigation.rejected, (state, action) => {
        state.toast = { type: "error", message: action.payload || "Could not load investigation." };
      })

      .addCase(saveInvestigation.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(saveInvestigation.fulfilled, (state, action) => {
        state.isSaving = false;
        state.activeInvestigationId = action.payload.id;
        state.auditTrail.unshift(
          makeAuditEntry(
            "QA Reviewer",
            "Record Persisted",
            "Database",
            `Saved ${action.payload.rca_data?.summary?.deviation_id || "investigation"} (${action.payload.db_backend || "db"}).`,
            state.currentReviewer
          )
        );
        state.toast = {
          type: "success",
          message: `Saved ${action.payload.rca_data?.summary?.deviation_id || "investigation"} to database.`,
        };
      })
      .addCase(saveInvestigation.rejected, (state, action) => {
        state.isSaving = false;
        state.toast = { type: "error", message: action.payload || "Save failed." };
      })

      .addCase(deleteInvestigation.fulfilled, (state, action) => {
        const deletedId = action.payload;
        if (state.activeInvestigationId === deletedId) {
          state.activeInvestigationId = null;
        }
        state.toast = { type: "info", message: "Deleted saved investigation record." };
      })
      .addCase(deleteInvestigation.rejected, (state, action) => {
        state.toast = { type: "error", message: action.payload || "Delete failed." };
      });
  },
});

export const {
  resetInvestigation,
  showToast,
  setAnalysisStep,
  clearToast,
  clearError,
  updateSourceDocument,
  updateSummaryField,
  updateWhyStep,
  addWhyStep,
  removeWhyStep,
  addFishboneFactor,
  updateFishboneFactor,
  removeFishboneFactor,
  updateRootCause,
  toggleRootCauseVerified,
  addManualRootCause,
  removeRootCause,
  toggleEvidenceGapResolved,
  updateEvidenceGap,
  addEvidenceGap,
  removeEvidenceGap,
  updateCapaAction,
  toggleCapaApproved,
  addCapaAction,
  removeCapaAction,
} = rcaSlice.actions;

export default rcaSlice.reducer;
