import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Plus, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { EmptyState } from '../../components/shared/EmptyState'
import { mockContracts } from '../../lib/mockData'
import { statusColor } from '../../lib/utils'
import type { DataContract, ContractStatus } from '../../types'
import { toast } from 'sonner'

const statusIcons: Record<ContractStatus, React.ReactNode> = {
  ACTIVE:   <CheckCircle2 className="w-4 h-4 text-health-good" />,
  PROPOSED: <Clock className="w-4 h-4 text-amber-400" />,
  EXPIRED:  <AlertTriangle className="w-4 h-4 text-slate-500" />,
  AMENDED:  <AlertTriangle className="w-4 h-4 text-brand-400" />,
}

function ContractCard({ contract, onApprove }: { contract: DataContract; onApprove: (id: string) => void }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          {statusIcons[contract.status]}
          <div>
            <p className="text-sm font-semibold text-white">{contract.dataset_name}</p>
            <p className="text-xs text-slate-500">{contract.producer_team} → {contract.consumer_team}</p>
          </div>
        </div>
        <Badge className={statusColor(contract.status)}>{contract.status}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Freshness', value: `${contract.sla_freshness_minutes}m` },
          { label: 'Max Null', value: `${(contract.max_null_ratio * 100).toFixed(1)}%` },
          { label: 'Notice', value: `${contract.breaking_change_notice_days}d` },
        ].map((m) => (
          <div key={m.label} className="glass-card p-2.5 text-center">
            <p className="text-sm font-bold font-mono text-white">{m.value}</p>
            <p className="text-2xs text-slate-500 mt-0.5">{m.label}</p>
          </div>
        ))}
      </div>

      {contract.violations_24h > 0 && (
        <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-rose-500/8 border border-rose-500/20">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          <span className="text-xs text-rose-300">{contract.violations_24h} violations in last 24h</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <span className="text-2xs text-slate-600">Schema v{contract.schema_version_pinned} · effective {new Date(contract.effective_from).toLocaleDateString()}</span>
        {contract.status === 'PROPOSED' && (
          <Button size="xs" onClick={() => onApprove(contract.id)} icon={<CheckCircle2 className="w-3 h-3" />}>
            Approve
          </Button>
        )}
      </div>
    </Card>
  )
}

export function ContractsPage() {
  const [contracts, setContracts] = useState(mockContracts)
  const [showNew, setShowNew] = useState(false)

  const approve = (id: string) => {
    setContracts(prev => prev.map(c => c.id === id ? { ...c, status: 'ACTIVE' as const } : c))
    toast.success('Contract activated! Assertion rules auto-created.')
  }

  return (
    <div className="page-container space-y-5">
      <div className="flex justify-end">
        <Button icon={<Plus className="w-3.5 h-3.5" />} size="sm" onClick={() => setShowNew(true)}>
          New Contract
        </Button>
      </div>

      {contracts.length === 0 ? (
        <EmptyState icon={<FileText className="w-7 h-7" />} title="No contracts yet" description="Propose the first data contract between producer and consumer teams." action={{ label: 'New Contract', onClick: () => setShowNew(true) }} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {contracts.map(c => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <ContractCard contract={c} onApprove={approve} />
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Propose Data Contract" size="md">
        <div className="p-6 space-y-4">
          <Input label="Consumer Team" placeholder="team_finance" />
          <Input label="SLA Freshness (minutes)" placeholder="60" type="number" />
          <Input label="Max Null Ratio" placeholder="0.02" type="number" step="0.001" />
          <Input label="Breaking Change Notice (days)" placeholder="14" type="number" />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" className="flex-1" onClick={() => setShowNew(false)}>Cancel</Button>
            <Button className="flex-1" onClick={() => { setShowNew(false); toast.success('Contract proposed! Consumer team notified.') }}>
              Propose Contract
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
