import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, RefreshCw, AlertTriangle } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/shared/EmptyState'
import { mockDatasets } from '../../lib/mockData'
import { cn, formatRelativeTime } from '../../lib/utils'
import { toast } from 'sonner'

const mockQuarantine = [
  { id: 'q1', dataset_id: 'd4', record_count: 1243, reason: 'RANGE violation: amount < 0', created_at: new Date(Date.now() - 3*60000).toISOString(), retry_count: 0 },
  { id: 'q2', dataset_id: 'd3', record_count: 234,  reason: 'UNIQUENESS violation: sku_id duplicate', created_at: new Date(Date.now() - 45*60000).toISOString(), retry_count: 2 },
  { id: 'q3', dataset_id: 'd2', record_count: 87,   reason: 'NULL_CHECK violation: session_id null', created_at: new Date(Date.now() - 12*60000).toISOString(), retry_count: 1 },
]

export function QuarantinePage() {
  const [records, setRecords] = useState(mockQuarantine)
  const [reprocessing, setReprocessing] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const toggle = (id: string) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })

  const reprocess = async (id: string) => {
    const rec = records.find(r => r.id === id)
    if (rec && rec.retry_count >= 5) { toast.error('Max retries reached. Record moved to Dead Letter Queue.'); return }
    setReprocessing(id)
    await new Promise(r => setTimeout(r, 2000))
    setRecords(prev => prev.map(r => r.id === id ? { ...r, retry_count: r.retry_count + 1 } : r))
    setReprocessing(null)
    toast.success(`Reprocessed ${records.find(r => r.id === id)?.record_count} records with current ruleset`)
  }

  return (
    <div className="page-container space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{records.reduce((s, r) => s + r.record_count, 0).toLocaleString()} total quarantined records</p>
        {selected.size > 0 && (
          <Button size="sm" variant="secondary" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={() => { selected.forEach(id => reprocess(id)); setSelected(new Set()) }}>
            Reprocess {selected.size} selected
          </Button>
        )}
      </div>

      {records.length === 0 ? (
        <EmptyState icon={<Trash2 className="w-7 h-7" />} title="Quarantine is empty" description="All records have been processed or moved to dead letter queue." />
      ) : (
        <div className="space-y-3">
          {records.map(rec => {
            const ds = mockDatasets.find(d => d.id === rec.dataset_id)
            const atMaxRetry = rec.retry_count >= 5
            return (
              <motion.div key={rec.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
                <Card className={cn(selected.has(rec.id) && 'border-brand-500/40')}>
                  <div className="flex items-center gap-4">
                    <input type="checkbox" checked={selected.has(rec.id)} onChange={() => toggle(rec.id)} className="w-4 h-4 accent-indigo-500" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-white font-mono">{ds?.source_name}</p>
                        {atMaxRetry && <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20">DLQ</Badge>}
                        <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">retry {rec.retry_count}/5</Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{rec.reason}</p>
                      <p className="text-2xs text-slate-600 mt-0.5">{formatRelativeTime(rec.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold font-mono text-white">{rec.record_count.toLocaleString()}</p>
                      <p className="text-2xs text-slate-500">records</p>
                    </div>
                    <Button
                      size="xs"
                      variant={atMaxRetry ? 'danger' : 'secondary'}
                      loading={reprocessing === rec.id}
                      icon={<RefreshCw className="w-3 h-3" />}
                      onClick={() => reprocess(rec.id)}
                    >
                      {atMaxRetry ? 'DLQ' : 'Reprocess'}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
