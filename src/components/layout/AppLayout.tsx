import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./Header";
export default function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-shell">
        <Header />
        <main className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          ADIGE RASAA <span>·</span> Fictional demonstration data only
        </footer>
      </div>
    </div>
  );
}
