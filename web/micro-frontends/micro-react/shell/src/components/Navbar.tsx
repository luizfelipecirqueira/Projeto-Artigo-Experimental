import { useNavigate } from 'react-router-dom'
import { Button } from 'primereact/button'
import { useAuth } from '../contexts/AuthContext'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand" onClick={() => navigate('/dashboard')}>
          <i className="pi pi-building"></i>
          <span>Banking MFE - React</span>
        </div>

        <div className="navbar-links">
          <Button
            label="Dashboard"
            icon="pi pi-home"
            text
            onClick={() => navigate('/dashboard')}
          />
          <Button
            label="Contas"
            icon="pi pi-wallet"
            text
            onClick={() => navigate('/accounts')}
          />
          <Button
            label="Transações"
            icon="pi pi-money-bill"
            text
            onClick={() => navigate('/transactions')}
          />
          <Button
            label="Relatórios"
            icon="pi pi-chart-bar"
            text
            onClick={() => navigate('/reports')}
          />
        </div>

        <div className="navbar-user">
          <span className="user-name">{user?.fullName}</span>
          <Button
            icon="pi pi-sign-out"
            rounded
            text
            severity="danger"
            onClick={handleLogout}
            tooltip="Sair"
          />
        </div>
      </div>
    </nav>
  )
}
