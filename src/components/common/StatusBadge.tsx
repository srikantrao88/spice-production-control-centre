import type { ProductionStatus } from "../../features/production/productionTypes";
const LABELS: Record<ProductionStatus, string> = {
  PENDING: "Pending",
  ROASTING: "Roasting",
  GRINDING: "Grinding",
  QUALITY_REVIEW: "Quality review",
  APPROVED: "Approved",
  COMPLETED: "Completed",
  ON_HOLD: "On hold",
};
export default function StatusBadge({ status }: { status: ProductionStatus }) {
  return (
    <span className={`status status--${status.toLowerCase()}`}>
      {LABELS[status]}
    </span>
  );
}
