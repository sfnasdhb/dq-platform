import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Database, AlertTriangle, GitBranch, FileText,
  Trash2, Network, RefreshCw, DollarSign,
  Activity, Server, Archive, Shield, ClipboardList, ChevronDown,
  Zap, LogOut
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useAuthStore } from '../../stores/authStore'
import { useState } from 'react'

interface NavItem {
  to: string
  icon: React.ReactNode
  label: string
  badge?: string | number
}

interface NavGroup {
  label: string
  roles: string[]
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Data Steward',
    roles: ['DATA_STEWARD'],
    items: [
      { to: '/dashboard',  icon: <LayoutDashboard className="w-4 h-4" />, label: 'Overview' },
      { to: '/datasets',   icon: <Database className="w-4 h-4" />,        label: 'Datasets' },
      { to: '/findings',   icon: <AlertTriangle className="w-4 h-4" />,   label: 'Findings' },
      { to: '/schema',     icon: <GitBranch className="w-4 h-4" />,       label: 'Schema Proposals' },
      { to: '/contracts',  icon: <FileText className="w-4 h-4" />,    label: 'Data Contracts' },
    ],
  },
  {
    label: 'Data Engineer',
    roles: ['DATA_ENGINEER'],
    items: [
      { to: '/quarantine', icon: <Trash2 className="w-4 h-4" />,          label: 'Quarantine' },
      { to: '/lineage',    icon: <Network className="w-4 h-4" />,          label: 'Pipeline Lineage' },
      { to: '/replay',     icon: <RefreshCw className="w-4 h-4" />,        label: 'Batch Replay' },
      { to: '/cost',       icon: <DollarSign className="w-4 h-4" />,       label: 'Cost Observatory' },
    ],
  },
  {
    label: 'System Admin',
    roles: ['SYSTEM_ADMIN'],
    items: [
      { to: '/admin/agents',         icon: <Activity className="w-4 h-4" />,     label: 'Agent Health' },
      { to: '/admin/infrastructure', icon: <Server className="w-4 h-4" />,       label: 'Infrastructure' },
      { to: '/admin/retention',      icon: <Archive className="w-4 h-4" />,      label: 'Retention Policy' },
      { to: '/admin/rbac',           icon: <Shield className="w-4 h-4" />,       label: 'RBAC' },
      { to: '/admin/audit',          icon: <ClipboardList className="w-4 h-4" />,label: 'Audit & Compliance' },
    ],
  },
]

function NavGroup({ group }: { group: NavGroup }) {
  const [open, setOpen] = useState(true)
  const location = useLocation()
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
const _isActive = group.items.some((i) => location.pathname.startsWith(i.to))

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-1.5 mb-1 group"
      >
        <span className="text-2xs font-semibold uppercase tracking-widest text-slate-600 group-hover:text-slate-500 transition-colors">
          {group.label}
        </span>
        <ChevronDown className={cn(
          'w-3 h-3 text-slate-600 transition-transform duration-200',
          !open && '-rotate-90'
        )} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden space-y-0.5"
          >
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive: active }) =>
                  cn(active ? 'nav-item-active' : 'nav-item')
                }
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded-full text-2xs bg-brand-500/20 text-brand-300 font-medium">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const ROLE_AVATAR_GRADIENT: Record<string, string> = {
  DATA_STEWARD:  'bg-gradient-to-br from-brand-400 to-purple-500',
  DATA_ENGINEER: 'bg-gradient-to-br from-emerald-400 to-teal-600',
  SYSTEM_ADMIN:  'bg-gradient-to-br from-amber-400 to-orange-600',
}

const ROLE_BADGE: Record<string, string> = {
  DATA_STEWARD:  'bg-brand-500/10 text-brand-400 border-brand-500/20',
  DATA_ENGINEER: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  SYSTEM_ADMIN:  'bg-amber-500/10 text-amber-400 border-amber-500/20',
}

const ROLE_LABEL: Record<string, string> = {
  DATA_STEWARD:  'Data Steward',
  DATA_ENGINEER: 'Data Engineer',
  SYSTEM_ADMIN:  'System Admin',
}

interface SidebarProps {
  collapsed?: boolean
}

export function Sidebar({ collapsed }: SidebarProps) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const visibleGroups = user
    ? navGroups.filter((g) => g.roles.includes(user.role))
    : []

  return (
    <aside className={cn(
      'h-screen flex flex-col bg-surface-900 border-r border-white/6',
      'transition-all duration-300',
      collapsed ? 'w-16' : 'w-60'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-white/6 flex-shrink-0">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-glow-sm">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden">
            <p className="text-sm font-bold text-white leading-none">DataSense</p>
            <p className="text-2xs text-slate-500 mt-0.5">Observability Platform</p>
          </motion.div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2 pt-3">
        {visibleGroups.map((g) => (
          <NavGroup key={g.label} group={g} />
        ))}
      </nav>

      {/* User */}
      {user && (
        <div className="p-3 border-t border-white/6">
          {!collapsed ? (
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg group">
              <div className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0',
                ROLE_AVATAR_GRADIENT[user.role]
              )}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{user.name}</p>
                <span className={cn('text-2xs px-1.5 py-0.5 rounded-full font-medium border', ROLE_BADGE[user.role])}>
                  {ROLE_LABEL[user.role]}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              title="Sign out"
              className="w-full flex items-center justify-center p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </aside>
  )
}
