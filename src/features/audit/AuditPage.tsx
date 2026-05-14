import { useState } from 'react'
import { Shield, Download, Search, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { cn, formatRelativeTime } from '../../lib/utils'
import type { AuditLog } from '../../types'
import { toast } from 'sonner'

const mockAuditLogs: AuditLog[] = [
  { event_id: 'ev1', actor_id: 'u1', actor_name: 'Linh Nguyen', action: 'FINDING_ACKNOWLEDGED', resource_type: 'FINDING', resource_id: 'f1', ip_address: '10.0.1.42', ts: new Date(Date.now() - 5*60000).toISOString(), chain_valid: true },
  { event_id: 'ev2', actor_id: 'u3', actor_name: 'Hung Le', action: 'RBAC_CHANGED', resource_type: 'RBAC_ROLE', resource_id: 'role_pii_viewer', ip_address: '10.0.1.10', ts: new Date(Date.now() - 22*60000).toISOString(), chain_valid: true },
  { event_id: 'ev3', actor_id: 'u1', actor_name: 'Linh Nguyen', action: 'SCHEMA_APPROVED', resource_type: 'SCHEMA_PROPOSAL', resource_id: 'sp1', ip_address: '10.0.1.42', ts: new Date(Date.now() - 2*60*60000).toISOString(), chain_valid: true },
  { event_id: 'ev4', actor_id: 'u2', actor_name: 'Minh Tran', action: 'DATASET_ONBOARDED', resource_type: 'DATASET', resource_id: 'd5', ip_address: '10.0.1.58', ts: new Date(Date.now() - 8*60*60000).toISOString(), chain_valid: true },
  { event_id: 'ev5', actor_id: 'u3', actor_name: 'Hung Le', action: 'DR_FAILOVER_TEST', resource_type: 'DR_DRILL', resource_id: 'drill_q1_2026', ip_address: '10.0.1.10', ts: new Date(Date.now() - 24*60*60000).toISOString(), chain_valid: true },
  { event_id: 'ev6', actor_id: 'u1', actor_name: 'Linh Nguyen', action: 'PII_VIEWED', resource_type: 'FINDING', resource_id: 'f3', ip_address: '10.0.1.42', ts: new Date(Date.now() - 3*24*60*60000).toISOString(), chain_valid: true },
]

const ACTION_COLORS: Record<string, string> = {
  FINDING_ACKNOWLEDGED: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
  RBAC_CHANGED:         'bg-amber-500/10 text-amber-400 border-amber-500/20',
  SCHEMA_APPROVED:      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  DATASET_ONBOARDED:    'bg-purple-500/10 text-purple-400 border-purple-500/20',
  DR_FAILOVER_TEST:     'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  PII_VIEWED:           'bg-rose-500/10 text-rose-400 border-rose-500/20',
}

export function AuditPage() {
  const [search, setSearch] = useState('')
  const [resourceType, setResourceType] = useState('ALL')
  const [generating, setGenerating] = useState(false)

  const filtered = mockAuditLogs.filter(l =>
    (search === '' || l.actor_name.toLowerCase().includes(search.toLowerCase()) || l.action.includes(search.toUpperCase())) &&
    (resourceType === 'ALL' || l.resource_type === resourceType)
  )

  const generateReport = async () => {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 2000))
    setGenerating(false)
    toast.success('Audit report generated! Pre-signed URL expires in 24h.')
  }

  const chainValid = mockAuditLogs.every(l => l.chain_valid)

  return (
    <div className="page-container space-y-5">
      {/* Chain integrity banner */}
      <div className={cn(
        'flex items-center gap-3 p-3.5 rounded-xl border',
        chainValid ? 'bg-health-good/8 border-health-good/20' : 'bg-health-critical/8 border-health-critical/20'
      )}>
        {chainValid ? <CheckCircle2 className="w-4 h-4 text-health-good" /> : <AlertTriangle className="w-4 h-4 text-health-critical" />}
        <div>
          <p className="text-sm font-medium text-white">Hash Chain {chainValid ? 'Intact' : 'BROKEN — Tampering Detected!'}</p>
          <p className="text-xs text-slate-400">{chainValid ? 'All audit records verified tamper-proof via SHA-256 chain' : 'Contact Security team immediately'}</p>
        </div>
        {chainValid && <Shield className="w-4 h-4 text-health-good ml-auto" />}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search actor or action…" value={search} onChange={e => setSearch(e.target.value)} icon={<Search className="w-3.5 h-3.5" />} className="sm:w-64" />
        <Select
          options={[
            { value: 'ALL', label: 'All Resource Types' },
            { value: 'FINDING', label: 'Findings' },
            { value: 'SCHEMA_PROPOSAL', label: 'Schema Proposals' },
            { value: 'RBAC_ROLE', label: 'RBAC' },
            { value: 'DATASET', label: 'Datasets' },
            { value: 'DR_DRILL', label: 'DR Drills' },
          ]}
          value={resourceType}
          onValueChange={setResourceType}
        />
        <Button variant="secondary" icon={<Download className="w-3.5 h-3.5" />} size="sm" loading={generating} onClick={generateReport} className="ml-auto">
          Export Report (PDF + CSV)
        </Button>
      </div>

      {/* Log table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="border-b border-white/6">
              <tr>
                {['Actor','Action','Resource','IP Address','Time','Chain'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-slate-500 uppercase tracking-wide font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {filtered.map(log => (
                <tr key={log.event_id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-white font-medium">{log.actor_name}</p>
                    <p className="text-slate-500 font-mono">{log.actor_id}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={ACTION_COLORS[log.action] ?? 'bg-slate-500/10 text-slate-400 border-slate-500/20'}>
                      {log.action.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-400">{log.resource_type}</p>
                    <p className="text-slate-600 font-mono">{log.resource_id}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500">{log.ip_address}</td>
                  <td className="px-4 py-3 text-slate-500">{formatRelativeTime(log.ts)}</td>
                  <td className="px-4 py-3">
                    {log.chain_valid
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-health-good" />
                      : <AlertTriangle className="w-3.5 h-3.5 text-health-critical" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
