import { Link } from "react-router";
import { useProduction } from "../context/ProductionContext";
import { getProduct } from "../data/products";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import {
  formatDate,
  formatDateTime,
} from "../features/production/productionUtils";
export default function Dashboard() {
  const { state, loading, error } = useProduction();
  const batches = state.batches;
  const metrics = [
    {
      label: "Total batches",
      value: batches.length,
      note: "Across all products",
    },
    {
      label: "Active batches",
      value: batches.filter((b) =>
        ["PENDING", "ROASTING", "GRINDING"].includes(b.status),
      ).length,
      note: "In production",
    },
    {
      label: "Awaiting quality",
      value: batches.filter((b) => b.status === "QUALITY_REVIEW").length,
      note: "Require reviewer action",
    },
    {
      label: "Approved / completed",
      value: batches.filter((b) => ["APPROVED", "COMPLETED"].includes(b.status))
        .length,
      note: "Quality-cleared batches",
    },
  ];
  const attention = batches.filter((b) =>
    ["QUALITY_REVIEW", "ON_HOLD", "PENDING"].includes(b.status),
  );
  const activity = batches
    .flatMap((b) =>
      b.activity.map((a) => ({
        ...a,
        batchNumber: b.batchNumber,
        batchId: b.id,
      })),
    )
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, 6);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR OPERATIONS AT A GLANCE</span>
          <h1>Overview</h1>
          <p className="page-subtitle">
            Monitor production progress and keep the next actions moving.
          </p>
        </div>
        <Link className="button button-primary" to="/batches">
          View production batches <span aria-hidden="true">→</span>
        </Link>
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      <section className="metric-grid" aria-label="Production metrics">
        {metrics.map((m, i) => (
          <article className="metric-card" key={m.label}>
            <div className="metric-top">
              <span>{m.label}</span>
              <span className={`metric-index metric-index-${i + 1}`}>
                0{i + 1}
              </span>
            </div>
            <strong className="metric-value">{loading ? "—" : m.value}</strong>
            <span className="metric-note">{m.note}</span>
          </article>
        ))}
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PRIORITY QUEUE</span>
              <h2>Needs attention</h2>
            </div>
            <Link to="/quality" className="text-link">
              Open quality review →
            </Link>
          </div>
          {loading ? (
            <p className="muted">Loading batches…</p>
          ) : attention.length === 0 ? (
            <EmptyState
              title="All clear"
              message="There are no batches currently requiring attention."
            />
          ) : (
            <div className="attention-list">
              {attention.map((b) => (
                <Link
                  to={`/batches/${b.id}`}
                  className="attention-item"
                  key={b.id}
                >
                  <span className="attention-indicator" />
                  <div className="attention-main">
                    <strong>{b.batchNumber}</strong>
                    <span>
                      {getProduct(b.productId).shortName} ·{" "}
                      {formatDate(b.productionDate)}
                    </span>
                  </div>
                  <StatusBadge status={b.status} />
                  <span className="row-arrow">→</span>
                </Link>
              ))}
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">LATEST UPDATES</span>
              <h2>Recent activity</h2>
            </div>
            <Link to="/batches" className="text-link">
              All batches →
            </Link>
          </div>
          {loading ? (
            <p className="muted">Loading activity…</p>
          ) : activity.length === 0 ? (
            <EmptyState
              title="No activity yet"
              message="Batch updates will appear here."
            />
          ) : (
            <div className="activity-list">
              {activity.map((a) => (
                <div className="activity-item" key={a.id}>
                  <span className="activity-dot" />
                  <div>
                    <p>{a.message}</p>
                    <Link to={`/batches/${a.batchId}`}>{a.batchNumber}</Link>
                    <time>{formatDateTime(a.occurredAt)}</time>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
