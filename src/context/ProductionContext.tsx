import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { batchRepository } from "../data/batchRepository";
import { productionReducer } from "../features/production/productionReducer";
import type {
  ProductionAction,
  ProductionCommand,
} from "../features/production/productionReducer";
import type {
  ProductionBatch,
  ProductionState,
} from "../features/production/productionTypes";

interface ProductionContextValue {
  state: ProductionState;
  dispatch: (action: ProductionCommand) => void;
  loading: boolean;
  error: string;
}
const Context = createContext<ProductionContextValue | null>(null);
export function ProductionProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(productionReducer, { batches: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const dispatch = useCallback((action: ProductionCommand) => {
    rawDispatch({
      ...action,
      meta: {
        occurredAt: new Date().toISOString(),
        activityId: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      },
    } as ProductionAction);
  }, []);
  useEffect(() => {
    let active = true;
    batchRepository
      .getAll()
      .then((batches: ProductionBatch[]) => {
        if (active) rawDispatch({ type: "LOAD_BATCHES", batches });
      })
      .catch(() => {
        if (active)
          setError(
            "We could not load production batches. Please refresh to try again.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const value = useMemo(
    () => ({ state, dispatch, loading, error }),
    [state, dispatch, loading, error],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useProduction() {
  const value = useContext(Context);
  if (!value)
    throw new Error("useProduction must be used inside ProductionProvider");
  return value;
}
