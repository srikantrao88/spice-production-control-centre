import { describe, expect, it } from 'vitest';
import { MOCK_BATCHES } from '../../../data/mockBatches';
import { canApprove, productionReducer } from '../productionReducer';
import type { ProductionBatch, ProductionState } from '../productionTypes';

const batch = (id: string, status?: ProductionBatch['status']) => {
  const found = structuredClone(MOCK_BATCHES.find((item) => item.id === id)!);
  return status ? { ...found, status } : found;
};
const stateWith = (record: ProductionBatch): ProductionState => ({ batches: [record] });

const meta = { occurredAt: '2026-12-08T10:00:00.000Z', activityId: 'test-activity' };

describe('productionReducer', () => {
  it('allows the next valid production-stage transition and records activity', () => {
    const initial = stateWith(batch('batch-2026-041'));
    const next = productionReducer(initial, { type: 'UPDATE_BATCH_STATUS', batchId: 'batch-2026-041', status: 'GRINDING', meta });
    expect(next.batches[0].status).toBe('GRINDING');
    expect(next.batches[0].activity[0].type).toBe('STAGE_UPDATED');
    expect(next.batches[0].stageHistory.at(-1)?.status).toBe('GRINDING');
  });
  it('ignores an invalid status transition', () => {
    const initial = stateWith(batch('batch-2026-041'));
    const next = productionReducer(initial, { type: 'UPDATE_BATCH_STATUS', batchId: 'batch-2026-041', status: 'COMPLETED', meta });
    expect(next.batches[0]).toEqual(initial.batches[0]);
  });
  it('does not allow a generic stage update to bypass quality approval', () => {
    const record = batch('batch-2026-040');
    const next = productionReducer(stateWith(record), { type: 'UPDATE_BATCH_STATUS', batchId: record.id, status: 'APPROVED', meta });
    expect(next.batches[0]).toEqual(record);
  });
  it('blocks approval when quality checks are incomplete', () => {
    const record = batch('batch-2026-040');
    expect(canApprove(record)).toMatchObject({ allowed: false, reason: expect.stringContaining('Complete all') });
    const next = productionReducer(stateWith(record), { type: 'APPROVE_BATCH', batchId: record.id, meta });
    expect(next.batches[0].status).toBe('QUALITY_REVIEW');
  });
  it('blocks approval when any required check has failed', () => {
    const record = batch('batch-2026-038');
    expect(canApprove(record)).toMatchObject({ allowed: false, reason: expect.stringContaining('failed') });
  });
  it('approves a batch when all required checks pass', () => {
    const record = batch('batch-2026-040');
    record.qualityChecks = record.qualityChecks.map((check) => ({ ...check, result: 'PASSED' }));
    const next = productionReducer(stateWith(record), { type: 'APPROVE_BATCH', batchId: record.id, actor: 'Reviewer', meta });
    expect(next.batches[0].status).toBe('APPROVED');
    expect(next.batches[0].activity[0].type).toBe('BATCH_APPROVED');
  });
  it('moves a rejected batch to ON_HOLD and records the reason', () => {
    const record = batch('batch-2026-040');
    const next = productionReducer(stateWith(record), { type: 'REJECT_BATCH', batchId: record.id, notes: 'Needs another review', meta });
    expect(next.batches[0].status).toBe('ON_HOLD');
    expect(next.batches[0].reviewNotes).toBe('Needs another review');
    expect(next.batches[0].activity[0].type).toBe('BATCH_REJECTED');
  });
  it('does not move a completed batch backwards', () => {
    const record = batch('batch-2026-039');
    const next = productionReducer(stateWith(record), { type: 'UPDATE_BATCH_STATUS', batchId: record.id, status: 'ROASTING', meta });
    expect(next.batches[0]).toEqual(record);
  });
});
