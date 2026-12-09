import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useProduction } from "../context/ProductionContext";
import { PRODUCT_LIST, getProduct } from "../data/products";
import type { ProductionStatus } from "../features/production/productionTypes";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import { formatDate } from "../features/production/productionUtils";
const STATUSES: ProductionStatus[] = [
  "PENDING",
  "ROASTING",
  "GRINDING",
  "QUALITY_REVIEW",
  "APPROVED",
  "COMPLETED",
  "ON_HOLD",
];
export default function ProductionBatches() {
  const { state, loading, error } = useProduction();
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const filtered = useMemo(
    () =>
      state.batches
        .filter(
          (b) =>
            (b.batchNumber.toLowerCase().includes(query.toLowerCase()) ||
              getProduct(b.productId)
                .name.toLowerCase()
                .includes(query.toLowerCase())) &&
            (product === "ALL" || b.productId === product) &&
            (status === "ALL" || b.status === status),
        )
        .sort((a, b) =>
          sort === "newest"
            ? b.productionDate.localeCompare(a.productionDate)
            : a.productionDate.localeCompare(b.productionDate),
        ),
    [state.batches, query, product, status, sort],
  );
  const clear = () => {
    setQuery("");
    setProduct("ALL");
    setStatus("ALL");
    setSort("newest");
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PRODUCTION OPERATIONS</span>
          <h1>Production batches</h1>
          <p className="page-subtitle">
            Search, filter and track every batch through its production
            lifecycle.
          </p>
        </div>
        <div className="heading-count">
          <strong>{state.batches.length}</strong>
          <span>Total records</span>
        </div>
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      <section className="panel table-panel">
        <div className="filter-bar">
          <label className="search-field">
            <span className="sr-only">Search batches</span>
            <span aria-hidden="true">⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search batch or product…"
            />
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter by product</span>
            <select
              value={product}
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="ALL">All products</option>
              {PRODUCT_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName}
                </option>
              ))}
            </select>
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter by status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ALL">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="filter-select sort-select">
            <span className="sr-only">Sort by production date</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <button className="button button-quiet" onClick={clear}>
            Clear filters
          </button>
        </div>
        {loading ? (
          <div className="table-loading">Loading production records…</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No batches found"
            message="Try changing your search or filters to see more records."
          />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Batch number</th>
                    <th>Product</th>
                    <th>Production date</th>
                    <th>Planned quantity</th>
                    <th>Current stage</th>
                    <th>Last updated</th>
                    <th>
                      <span className="sr-only">Open batch</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <Link className="batch-link" to={`/batches/${b.id}`}>
                          {b.batchNumber}
                        </Link>
                      </td>
                      <td>
                        <span className="product-name">
                          {getProduct(b.productId).shortName}
                        </span>
                      </td>
                      <td>{formatDate(b.productionDate)}</td>
                      <td>
                        {b.plannedQuantity} {b.unit}
                      </td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                      <td>{formatDate(b.updatedAt.slice(0, 10))}</td>
                      <td>
                        <Link
                          className="icon-link"
                          aria-label={`View ${b.batchNumber}`}
                          to={`/batches/${b.id}`}
                        >
                          ↗
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-foot">
              Showing {filtered.length} of {state.batches.length} batches{" "}
              <span>All quantities are planned, not actual output.</span>
            </div>
          </>
        )}
      </section>
    </>
  );
}
