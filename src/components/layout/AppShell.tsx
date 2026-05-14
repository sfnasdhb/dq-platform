import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { Toaster } from 'sonner'

const routeTitles: Record<string, { title: string; subtitle?: string }> = {
  '/dashboard':          { title: 'Overview', subtitle: 'Health scores & real-time alerts' },
  '/datasets':           { title: 'Datasets Catalog', subtitle: 'Register and monitor data sources' },
  '/findings':           { title: 'Findings', subtitle: 'Validation errors and quality issues' },
  '/schema':             { title: 'Schema Proposals', subtitle: 'Review and approve schema evolution' },
  '/contracts':          { title: 'Data Contracts', subtitle: 'Producer-consumer agreements' },
  '/quarantine':         { title: 'Quarantine', subtitle: 'Isolated records pending reprocess' },
  '/lineage':            { title: 'Pipeline Lineage', subtitle: 'Trace and debug pipeline runs' },
  '/replay':             { title: 'Batch Replay', subtitle: 'Re-apply rules on historical data' },
  '/cost':               { title: 'Cost Observatory', subtitle: 'Compute and storage spend per pipeline' },
  '/admin/agents':       { title: 'Agent Health', subtitle: 'Monitor 15 agents across 5 roles' },
  '/admin/infrastructure': { title: 'Infrastructure', subtitle: 'Scale Spark, Kafka and partitions' },
  '/admin/retention':    { title: 'Retention Policy', subtitle: 'Data lifecycle management' },
  '/admin/rbac':         { title: 'RBAC Management', subtitle: 'Roles, permissions and PII access' },
  '/admin/audit':        { title: 'Audit & Compliance', subtitle: 'Tamper-proof audit trail' },
}

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const location = useLocation()
  const meta = routeTitles[location.pathname] ?? { title: 'DataSense' }

  return (
    <div className="flex h-screen bg-surface-900 overflow-hidden">
      {/* Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          onMenuToggle={() => setSidebarCollapsed((v) => !v)}
          title={meta.title}
          subtitle={meta.subtitle}
        />

        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: 'rgb(20,23,32)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#e2e8f0',
            borderRadius: '12px',
          },
        }}
      />
    </div>
  )
}
