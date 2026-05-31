import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Search, Lightbulb, CheckCircle, Clock, TrendingUp, X } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, Tooltip as ReTooltip, XAxis, YAxis } from 'recharts'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Table } from '../../components/ui/Table'
import { generateSparkline } from '../../lib/mockData'
import { useFindings, useDatasets } from '../../hooks/useApi'
import { cn, formatNumber, formatRelativeTime, severityColor, statusColor } from '../../lib/utils'
import type { Finding, Severity } from '../../types'
import { toast } from 'sonner'
import * as Tabs from '@radix-ui/react-tabs'

// ── Trend chart for a finding ──────────────────────────────────────────────────
function TrendChart({ baseline }: { baseline: number }) {
  const data = generateSparkline(baseline, 30).map((d, i) => ({ day: `D-${30 - i}`, rate: d.value * 0.02 }))
  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={data} margin={{ top: 4, bottom: 4, left: -20, right: 8 }}>
        <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#64748b' }} tickLine={false} axisLine={false} interval={4} />
        <YAxis tick={{ fontSize: 9, fill: '#64748b' }} tickLine={false} axisLine={false} />
        <ReTooltip contentStyle={{ background: 'rgb(20,23,32)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '11px' }} />
        <Line type="monotone" dataKey="rate" stroke="#f43f5e" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Finding Detail Modal ───────────────────────────────────────────────────────
function FindingDetailModal({ finding, onClose, onAck }: { finding: Finding; onClose: () => void; onAck: (id: string) => void }) {
  const datasets = useDatasets()
  const dataset = datasets.find(d => d.id === finding.dataset_id)
  const sampleRecords = Array.from({ length: 5 }, (_, i) => ({
    id: `rec_${i+1}`, value: finding.rule_type === 'RANGE' ? -(Math.random() * 500).toFixed(2) : null, ts: new Date(Date.now() - i * 60000).toISOString()
  }))

  return (
    <Modal open={true} onClose={onClose} size="xl" title={`Finding: ${finding.column}`} description={`${dataset?.source_name} · Run ${finding.run_id}`}>
      <Tabs.Root defaultValue="overview" className="px-6 pb-6">
        <Tabs.List className="flex gap-1 mb-5 border-b border-white/6 pb-0">
          {['overview','records','trend','remediation'].map((t) => (
            <Tabs.Trigger
              key={t}
              value={t}
              className={cn(
                'px-3 py-2 text-xs font-medium capitalize rounded-t-lg border-b-2 transition-all',
                'data-[state=active]:border-brand-500 data-[state=active]:text-white',
                'data-[state=inactive]:border-transparent data-[state=inactive]:text-slate-500 data-[state=inactive]:hover:text-slate-300'
              )}
            >
              {t}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview" className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Error Rate',  value: `${finding.error_rate.toFixed(3)}%`, cls: 'text-health-critical' },
              { label: 'Error Count', value: formatNumber(finding.error_count),   cls: 'text-amber-400' },
              { label: 'Total Rows',  value: formatNumber(finding.total_count),   cls: 'text-slate-300' },
            ].map((m) => (
              <div key={m.label} className="glass-card p-3 text-center">
                <p className={cn('text-xl font-bold font-mono', m.cls)}>{m.value}</p>
                <p className="text-xs text-slate-500 mt-1">{m.label}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="glass-card p-3 space-y-2">
              {[
                { k: 'Rule Type', v: finding.rule_type },
                { k: 'Column',    v: finding.column },
                { k: 'Severity',  v: finding.severity },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between">
                  <span className="text-xs text-slate-500">{k}</span>
                  <span className="text-xs font-mono text-white">{v}</span>
                </div>
              ))}
            </div>
            <div className="glass-card p-3 space-y-2">
              {[
                { k: 'Status',     v: finding.status },
                { k: 'Detected',   v: formatRelativeTime(finding.detected_at) },
                { k: 'Dataset',    v: dataset?.source_name ?? '-' },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between">
                  <span className="text-xs text-slate-500">{k}</span>
                  <span className="text-xs font-mono text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </Tabs.Content>

        <Tabs.Content value="records">
          <p className="text-xs text-slate-500 mb-3">10 sample records violating this rule</p>
          <div className="rounded-xl border border-white/6 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/6 text-slate-500">
                  <th className="px-3 py-2 text-left">Record ID</th>
                  <th className="px-3 py-2 text-left">{finding.column}</th>
                  <th className="px-3 py-2 text-left">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/4">
                {sampleRecords.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono text-slate-400">****-{r.id.slice(-4)}</td>
                    <td className="px-3 py-2 font-mono text-health-critical">{String(r.value)}</td>
                    <td className="px-3 py-2 text-slate-500">{formatRelativeTime(r.ts)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tabs.Content>

        <Tabs.Content value="trend">
          <p className="text-xs text-slate-500 mb-3">Error rate trend over 30 days</p>
          <TrendChart baseline={finding.error_rate * 50} />
        </Tabs.Content>

        <Tabs.Content value="remediation">
          {finding.remediation_hint ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-500/8 border border-brand-500/20">
                <Lightbulb className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white mb-1">Remediation Advisor</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{finding.remediation_hint}</p>
                </div>
              </div>
              <div className="text-xs text-slate-500 p-3 rounded-lg bg-white/3 border border-white/6">
                <p className="font-medium text-slate-400 mb-1">Suggested Actions</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Review rule configuration for edge cases</li>
                  <li>Check data source for known anomalies</li>
                  <li>Consider adding a sub-rule for the exception pattern</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-sm">No remediation hint available for this finding type.</div>
          )}
        </Tabs.Content>

        {finding.status === 'OPEN' && (
          <div className="mt-5 flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              icon={<CheckCircle className="w-3.5 h-3.5" />}
              onClick={() => { onAck(finding.id); onClose(); toast.success('Finding acknowledged') }}
            >
              Mark as Acknowledged
            </Button>
          </div>
        )}
      </Tabs.Root>
    </Modal>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export function FindingsPage() {
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState<Severity | 'ALL'>('ALL')
  const [selected, setSelected] = useState<Finding | null>(null)
  const [ackIds, setAckIds] = useState<Set<string>>(new Set())

  const datasets = useDatasets()
  const apiFindings = useFindings()
  // live findings + local acknowledge overrides
  const findings = apiFindings.map((f) =>
    ackIds.has(f.id) ? { ...f, status: 'ACKNOWLEDGED' as const } : f
  )

  const filtered = findings.filter((f) => {
    const ds = datasets.find(d => d.id === f.dataset_id)
    const matchSearch = f.column.includes(search) || ds?.source_name.includes(search) || false
    const matchSev = severityFilter === 'ALL' || f.severity === severityFilter
    return matchSearch && matchSev
  })

  const handleAck = (id: string) => {
    setAckIds((prev) => new Set(prev).add(id))
  }

  return (
    <div className="page-container space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {([
          { label: 'Critical', count: findings.filter(f => f.severity === 'CRITICAL' && f.status === 'OPEN').length, cls: 'text-health-critical', bg: 'bg-rose-500/10 border-rose-500/20' },
          { label: 'Warning',  count: findings.filter(f => f.severity === 'WARNING'  && f.status === 'OPEN').length, cls: 'text-health-warning', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'Info',     count: findings.filter(f => f.severity === 'INFO'     && f.status === 'OPEN').length, cls: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
        ] as const).map((s) => (
          <Card key={s.label} className={cn('border', s.bg)}>
            <p className={cn('text-2xl font-bold font-mono', s.cls)}>{s.count}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label} Open</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            placeholder="Search column or dataset…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(['ALL','CRITICAL','WARNING','INFO'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSeverityFilter(s)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                severityFilter === s
                  ? s === 'CRITICAL' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                  : s === 'WARNING'  ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                  : s === 'INFO'     ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                  : 'bg-brand-500/15 text-brand-400 border-brand-500/30'
                  : 'text-slate-500 border-transparent hover:text-slate-300'
              )}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card padding="none">
        <Table
          columns={[
            { key: 'severity', header: 'Severity', render: (_, f: Finding) => <Badge className={severityColor(f.severity)} dot dotClass={f.severity === 'CRITICAL' ? 'bg-health-critical' : f.severity === 'WARNING' ? 'bg-health-warning' : 'bg-cyan-400'}>{f.severity}</Badge> },
            { key: 'column',   header: 'Column',   render: (v) => <span className="font-mono text-white">{String(v)}</span> },
            { key: 'rule_type',header: 'Rule',     render: (v) => <span className="text-slate-400">{String(v)}</span> },
            { key: 'dataset_id',header:'Dataset',  render: (_, f: Finding) => <span className="text-slate-400">{datasets.find(d => d.id === f.dataset_id)?.source_name}</span> },
            { key: 'error_rate',header:'Error Rate',render:(v) => <span className="font-mono text-health-critical">{Number(v).toFixed(3)}%</span> },
            { key: 'error_count',header:'Errors',  render:(v) => <span className="font-mono text-amber-400">{formatNumber(Number(v))}</span> },
            { key: 'status',   header: 'Status',   render: (v) => <Badge className={statusColor(String(v))}>{String(v)}</Badge> },
            { key: 'detected_at',header:'Detected',render:(v) => <span className="text-slate-500">{formatRelativeTime(String(v))}</span> },
          ]}
          data={filtered}
          keyExtractor={(f) => f.id}
          onRowClick={(f) => setSelected(f)}
        />
      </Card>

      {selected && (
        <FindingDetailModal finding={selected} onClose={() => setSelected(null)} onAck={handleAck} />
      )}
    </div>
  )
}
