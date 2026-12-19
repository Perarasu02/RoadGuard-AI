import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layout/AppLayout.jsx'

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const UploadPage = lazy(() => import('./pages/UploadPage.jsx'))
const AnalysisResultsPage = lazy(() => import('./pages/AnalysisResultsPage.jsx'))
const RiskMonitoringPage = lazy(() => import('./pages/RiskMonitoringPage.jsx'))
const HazardMonitoringPage = lazy(() => import('./pages/HazardMonitoringPage.jsx'))
const AnalyticsHistoryPage = lazy(() => import('./pages/AnalyticsHistoryPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

function PageLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center text-sm text-slate-400">
      <span className="inline-flex items-center gap-3">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan/20 border-t-cyan" />
        Loading workspace…
      </span>
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/results/:videoId" element={<AnalysisResultsPage />} />
          <Route path="/results" element={<Navigate to="/dashboard" replace />} />
          <Route path="/risks" element={<RiskMonitoringPage />} />
          <Route path="/hazards" element={<HazardMonitoringPage />} />
          <Route path="/analytics" element={<AnalyticsHistoryPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
