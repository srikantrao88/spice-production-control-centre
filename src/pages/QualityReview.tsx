import { useState } from "react";
import { Link } from "react-router";
import { useProduction } from "../context/ProductionContext";
import { getProduct } from "../data/products";
import { canApprove } from "../features/production/productionReducer";
import type {
  QualityCheckId,
  QualityCheckResult,
} from "../features/production/productionTypes";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
const CHECK_LABELS: Record<QualityCheckId, string> = {
  APPEARANCE: "Appearance and colour",
  AROMA: "Aroma profile",
  TEXTURE: "Texture and grind consistency",
};
export default function QualityReview() {
  const { state, dispatch } = useProduction();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");
  const reviews = state.batches.filter(
    (b) => b.status === "QUALITY_REVIEW" || b.status === "ON_HOLD",
  );
  const setCheck = (
    batchId: string,
    checkId: QualityCheckId,
    result: QualityCheckResult,
  ) => {
    dispatch({ type: "UPDATE_QUALITY_CHECK", batchId, checkId, result });
    setFeedback("Quality check updated.");
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">REVIEW WORKSPACE</span>
          <h1>Quality review</h1>
          <p className="page-subtitle">
            Complete the illustrative checklist before approving or holding a
            batch.
          </p>
        </div>
        <div className="heading-count">
          <strong>{reviews.length}</strong>
          <span>Open reviews</span>
        </div>
      </div>
      <div className="notice">
        <strong>Demonstration checks only.</strong> Appearance, aroma and
        texture fields are workflow examples, not food-safety standards or
        laboratory tests.
      </div>
      {feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}
      {reviews.length === 0 ? (
        <section className="panel">
          <EmptyState
            title="No reviews waiting"
            message="Batches that reach quality review or are placed on hold will appear here."
          />
        </section>
      ) : (
        <div className="review-list">
          {reviews.map((batch) => {
            const approval = canApprove(batch);
            return (
              <article className="panel review-card" key={batch.id}>
                <div className="review-card-head">
                  <div>
                    <span className="eyebrow">{batch.batchNumber}</span>
                    <h2>{getProduct(batch.productId).shortName}</h2>
                    <p className="muted">Assigned to {batch.assignedTo}</p>
                  </div>
                  <StatusBadge status={batch.status} />
                </div>
                <div className="quality-checks">
                  {batch.qualityChecks.map((check) => (
                    <div className="quality-check" key={check.id}>
                      <div>
                        <strong>{CHECK_LABELS[check.id]}</strong>
                        <small>Illustrative review field</small>
                      </div>
                      <div className="check-actions">
                        <button
                          className={`choice-button ${check.result === "PASSED" ? "selected pass" : ""}`}
                          onClick={() => setCheck(batch.id, check.id, "PASSED")}
                          aria-pressed={check.result === "PASSED"}
                        >
                          Pass
                        </button>
                        <button
                          className={`choice-button ${check.result === "FAILED" ? "selected fail" : ""}`}
                          onClick={() => setCheck(batch.id, check.id, "FAILED")}
                          aria-pressed={check.result === "FAILED"}
                        >
                          Fail
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <label className="notes-label">
                  Reviewer notes
                  <textarea
                    rows={2}
                    placeholder="Add observations or reason for hold…"
                    value={notes[batch.id] ?? batch.reviewNotes ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [batch.id]: e.target.value,
                      }))
                    }
                  />
                </label>
                <div className="review-footer">
                  <div className="approval-reason" role="status">
                    {approval.allowed
                      ? "All required checks passed. This batch is ready for approval."
                      : approval.reason}
                  </div>
                  <div className="review-buttons">
                    <button
                      className="button button-quiet"
                      onClick={() => {
                        dispatch({
                          type: "SAVE_REVIEW_NOTES",
                          batchId: batch.id,
                          notes: notes[batch.id] ?? batch.reviewNotes ?? "",
                        });
                        setFeedback(`Notes saved for ${batch.batchNumber}.`);
                      }}
                    >
                      Save notes
                    </button>
                    <Link
                      className="button button-quiet"
                      to={`/batches/${batch.id}`}
                    >
                      Batch details
                    </Link>
                    <button
                      className="button button-danger"
                      disabled={batch.status === "ON_HOLD"}
                      onClick={() => {
                        dispatch({
                          type: "REJECT_BATCH",
                          batchId: batch.id,
                          notes:
                            notes[batch.id] ??
                            "Rejected during illustrative quality review",
                        });
                        setFeedback(`${batch.batchNumber} moved to on hold.`);
                      }}
                    >
                      Reject / hold
                    </button>
                    <button
                      className="button button-primary"
                      disabled={!approval.allowed}
                      onClick={() => {
                        dispatch({ type: "APPROVE_BATCH", batchId: batch.id });
                        setFeedback(`${batch.batchNumber} approved.`);
                      }}
                    >
                      Approve batch
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
