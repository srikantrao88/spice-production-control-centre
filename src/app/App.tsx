import { Navigate, Route, Routes } from "react-router";
import AppLayout from "../components/layout/AppLayout";
import Dashboard from "../pages/Dashboard";
import ProductionBatches from "../pages/ProductionBatches";
import BatchDetails from "../pages/BatchDetails";
import QualityReview from "../pages/QualityReview";
import { ProductionProvider } from "../context/ProductionContext";
export default function App() {
  return (
    <ProductionProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Dashboard />} />
          <Route path="/batches" element={<ProductionBatches />} />
          <Route path="/batches/:id" element={<BatchDetails />} />
          <Route path="/quality" element={<QualityReview />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Routes>
    </ProductionProvider>
  );
}
