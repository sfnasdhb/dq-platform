import { useState } from 'react'
import { DollarSign, TrendingUp, AlertTriangle, Zap } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as ReTooltip, Cell } from 'recharts'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { mockCostEvents, mockDatasets } from '../../lib/mockData'
import { cn, formatCurrency, formatBytes, formatRelativeTime } from '../../lib/utils'
import { toast } from 'sonner'

const dailyCost = Array.from({ length: 14 }, (_, i) => ({
  day: `D-${14 - i}`,
  cost: parseFloat((Math.random() * 15 + 5).toFixed(2)),
  anomaly: i === 6,
}))

export function CostPage() {
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [budget, setBudget] = useState('')
  const totalToday = mockCostEvents.reduce((s, e) => s + e.estimated_cost_usd, 0)
  const anomalies = mockCostEvents.filter(e => e.expensive_run).length

  return (
    <div className="page-container space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: <DollarSign className="w-4 h-4" />, label: 'Today\'s Cost', value: formatCurrency(totalToday), color: 'bg-brand-500/10 text-brand-400' },
          { icon: <TrendingUp className="w-4 h-4" />, label: 'This Month', value: formatCurrency(totalToday * 22), color: 'bg-emerald-500/10 text-emerald-400' },
          { icon: <AlertTriangle className="w-4 h-4" />, label: 'Anomalies', value: String(anomalies), color: 'bg-amber-500/10 text-amber-400' },
          { icon: <Zap className="w-4 h-4" />, label: 'Avg / Run', value: formatCurrency(totalToday / mockCostEvents.length), color: 'bg-purple-500/10 text-purple-400' },
        ].map((s) => (
          <Card key={s.label}>
            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mb-3', s.color)}>{s.icon}</div>
            <p className="text-2xl font-bold font-mono text-white">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Daily Cost Trend (14d)</CardTitle>
            <Button size="xs" variant="outline" onClick={() => setBudgetOpen(true)} icon={<AlertTriangle className="w-3 h-3" />}>
              Set Budget Alert
            </Button>
          </CardHeader>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyCost} margin={{ left: -20 }}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
              <ReTooltip
                contentStyle={{ background: 'rgb(20,23,32)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '12px' }}
                formatter={(v) => [formatCurrency(Number(v)), 'Cost']}
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              />
              {dailyCost.map((entry, i) => (
                <Cell key={i} fill={entry.anomaly ? '#f59e0b' : '#6366f1'} />
              ))}
              <Bar dataKey="cost" radius={[4,4,0,0]}>
                {dailyCost.map((entry, i) => (
                  <Cell key={i} fill={entry.anomaly ? '#f59e0b' : '#6366f1'} opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Top expensive runs */}
        <Card>
          <CardHeader><CardTitle>Top Expensive Runs</CardTitle></CardHeader>
          <div className="space-y-3">
            {mockCostEvents.sort((a, b) => b.estimated_cost_usd - a.estimated_cost_usd).map((e) => {
              const ds = mockDatasets.find(d => d.id === e.dataset_id)
              return (
                <div key={e.run_id} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-white truncate">{ds?.source_name}</p>
                    <p className="text-2xs text-slate-500">{formatBytes(e.shuffle_bytes)} shuffle · {e.cpu_seconds}s CPU</p>
                  </div>
                  <div className="text-right">
                    <p className={cn('text-sm font-bold font-mono', e.expensive_run ? 'text-amber-400' : 'text-white')}>
                      {formatCurrency(e.estimated_cost_usd)}
                    </p>
                    {e.expensive_run && <Badge className="text-2xs bg-amber-500/10 text-amber-400 border-amber-500/20">anomaly</Badge>}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Runs table */}
      <Card padding="none">
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>All Pipeline Cost Events</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="border-b border-white/6">
              <tr>
                {['Dataset','Run ID','CPU (s)','Shuffle','Storage Ops','Est. Cost','Time','Anomaly'].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-slate-500 uppercase tracking-wide font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {mockCostEvents.map((e) => (
                <tr key={e.run_id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{mockDatasets.find(d => d.id === e.dataset_id)?.source_name}</td>
                  <td className="px-4 py-3 font-mono text-slate-400">{e.run_id}</td>
                  <td className="px-4 py-3 font-mono text-slate-300">{e.cpu_seconds.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-slate-300">{formatBytes(e.shuffle_bytes)}</td>
                  <td className="px-4 py-3 font-mono text-slate-300">{e.storage_ops.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono font-bold text-white">{formatCurrency(e.estimated_cost_usd)}</td>
                  <td className="px-4 py-3 text-slate-500">{formatRelativeTime(e.captured_at)}</td>
                  <td className="px-4 py-3">{e.expensive_run && <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">P95+</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Budget modal */}
      <Modal open={budgetOpen} onClose={() => setBudgetOpen(false)} title="Set Budget Alert" size="sm">
        <div className="p-6 space-y-4">
          <Input label="Monthly Cap (USD)" placeholder="500" value={budget} onChange={e => setBudget(e.target.value)} icon={<DollarSign className="w-3.5 h-3.5" />} />
          <p className="text-xs text-slate-500">Alert at 80% of cap. Auto-pause replay jobs at 100%.</p>
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setBudgetOpen(false)}>Cancel</Button>
            <Button className="flex-1" onClick={() => { setBudgetOpen(false); toast.success(`Budget alert set: $${budget}/month`) }}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
