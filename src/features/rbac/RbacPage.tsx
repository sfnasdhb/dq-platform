import { useState } from 'react'
import { Shield, Plus, Check, X } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'
import { toast } from 'sonner'

const roles = [
  { id: 'r1', name: 'DATA_STEWARD',    permissions: ['datasets.read', 'datasets.write', 'rules.write', 'findings.view', 'findings.view_unmasked', 'schema.approve'], users: 3 },
  { id: 'r2', name: 'DATA_ENGINEER',   permissions: ['datasets.read', 'quarantine.reprocess', 'lineage.view', 'schema.push'], users: 5 },
  { id: 'r3', name: 'SYSTEM_ADMIN',    permissions: ['admin.*', 'findings.view_unmasked', 'rbac.manage', 'audit.export'], users: 2 },
  { id: 'r4', name: 'PII_VIEWER',      permissions: ['findings.view_unmasked'], users: 1 },
]

const allPerms = ['datasets.read','datasets.write','rules.write','findings.view','findings.view_unmasked','schema.approve','schema.push','quarantine.reprocess','lineage.view','admin.*','rbac.manage','audit.export']

const users = [
  { id: 'u1', name: 'Linh Nguyen',  email: 'steward@datasense.io',  role: 'DATA_STEWARD', team: 'team_ecom' },
  { id: 'u2', name: 'Minh Tran',    email: 'engineer@datasense.io', role: 'DATA_ENGINEER', team: 'team_platform' },
  { id: 'u3', name: 'Hung Le',      email: 'admin@datasense.io',    role: 'SYSTEM_ADMIN',  team: 'infra' },
]

export function RbacPage() {
  const [activeRole, setActiveRole] = useState(roles[0])

  return (
    <div className="page-container space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roles panel */}
        <Card>
          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <Button size="xs" variant="outline" icon={<Plus className="w-3 h-3" />} onClick={() => toast.info('Role creation coming soon')}>New</Button>
          </CardHeader>
          <div className="space-y-1">
            {roles.map(r => (
              <button
                key={r.id}
                onClick={() => setActiveRole(r)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all',
                  activeRole.id === r.id ? 'bg-brand-500/15 border border-brand-500/25' : 'hover:bg-white/4'
                )}
              >
                <div>
                  <p className="text-xs font-medium text-white">{r.name}</p>
                  <p className="text-2xs text-slate-500">{r.permissions.length} permissions · {r.users} users</p>
                </div>
                {r.name.includes('ADMIN') && <Shield className="w-3.5 h-3.5 text-brand-400" />}
              </button>
            ))}
          </div>
        </Card>

        {/* Permissions matrix */}
        <Card>
          <CardHeader><CardTitle>{activeRole.name}</CardTitle></CardHeader>
          <div className="space-y-1">
            {allPerms.map(perm => {
              const has = activeRole.permissions.includes(perm) || activeRole.permissions.includes('admin.*')
              return (
                <div key={perm} className={cn('flex items-center justify-between px-2 py-1.5 rounded-lg', has ? 'bg-health-good/6' : '')}>
                  <span className={cn('text-xs font-mono', has ? 'text-white' : 'text-slate-600')}>{perm}</span>
                  {has ? <Check className="w-3.5 h-3.5 text-health-good" /> : <X className="w-3.5 h-3.5 text-slate-700" />}
                </div>
              )
            })}
          </div>
        </Card>

        {/* Users */}
        <Card>
          <CardHeader><CardTitle>User Assignments</CardTitle></CardHeader>
          <div className="space-y-2">
            {users.map(u => (
              <div key={u.id} className="flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-white/4 transition-colors">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {u.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white">{u.name}</p>
                  <p className="text-2xs text-slate-500 truncate">{u.email}</p>
                </div>
                <Badge className="text-2xs bg-brand-500/10 text-brand-400 border-brand-500/20">{u.role.replace('_', ' ')}</Badge>
              </div>
            ))}
          </div>
          <Button size="xs" variant="ghost" className="w-full mt-3" onClick={() => toast.success('JWT revocation list updated. New permissions active in ≤5 min.')}>
            Invalidate Sessions
          </Button>
        </Card>
      </div>
    </div>
  )
}
