# Spice – Production Control Centre

A responsive internal production workspace for monitoring spice-powder batches, following manufacturing stages and recording an illustrative quality-review workflow. It is a frontend engineering exercise built around a deliberately small domain model and a reducer that owns workflow rules.

> **Demonstration data only:** every batch and activity in this project is fictional. The application does not represent actual production, inventory, laboratory testing, food-safety, or regulatory-compliance records. The appearance, aroma and texture checks are illustrative workflow fields only—not official standards or lab tests.

## Intended user and problem

The intended user is a business owner or production supervisor who needs a quick view of batch progress, batches requiring attention, and the current quality-review queue. The application keeps the core operational tasks in one place without introducing charts, authentication, backend services or unnecessary infrastructure.

## Technology

- React 18 and TypeScript
- Vite
- React Router 7
- React `useReducer` for production workflow state; `useState` for local filters and review notes
- Plain CSS with CSS variables and responsive breakpoints
- Vitest, jsdom and React Testing Library dependencies for focused testing

## Run locally

Requires Node.js 20.19+ or 22.12+ (Vite 7 requirement) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Validation

```bash
npm run typecheck
npm run build
npm test
```

## Workspaces

- **Overview** – batch metrics, priority queue and recent activity.
- **Production batches** – searchable and filterable records, product/status filters, date sorting, and empty/loading/error states.
- **Batch details** – batch summary, lifecycle progress, stage history, illustrative quality checklist and activity history. Valid next-stage transitions can be advanced from this view.
- **Quality review** – pass/fail each illustrative check, enter reviewer notes, approve only when every check has passed, or reject and place the batch on hold.

## Screens
1. Overview Screen
<img width="1024" height="768" alt="overviewScreen" src="https://github.com/user-attachments/assets/ab2c2940-ec6d-4a60-b94e-e8225782fd53" />
2. Production Batches Screen
<img width="1024" height="768" alt="productionBatches" src="https://github.com/user-attachments/assets/f4027a7f-31a6-4eb5-95b8-4380ee4410fd" />
3. Quality Review Screen
<img width="1024" height="768" alt="productionBatches" src="https://github.com/user-attachments/assets/8d2d7a8e-e701-4188-abf5-b306d323f23f" />



## Architecture

```text
src/
  app/                  Route composition
  components/
    common/             StatusBadge, EmptyState
    layout/             Sidebar, Header, AppLayout
  context/              ProductionProvider and reducer context
  data/                 Product catalogue, fictional batches, async repository
  features/production/  Domain types, reducer, workflow utilities and tests
  pages/                Overview, batches, batch details, quality review
  styles/               Application styles and design tokens
```

### Data and product configuration

`src/data/products.ts` is the single product catalogue for `SAMBAR`, `RASAM` and `GUN_POWDER`. UI components resolve product names through this configuration rather than duplicating names. `src/data/mockBatches.ts` contains seven fictional records. `batchRepository` simulates asynchronous loading and returns cloned records so the UI does not mutate the fixture objects.

### State management and workflow rules

`ProductionProvider` loads the repository once and exposes a `useReducer` state to the pages. Search, product/status filters, sort order, reviewer text and transient feedback remain local UI state.

The reducer owns transition and review rules:

- `PENDING → ROASTING → GRINDING → QUALITY_REVIEW → APPROVED → COMPLETED`.
- A rejection from `QUALITY_REVIEW` moves the batch to `ON_HOLD`.
- Only the next valid production transition is accepted; completed and on-hold batches cannot be advanced through the normal production-stage action.
- Approval requires all required checks to be completed and passed.
- Every accepted status change appends an activity-history entry.
- Quality check updates and reviewer notes are represented as workflow activity / batch review notes.

### Assumptions and trade-offs

- This is a single-user, in-memory frontend demonstration. Refreshing the browser resets changes to the original mock data.
- The repository is an asynchronous seam for a future API, not a persistence layer.
- The UI uses a restrained table-first layout rather than charts; batch data and actionable queues are more useful for this exercise.
- The status transition rules are intentionally narrow and centralized rather than spread across page components.
- A rejected batch is held for review. The demo permits correcting its illustrative checks and approving it only after all checks pass; it does not model a formal rework workflow.

## Known limitations

- No backend, authentication, roles, persistence, inventory, stock reconciliation, actual output/yield, machine telemetry, notifications or production scheduling.
- The mock repository has a simulated delay. Add `?mockError=1` to the local URL to intentionally exercise the repository error state.
- No real food-safety, laboratory or regulatory process is represented.

## Future improvements

A real deployment would require a secured API, audit-grade persistence, role-based permissions, server-side validation, real production and inventory integrations, a defined quality process approved by the business, and operational monitoring. These are intentionally out of scope for this frontend exercise.
