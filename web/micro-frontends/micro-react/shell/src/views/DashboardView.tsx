import { useNavigate } from 'react-router-dom'
import { Card } from 'primereact/card'
import { Tag } from 'primereact/tag'
import { useAuth } from '../contexts/AuthContext'

export default function DashboardView() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const mfes = [
    {
      name: 'Contas',
      icon: 'pi-wallet',
      color: '#10b981',
      port: 4001,
      route: '/accounts',
      description: 'Gerenciamento de contas bancárias'
    },
    {
      name: 'Transações',
      icon: 'pi-money-bill',
      color: '#3b82f6',
      port: 4002,
      route: '/transactions',
      description: 'Créditos e débitos'
    },
    {
      name: 'Relatórios',
      icon: 'pi-chart-bar',
      color: '#f59e0b',
      port: 4003,
      route: '/reports',
      description: 'Analytics e exportação'
    }
  ]

  return (
    <div className="dashboard-container">
      <div className="welcome-banner">
        <h1>Bem-vindo, {user?.fullName}! 👋</h1>
        <p>Sistema de Micro-Frontends em React</p>
      </div>

      <div className="mfe-grid">
        {mfes.map((mfe) => (
          <Card 
            key={mfe.name}
            className="mfe-card"
            onClick={() => navigate(mfe.route)}
          >
            <div className="mfe-card-header" style={{ background: mfe.color }}>
              <i className={`pi ${mfe.icon}`}></i>
            </div>
            <div className="mfe-card-body">
              <h3>{mfe.name}</h3>
              <p>{mfe.description}</p>
              <div className="mfe-info">
                <Tag value={`Porta ${mfe.port}`} severity="info" />
                <Tag value="React MFE" severity="success" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="info-card">
        <h3>🏗️ Arquitetura de Micro-Frontends</h3>
        <div className="info-grid">
          <div className="info-item">
            <i className="pi pi-box"></i>
            <div>
              <strong>Module Federation</strong>
              <p>Carregamento dinâmico de módulos remotos</p>
            </div>
          </div>
          <div className="info-item">
            <i className="pi pi-sitemap"></i>
            <div>
              <strong>Independência</strong>
              <p>Cada MFE pode ser desenvolvido e deployado separadamente</p>
            </div>
          </div>
          <div className="info-item">
            <i className="pi pi-database"></i>
            <div>
              <strong>Estado Compartilhado</strong>
              <p>Context API compartilhado entre Shell e MFEs</p>
            </div>
          </div>
          <div className="info-item">
            <i className="pi pi-send"></i>
            <div>
              <strong>Event Bus</strong>
              <p>Comunicação entre micro-frontends via eventos</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="mfe-status">
        <h4>Status dos Micro-Frontends:</h4>
        <div className="status-tags">
          <Tag icon="pi pi-circle-fill" severity="success" value="Shell - Porta 4000" />
          <Tag icon="pi pi-circle-fill" severity="info" value="Accounts MFE - Porta 4001" />
          <Tag icon="pi pi-circle-fill" severity="info" value="Transactions MFE - Porta 4002" />
          <Tag icon="pi pi-circle-fill" severity="info" value="Reports MFE - Porta 4003" />
        </div>
      </div>
    </div>
  )
}
