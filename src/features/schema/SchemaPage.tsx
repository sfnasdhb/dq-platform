import { useState } from 'react'
import { motion } from 'framer-motion'
import { GitBranch, Check, X, AlertOctagon, Shield } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { mockProposals, mockDatasets } from '../../lib/mockData'
import { cn, formatRelativeTime, statusColor } from '../../lib/utils'
import type { SchemaProposal } from '../../types'
import { toast } from 'sonner'

function DiffRow({ field, state }: { field: { name: string; type: string; nullable: boolean }; state: 'added' | 'removed' | 'changed' | 'same' }) {
  const colors = {
    added:   'bg-health-good/8 border-l-2 border-health-good text-health-good',
    removed: 'bg-health-critical/8 border-l-2 border-health-critical text-health-critical line-through opacity-60',
    changed: 'bg-amber-500/8 border-l-2 border-amber-500 text-amber-400',
    same:    'text-slate-500',
  }
  const icons = { added: '+', removed: '−', changed: '~', same: ' ' }

  return (
    <div className={cn('flex items-center gap-3 px-3 py-1.5 rounded-r-lg font-mono text-xs', colors[state])}>
      <span className="w-3">{icons[state]}</span>
      <span className="flex-1">{field.name}</span>
      <span className="text-slate-600">{field.type}</span>
      <span className="text-slate-600">{field.nullable ? 'null' : 'not null'}</span>
    </div>
  )
}

function ProposalCard({ proposal, onApprove, onReject }: {
  proposal: SchemaProposal
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) {
  const [showDiff, setShowDiff] = useState(false)
  const dataset = mockDatasets.find(d => d.id === proposal.dataset_id)
  const isBreaking = proposal.compatibility === 'BREAKING'
  const approvalsNeeded = proposal.required_approvals - proposal.approvals.length

  // Compute diff
  const oldNames = new Set(proposal.old_schema.map(f => f.name))
  const newNames = new Set(proposal.new_schema.map(f => f.name))

  return (
    <Card>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center',
            isBreaking ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
          )}>
            {isBreaking ? <AlertOctagon className="w-4 h-4" /> : <GitBranch className="w-4 h-4" />}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{dataset?.source_name}</p>
            <p className="text-xs text-slate-500">{formatRelativeTime(proposal.detected_at)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className={isBreaking ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}>
            {proposal.compatibility}
          </Badge>
          <Badge className={statusColor(proposal.status)}>{proposal.status}</Badge>
        </div>
      </div>

      {isBreaking && (
        <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg bg-rose-500/8 border border-rose-500/20">
          <Shield className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
          <p className="text-xs text-rose-300">4-eyes approval required · {proposal.approvals.length}/{proposal.required_approvals} approvals</p>
        </div>
      )}

      {/* Diff preview */}
      <button
        onClick={() => setShowDiff((v) => !v)}
        className="w-full text-left text-xs text-brand-400 hover:text-brand-300 transition-colors mb-3"
      >
        {showDiff ? '▾ Hide diff' : '▸ Show schema diff'}
      </button>

      {showDiff && (
        <motion.div
          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
          className="bg-surface-900/60 rounded-xl p-3 mb-4 space-y-1 overflow-hidden border border-white/6"
        >
          {proposal.old_schema.map((f) => {
            if (!newNames.has(f.name)) return <DiffRow key={f.name} field={f} state="removed" />
            const newF = proposal.new_schema.find(nf => nf.name === f.name)!
            if (newF.type !== f.type) return <DiffRow key={f.name} field={newF} state="changed" />
            return <DiffRow key={f.name} field={f} state="same" />
          })}
          {proposal.new_schema.filter(f => !oldNames.has(f.name)).map((f) => (
            <DiffRow key={f.name} field={f} state="added" />
          ))}
        </motion.div>
      )}

      {proposal.status === 'PENDING' && (
        <div className="flex gap-2">
          <Button variant="danger" size="sm" icon={<X className="w-3.5 h-3.5" />} className="flex-1" onClick={() => onReject(proposal.id)}>
            Reject
          </Button>
          <Button size="sm" icon={<Check className="w-3.5 h-3.5" />} className="flex-1" onClick={() => onApprove(proposal.id)}>
            {isBreaking && approvalsNeeded > 1 ? `Approve (${proposal.approvals.length + 1}/${proposal.required_approvals})` : 'Approve'}
          </Button>
        </div>
      )}
    </Card>
  )
}

export function SchemaPage() {
  const [proposals, setProposals] = useState(mockProposals)

  const approve = (id: string) => {
    setProposals(prev => prev.map(p => {
      if (p.id !== id) return p
      const newApprovals = [...p.approvals, 'current_user']
      const approved = newApprovals.length >= p.required_approvals
      if (approved) toast.success('Schema evolution approved! Registry updated.')
      else toast.info(`Approval recorded. ${p.required_approvals - newApprovals.length} more needed.`)
      return { ...p, approvals: newApprovals, status: approved ? 'APPROVED' as const : p.status }
    }))
  }

  const reject = (id: string) => {
    setProposals(prev => prev.map(p => p.id === id ? { ...p, status: 'REJECTED' as const } : p))
    toast.success('Schema change rejected. Data routed to quarantine.')
  }

  const pending = proposals.filter(p => p.status === 'PENDING').length

  return (
    <div className="page-container space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          {pending > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-400 border border-amber-500/30 font-medium">
              {pending} pending
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {proposals.map((p) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <ProposalCard proposal={p} onApprove={approve} onReject={reject} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
