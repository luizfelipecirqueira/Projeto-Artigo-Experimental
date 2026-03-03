import { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toast } from 'primereact/toast'
import { ConfirmDialog } from 'primereact/confirmdialog'
import { ProgressSpinner } from 'primereact/progressspinner'
import Navbar from './components/Navbar'
import LoginView from './views/LoginView'
import RegisterView from './views/RegisterView'
import DashboardView from './views/DashboardView'
import MfeContainer from './views/MfeContainer'
import { useAuth } from './contexts/AuthContext'
import { useToastRef } from './contexts/ToastContext'

function App() {
  const { isAuthenticated } = useAuth()
  const toastRef = useToastRef()

  return (
    <>
      <Toast ref={toastRef} />
      <ConfirmDialog />
      
      {isAuthenticated && <Navbar />}
      
      <Suspense fallback={
        <div className="flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
          <ProgressSpinner />
        </div>
      }>
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <LoginView /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!isAuthenticated ? <RegisterView /> : <Navigate to="/dashboard" />} />
          
          <Route path="/dashboard" element={isAuthenticated ? <DashboardView /> : <Navigate to="/login" />} />
          <Route path="/accounts/*" element={isAuthenticated ? <MfeContainer mfeName="accounts" /> : <Navigate to="/login" />} />
          <Route path="/transactions/*" element={isAuthenticated ? <MfeContainer mfeName="transactions" /> : <Navigate to="/login" />} />
          <Route path="/reports/*" element={isAuthenticated ? <MfeContainer mfeName="reports" /> : <Navigate to="/login" />} />
          
          <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default App
