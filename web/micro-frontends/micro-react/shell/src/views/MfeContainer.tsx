import { lazy, Suspense } from 'react'
import { ProgressSpinner } from 'primereact/progressspinner'

interface MfeContainerProps {
  mfeName: 'accounts' | 'transactions' | 'reports'
}

const mfeMap = {
  accounts: lazy(() => import('mfeAccountsReact/AccountsModule')),
  transactions: lazy(() => import('mfeTransactionsReact/TransactionsModule')),
  reports: lazy(() => import('mfeReportsReact/ReportsModule'))
}

export default function MfeContainer({ mfeName }: MfeContainerProps) {
  const MfeComponent = mfeMap[mfeName]

  return (
    <div className="mfe-container">
      <Suspense 
        fallback={
          <div className="flex align-items-center justify-content-center" style={{ minHeight: '400px' }}>
            <ProgressSpinner />
          </div>
        }
      >
        <MfeComponent />
      </Suspense>
    </div>
  )
}
