import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ProtectedRoute from './routes/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ResumeUploadPage from './pages/ResumeUploadPage'
import ResumeListPage from './pages/ResumeListPage'
import ResumeDetailsPage from './pages/ResumeDetailsPage'
import JobDescriptionListPage from './pages/JobDescriptionListPage'
import JobDescriptionFormPage from './pages/JobDescriptionFormPage'
import AiAnalysisPage from './pages/AiAnalysisPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/resumes" element={<ResumeListPage />} />
          <Route path="/resumes/upload" element={<ResumeUploadPage />} />
          <Route path="/resumes/:id" element={<ResumeDetailsPage />} />
          <Route path="/job-descriptions" element={<JobDescriptionListPage />} />
          <Route path="/job-descriptions/new" element={<JobDescriptionFormPage />} />
          <Route path="/job-descriptions/:id/edit" element={<JobDescriptionFormPage />} />
          <Route path="/analysis" element={<AiAnalysisPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  )
}
