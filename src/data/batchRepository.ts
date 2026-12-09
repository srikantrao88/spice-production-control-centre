import { MOCK_BATCHES } from "./mockBatches";
import type { ProductionBatch } from "../features/production/productionTypes";

export interface BatchRepository {
  getAll(): Promise<ProductionBatch[]>;
  getById(id: string): Promise<ProductionBatch | undefined>;
}

const SIMULATED_LATENCY_MS = 250;

export const batchRepository: BatchRepository = {
  getAll: () =>
    new Promise((resolve, reject) => {
      window.setTimeout(() => {
        // Intentional demo switch for verifying the repository error state: add ?mockError=1 to the URL.
        if (
          new URLSearchParams(window.location.search).get("mockError") === "1"
        ) {
          reject(new Error("Simulated repository failure"));
          return;
        }
        resolve(MOCK_BATCHES.map((batch) => structuredClone(batch)));
      }, SIMULATED_LATENCY_MS);
    }),
  getById: (id) =>
    new Promise((resolve) => {
      window.setTimeout(() => {
        const batch = MOCK_BATCHES.find((record) => record.id === id);
        resolve(batch ? structuredClone(batch) : undefined);
      }, SIMULATED_LATENCY_MS);
    }),
};
