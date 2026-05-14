import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { LoginPage } from '../features/auth/LoginPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { DatasetsPage } from '../features/datasets/DatasetsPage'
import { FindingsPage } from '../features/findings/FindingsPage'
import { SchemaPage } from '../features/schema/SchemaPage'
import { ContractsPage } from '../features/contracts/ContractsPage'
import { QuarantinePage } from '../features/quarantine/QuarantinePage'
import { LineagePage } from '../features/lineage/LineagePage'
import { CostPage } from '../features/cost/CostPage'
import { AgentsPage } from '../features/agents/AgentsPage'
import { InfraPage } from '../features/infrastructure/InfraPage'
import { RbacPage } from '../features/rbac/RbacPage'
import { AuditPage } from '../features/audit/AuditPage'
import { useAuthStore } from '../stores/authStore'
import type { Role } from '../types'

const ROLE_HOME: Record<Role, string> = {
  DATA_STEWARD:  '/dashboard',
  DATA_ENGINEER: '/quarantine',
  SYSTEM_ADMIN:  '/admin/agents',
}

const ROLE_ALLOWED: Record<Role, string[]> = {
  DATA_STEWARD:  ['/dashboard', '/datasets', '/findings', '/schema', '/contracts'],
  DATA_ENGINEER: ['/quarantine', '/lineage', '/replay', '/cost'],
  SYSTEM_ADMIN:  ['/admin/agents', '/admin/infrastructure', '/admin/retention', '/admin/rbac', '/admin/audit'],
}

function PlaceholderPage({ name }: { name: string }) {
  return (
    <div className="page-container flex items-center justify-center h-full">
      <div className="text-center">
        <p className="text-slate-500 text-sm">{name} — Coming soon</p>
      </div>
    </div>
  )
}

function ProtectedShell() {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <AppShell />
}

function RoleHome() {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={ROLE_HOME[user.role]} replace />
}

function RoleGuard({ path, children }: { path: string; children: React.ReactNode }) {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  const allowed = ROLE_ALLOWED[user.role]
  if (!allowed.some(p => path.startsWith(p))) {
    return <Navigate to={ROLE_HOME[user.role]} replace />
  }
  return <>{children}</>
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedShell />}>
        <Route index element={<RoleHome />} />

        {/* Data Steward routes */}
        <Route path="/dashboard" element={<RoleGuard path="/dashboard"><DashboardPage /></RoleGuard>} />
        <Route path="/datasets"  element={<RoleGuard path="/datasets"><DatasetsPage /></RoleGuard>} />
        <Route path="/datasets/:id/findings" element={<RoleGuard path="/datasets"><FindingsPage /></RoleGuard>} />
        <Route path="/findings"  element={<RoleGuard path="/findings"><FindingsPage /></RoleGuard>} />
        <Route path="/schema"    element={<RoleGuard path="/schema"><SchemaPage /></RoleGuard>} />
        <Route path="/contracts" element={<RoleGuard path="/contracts"><ContractsPage /></RoleGuard>} />

        {/* Data Engineer routes */}
        <Route path="/quarantine" element={<RoleGuard path="/quarantine"><QuarantinePage /></RoleGuard>} />
        <Route path="/lineage"    element={<RoleGuard path="/lineage"><LineagePage /></RoleGuard>} />
        <Route path="/replay"     element={<RoleGuard path="/replay"><PlaceholderPage name="Batch Replay" /></RoleGuard>} />
        <Route path="/cost"       element={<RoleGuard path="/cost"><CostPage /></RoleGuard>} />

        {/* System Admin routes */}
        <Route path="/admin/agents"         element={<RoleGuard path="/admin/agents"><AgentsPage /></RoleGuard>} />
        <Route path="/admin/infrastructure" element={<RoleGuard path="/admin/infrastructure"><InfraPage /></RoleGuard>} />
        <Route path="/admin/retention"      element={<RoleGuard path="/admin/retention"><PlaceholderPage name="Retention Policy" /></RoleGuard>} />
        <Route path="/admin/rbac"           element={<RoleGuard path="/admin/rbac"><RbacPage /></RoleGuard>} />
        <Route path="/admin/audit"          element={<RoleGuard path="/admin/audit"><AuditPage /></RoleGuard>} />

        <Route path="*" element={<RoleHome />} />
      </Route>
    </Routes>
  )
}
