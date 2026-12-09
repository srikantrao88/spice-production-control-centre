import type {
  ProductionBatch,
  ProductionState,
  ProductionStatus,
  QualityCheckId,
  QualityCheckResult,
} from "./productionTypes";

export interface EventMeta {
  occurredAt: string;
  activityId: string;
}
export type ProductionCommand =
  | {
      type: "UPDATE_BATCH_STATUS";
      batchId: string;
      status: ProductionStatus;
      actor?: string;
    }
  | {
      type: "UPDATE_QUALITY_CHECK";
      batchId: string;
      checkId: QualityCheckId;
      result: QualityCheckResult;
      actor?: string;
    }
  | { type: "APPROVE_BATCH"; batchId: string; actor?: string }
  | { type: "REJECT_BATCH"; batchId: string; notes: string; actor?: string }
  | {
      type: "SAVE_REVIEW_NOTES";
      batchId: string;
      notes: string;
      actor?: string;
    }
  | {
      type: "ADD_BATCH_ACTIVITY";
      batchId: string;
      message: string;
      actor?: string;
    };
type WithMeta<T> = T extends { type: string } ? T & { meta: EventMeta } : never;
export type ProductionAction =
  | { type: "LOAD_BATCHES"; batches: ProductionBatch[] }
  | WithMeta<ProductionCommand>;

const NEXT: Partial<Record<ProductionStatus, ProductionStatus>> = {
  PENDING: "ROASTING",
  ROASTING: "GRINDING",
  GRINDING: "QUALITY_REVIEW",
  APPROVED: "COMPLETED",
};

export function canApprove(batch: ProductionBatch): {
  allowed: boolean;
  reason?: string;
} {
  if (batch.status !== "QUALITY_REVIEW" && batch.status !== "ON_HOLD") {
    return {
      allowed: false,
      reason: "Batch must be in quality review before approval.",
    };
  }

  // Check failed results first so the reviewer sees the most important issue.
  if (batch.qualityChecks.some((check) => check.result === "FAILED")) {
    return {
      allowed: false,
      reason: "A failed check prevents approval. Resolve the review first.",
    };
  }

  // Only allow approval after every required check is complete.
  if (batch.qualityChecks.some((check) => check.result === "PENDING")) {
    return {
      allowed: false,
      reason: "Complete all required checks before approval.",
    };
  }

  return { allowed: true };
}

function appendActivity(
  batch: ProductionBatch,
  message: string,
  actor: string | undefined,
  type:
    | "STAGE_UPDATED"
    | "QUALITY_REVIEWED"
    | "BATCH_APPROVED"
    | "BATCH_REJECTED"
    | "NOTE_ADDED",
  meta: EventMeta,
): ProductionBatch {
  return {
    ...batch,
    updatedAt: meta.occurredAt,
    activity: [
      {
        id: meta.activityId,
        type,
        message,
        occurredAt: meta.occurredAt,
        actor: actor ?? "Production team",
      },
      ...batch.activity,
    ],
  };
}

function updateStatus(
  batch: ProductionBatch,
  status: ProductionStatus,
  actor: string | undefined,
  meta: EventMeta,
): ProductionBatch {
  if (
    batch.status === "COMPLETED" ||
    batch.status === "ON_HOLD" ||
    NEXT[batch.status] !== status
  )
    return batch;
  const history = batch.stageHistory.map((entry, index, all) =>
    index === all.length - 1 && !entry.completedAt
      ? { ...entry, completedAt: meta.occurredAt }
      : entry,
  );
  const next = {
    ...batch,
    status,
    updatedAt: meta.occurredAt,
    stageHistory: [...history, { status, enteredAt: meta.occurredAt }],
  };
  return appendActivity(
    next,
    `Production status updated to ${status.replaceAll("_", " ").toLowerCase()}`,
    actor,
    "STAGE_UPDATED",
    meta,
  );
}

export function productionReducer(
  state: ProductionState,
  action: ProductionAction,
): ProductionState {
  if (action.type === "LOAD_BATCHES")
    return { ...state, batches: action.batches, lastError: undefined };
  return {
    ...state,
    batches: state.batches.map((batch) => {
      if (batch.id !== action.batchId) return batch;
      switch (action.type) {
        case "UPDATE_BATCH_STATUS":
          return updateStatus(batch, action.status, action.actor, action.meta);
        case "UPDATE_QUALITY_CHECK": {
          if (batch.status !== "QUALITY_REVIEW" && batch.status !== "ON_HOLD")
            return batch;
          const updated = {
            ...batch,
            qualityChecks: batch.qualityChecks.map((check) =>
              check.id === action.checkId
                ? {
                    ...check,
                    result: action.result,
                    checkedAt: action.meta.occurredAt,
                    checkedBy: action.actor ?? "Production team",
                  }
                : check,
            ),
          };
          return appendActivity(
            updated,
            `${action.checkId.toLowerCase()} check marked ${action.result.toLowerCase()}`,
            action.actor,
            "QUALITY_REVIEWED",
            action.meta,
          );
        }
        case "APPROVE_BATCH": {
          if (!canApprove(batch).allowed) return batch;
          const next = {
            ...batch,
            status: "APPROVED" as const,
            updatedAt: action.meta.occurredAt,
            stageHistory: [
              ...batch.stageHistory,
              {
                status: "APPROVED" as const,
                enteredAt: action.meta.occurredAt,
              },
            ],
          };
          return appendActivity(
            next,
            "Quality review passed and batch approved",
            action.actor,
            "BATCH_APPROVED",
            action.meta,
          );
        }
        case "REJECT_BATCH": {
          if (batch.status !== "QUALITY_REVIEW") return batch;
          const next = {
            ...batch,
            status: "ON_HOLD" as const,
            reviewNotes: action.notes,
            updatedAt: action.meta.occurredAt,
            stageHistory: [
              ...batch.stageHistory,
              {
                status: "ON_HOLD" as const,
                enteredAt: action.meta.occurredAt,
                note: action.notes,
              },
            ],
          };
          return appendActivity(
            next,
            "Batch rejected and moved to on hold",
            action.actor,
            "BATCH_REJECTED",
            action.meta,
          );
        }
        case "SAVE_REVIEW_NOTES": {
          const updated = { ...batch, reviewNotes: action.notes };
          return appendActivity(
            updated,
            "Reviewer notes saved",
            action.actor,
            "NOTE_ADDED",
            action.meta,
          );
        }
        case "ADD_BATCH_ACTIVITY":
          return appendActivity(
            batch,
            action.message,
            action.actor,
            "NOTE_ADDED",
            action.meta,
          );
        default:
          return batch;
      }
    }),
  };
}
