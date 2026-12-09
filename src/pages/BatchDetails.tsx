import { Link, useParams } from "react-router";
import { useProduction } from "../context/ProductionContext";
import { getProduct } from "../data/products";
import {
  STAGE_ORDER,
  formatDate,
  formatDateTime,
} from "../features/production/productionUtils";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
export default function BatchDetails() {
  const { id } = useParams();
  const { state, dispatch, loading } = useProduction();
  const batch = state.batches.find((b) => b.id === id);
  if (loading) return <p className="muted">Loading batch…</p>;
  if (!batch)
    return (
      <>
        <Link to="/batches" className="back-link">
          ← Back to batches
        </Link>
        <EmptyState
          title="Batch not found"
          message="This batch may have been removed or the link is incorrect."
        />
      </>
    );
  const currentIndex = STAGE_ORDER.indexOf(
    batch.status as (typeof STAGE_ORDER)[number],
  );
  const next = STAGE_ORDER[currentIndex + 1];
  return (
    <>
      <Link to="/batches" className="back-link">
        ← Back to production batches
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">BATCH DETAILS</span>
          <h1>{batch.batchNumber}</h1>
          <p className="page-subtitle">{getProduct(batch.productId).name}</p>
        </div>
        <StatusBadge status={batch.status} />
      </div>
      <div className="detail-grid">
        <section className="panel detail-main">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PRODUCTION TRACKING</span>
              <h2>Batch progress</h2>
            </div>
            <span className="progress-count">
              {Math.max(0, currentIndex + 1)} / 6 stages
            </span>
          </div>
          <div className="progress-track">
            <span
              style={{
                width: `${Math.max(0, ((currentIndex + 1) / 6) * 100)}%`,
              }}
            />
          </div>
          <div className="stage-list">
            {STAGE_ORDER.map((stage, i) => {
              const done = i < currentIndex;
              const active = i === currentIndex;
              return (
                <div
                  className={`stage-row ${done ? "done" : ""} ${active ? "current" : ""}`}
                  key={stage}
                >
                  <span className="stage-check">{done ? "✓" : i + 1}</span>
                  <div>
                    <strong>{stage.replaceAll("_", " ")}</strong>
                    <small>
                      {batch.stageHistory.find((s) => s.status === stage)
                        ?.enteredAt
                        ? formatDateTime(
                            batch.stageHistory.find((s) => s.status === stage)!
                              .enteredAt,
                          )
                        : "Not started"}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
          {next && batch.status !== "ON_HOLD" && (
            <button
              className="button button-primary"
              onClick={() =>
                dispatch({
                  type: "UPDATE_BATCH_STATUS",
                  batchId: batch.id,
                  status: next,
                })
              }
            >
              Move to {next.replaceAll("_", " ").toLowerCase()} →
            </button>
          )}
          {batch.status === "ON_HOLD" && (
            <p className="inline-note">
              This batch is on hold. Review the quality notes before any further
              action.
            </p>
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">BATCH INFORMATION</span>
              <h2>Summary</h2>
            </div>
          </div>
          <dl className="detail-facts">
            <div>
              <dt>Product</dt>
              <dd>{getProduct(batch.productId).shortName}</dd>
            </div>
            <div>
              <dt>Production date</dt>
              <dd>{formatDate(batch.productionDate)}</dd>
            </div>
            <div>
              <dt>Planned quantity</dt>
              <dd>
                {batch.plannedQuantity} {batch.unit}
              </dd>
            </div>
            <div>
              <dt>Assigned to</dt>
              <dd>{batch.assignedTo}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDateTime(batch.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(batch.updatedAt)}</dd>
            </div>
          </dl>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ILLUSTRATIVE WORKFLOW FIELDS</span>
              <h2>Quality checklist</h2>
            </div>
            <Link className="text-link" to="/quality">
              Quality workspace →
            </Link>
          </div>
          <div className="check-list">
            {batch.qualityChecks.map((c) => (
              <div className="check-row" key={c.id}>
                <span>{c.label}</span>
                <span
                  className={`check-result result-${c.result.toLowerCase()}`}
                >
                  {c.result === "PENDING"
                    ? "Pending"
                    : c.result === "PASSED"
                      ? "Passed"
                      : "Failed"}
                </span>
              </div>
            ))}
          </div>
          {batch.reviewNotes && (
            <p className="review-note">{batch.reviewNotes}</p>
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">AUDIT TRAIL</span>
              <h2>Activity history</h2>
            </div>
          </div>
          <div className="activity-list">
            {batch.activity.map((a) => (
              <div className="activity-item" key={a.id}>
                <span className="activity-dot" />
                <div>
                  <p>{a.message}</p>
                  <span className="activity-meta">
                    {a.actor} · {formatDateTime(a.occurredAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
