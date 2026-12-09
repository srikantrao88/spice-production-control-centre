import type { ProductId } from "../../data/products";

export type ProductionStatus =
  | "PENDING"
  | "ROASTING"
  | "GRINDING"
  | "QUALITY_REVIEW"
  | "APPROVED"
  | "COMPLETED"
  | "ON_HOLD";

export type QualityCheckId = "APPEARANCE" | "AROMA" | "TEXTURE";
export type QualityCheckResult = "PENDING" | "PASSED" | "FAILED";
export type ActivityType =
  | "BATCH_CREATED"
  | "STAGE_UPDATED"
  | "QUALITY_REVIEWED"
  | "BATCH_APPROVED"
  | "BATCH_REJECTED"
  | "NOTE_ADDED";

export interface QualityCheck {
  id: QualityCheckId;
  label: string;
  result: QualityCheckResult;
  note?: string;
  checkedAt?: string;
  checkedBy?: string;
}

export interface BatchActivity {
  id: string;
  type: ActivityType;
  message: string;
  occurredAt: string;
  actor: string;
}

export interface ProductionStageEntry {
  status: ProductionStatus;
  enteredAt: string;
  completedAt?: string;
  note?: string;
}

export interface ProductionBatch {
  id: string;
  batchNumber: string;
  productId: ProductId;
  productionDate: string;
  plannedQuantity: number;
  unit: "kg";
  status: ProductionStatus;
  createdAt: string;
  updatedAt: string;
  assignedTo: string;
  stageHistory: ProductionStageEntry[];
  qualityChecks: QualityCheck[];
  activity: BatchActivity[];
  reviewNotes?: string;
}

export interface ProductionState {
  batches: ProductionBatch[];
  lastError?: string;
}
