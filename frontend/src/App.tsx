import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { SiteHeader } from './components/SiteHeader'
import { Footer } from './components/Footer'

const HomePage = lazy(() => import('./pages/HomePage').then((page) => ({ default: page.HomePage })))
const SurveyPage = lazy(() => import('./pages/SurveyPage').then((page) => ({ default: page.SurveyPage })))
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((page) => ({ default: page.ProgressPage })))
const AdminPage = lazy(() => import('./pages/AdminPage').then((page) => ({ default: page.AdminPage })))

export default function App() {
  return <div className="app-shell">
    <SiteHeader />
    <Suspense fallback={<main className="loading-panel">Loading project page…</main>}><Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/survey" element={<SurveyPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes></Suspense>
    <Footer />
  </div>
}
