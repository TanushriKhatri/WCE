import React from "react";
import { useApp } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import { Toast } from "./components/UI";

import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import CatalogPage from "./pages/CatalogPage";
import LineagePage from "./pages/LineagePage";
import QualityPage from "./pages/QualityPage";
import IncidentsPage from "./pages/IncidentsPage";
import ImpactPage from "./pages/ImpactPage";
import TrustPage from "./pages/TrustPage";
import GovernancePage from "./pages/GovernancePage";
import AuditPage from "./pages/AuditPage";
import ConflictsPage from "./pages/ConflictsPage";
import WhatIfPage from "./pages/WhatIfPage";
import ReadinessPage from "./pages/ReadinessPage";
import PriorityPage from "./pages/PriorityPage";

const SCREENS = {
  dashboard: DashboardPage,
  catalog: CatalogPage,
  lineage: LineagePage,
  quality: QualityPage,
  incidents: IncidentsPage,
  impact: ImpactPage,
  trust: TrustPage,
  governance: GovernancePage,
  audit: AuditPage,
  conflicts: ConflictsPage,
  whatif: WhatIfPage,
  readiness: ReadinessPage,
  priority: PriorityPage
};

export default function App() {
  const { state } = useApp();

  if (!state.user) {
    return (
      <>
        <AuthPage />
        <Toast />
      </>
    );
  }

  const ActiveScreen = SCREENS[state.screen] || DashboardPage;

  return (
    <>
      <div className="app-shell">
        <Sidebar />
        <div className="main-area">
          <Topbar />
          <main className="content" id="main-content">
            <ActiveScreen />
          </main>
        </div>
      </div>
      <Toast />
    </>
  );
}