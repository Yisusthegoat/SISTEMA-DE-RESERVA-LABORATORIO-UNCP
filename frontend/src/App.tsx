import { Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { Dashboard } from "./features/dashboard/Dashboard";
import { Pending } from "./features/pending/Pending";
import { items } from "./routes/navigation";
export function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        {items
          .filter((i) => i.path !== "/")
          .map((i) => (
            <Route
              key={i.path}
              path={i.path}
              element={<Pending title={i.label} />}
            />
          ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
}
