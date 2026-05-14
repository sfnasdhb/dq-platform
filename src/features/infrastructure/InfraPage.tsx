import { useState } from 'react'
import { Server, TrendingUp, AlertTriangle, Archive } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { cn } from '../../lib/utils'
import { toast } from 'sonner'

const retention = [
  { tier: 'Bronze', days: 90,  color: 'bg-amber-700', description: 'Raw ingested data, time-travel enabled' },
  { tier: 'Silver', days: 180, color: 'bg-slate-500',  description: 'Validated & quarantine-merged data' },
  { tier: 'Gold',   days: 365, color: 'bg-yellow-500', description: 'Aggregated dashboards & exports' },
  { tier: 'Kafka',  days: 14,  color: 'bg-brand-500',  description: 'Topic message retention' },
]

export function InfraPage() {
  const [scaleConfirm, setScaleConfirm] = useState(false)
  const [replicas, setReplicas] = useState('10')
  const [partitions, setPartitions] = useState('20')
  const [retentionVals, setRetentionVals] = useState(retention.map(r => r.days))
  const consumerLag = 142_000

  const scale = () => {
    setScaleConfirm(false)
    toast.success(`Spark workers scaled to ${replicas} · Kafka partitions set to ${partitions}`)
  }

  return (
    <div className="page-container space-y-6">
      {/* Consumer lag alert */}
      {consumerLag > 100_000 && (
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/20">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <div>
            <p className="text-sm font-medium text-white">Consumer lag {consumerLag.toLocaleString()} — above threshold 100,000</p>
            <p className="text-xs text-slate-400">Consider scaling Spark workers and Kafka partitions</p>
          </div>
          <Button size="xs" className="ml-auto" onClick={() => setScaleConfirm(true)}>Scale Now</Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scale controls */}
        <Card>
          <CardHeader><CardTitle>Horizontal Scaling</CardTitle></CardHeader>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Spark Workers</label>
              <div className="flex items-center gap-3">
                <input type="range" min={1} max={20} value={replicas} onChange={e => setReplicas(e.target.value)} className="flex-1 accent-indigo-500" />
                <span className="text-sm font-bold font-mono text-white w-8">{replicas}</span>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Kafka Partitions</label>
              <div className="flex items-center gap-3">
                <input type="range" min={4} max={64} step={4} value={partitions} onChange={e => setPartitions(e.target.value)} className="flex-1 accent-indigo-500" />
                <span className="text-sm font-bold font-mono text-white w-8">{partitions}</span>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/8 border border-amber-500/20 text-xs text-amber-300">
              ⚠ Increasing Kafka partitions CANNOT be undone. This will trigger consumer group rebalance.
            </div>
            <Button className="w-full" onClick={() => setScaleConfirm(true)} icon={<TrendingUp className="w-3.5 h-3.5" />}>
              Apply Scaling
            </Button>
          </div>
        </Card>

        {/* Retention */}
        <Card>
          <CardHeader>
            <CardTitle>Retention Policy</CardTitle>
            <Archive className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <div className="space-y-4">
            {retention.map((r, i) => (
              <div key={r.tier}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className={cn('w-2 h-2 rounded-full', r.color)} />
                    <span className="text-xs font-medium text-white">{r.tier}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={retentionVals[i]}
                      min={7}
                      onChange={e => {
                        const v = Number(e.target.value)
                        if (v < 7) { toast.error('Minimum 7 days — required for Delta time-travel'); return }
                        setRetentionVals(prev => prev.map((d, j) => j === i ? v : d))
                      }}
                      className="w-16 text-right bg-transparent border-b border-white/20 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
                    />
                    <span className="text-xs text-slate-500">days</span>
                  </div>
                </div>
                <p className="text-2xs text-slate-600">{r.description}</p>
              </div>
            ))}
            <Button variant="secondary" className="w-full" size="sm" onClick={() => toast.success('Retention policies saved. VACUUM scheduled tonight.')}>
              Save Retention
            </Button>
          </div>
        </Card>
      </div>

      {/* Scale confirm modal */}
      <Modal open={scaleConfirm} onClose={() => setScaleConfirm(false)} title="Confirm Scaling Action" size="sm">
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-300">You are about to:</p>
          <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
            <li>Scale Spark workers to <strong className="text-white">{replicas}</strong> replicas</li>
            <li>Set Kafka partitions to <strong className="text-white">{partitions}</strong> (IRREVERSIBLE)</li>
            <li>Trigger consumer group rebalance (cooperative-sticky)</li>
          </ul>
          <div className="p-2.5 rounded-lg bg-rose-500/8 border border-rose-500/20 text-xs text-rose-300">
            Partition changes cannot be rolled back. Confirm you have approved this with the platform team.
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setScaleConfirm(false)}>Cancel</Button>
            <Button className="flex-1" onClick={scale}>Confirm Scale</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
