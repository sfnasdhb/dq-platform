import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Database, Filter, RefreshCw } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { HealthScoreBadge, HealthBar } from '../../components/shared/HealthScoreBadge'
import { EmptyState } from '../../components/shared/EmptyState'
import { useDatasets } from '../../hooks/useApi'
import { cn, formatNumber, formatRelativeTime, statusColor } from '../../lib/utils'
import type { Dataset, SourceType, SlaTier, PayloadFormat } from '../../types'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Textarea } from '../../components/ui/Input'

// ── Onboard Wizard ────────────────────────────────────────────────────────────
const schema = z.object({
  source_name:    z.string().min(2, 'Min 2 characters').regex(/^[a-z0-9_]+$/, 'Lowercase, digits, underscore only'),
  source_type:    z.enum(['KAFKA', 'API', 'RDBMS', 'FILE']),
  payload_format: z.enum(['JSON', 'AVRO', 'PARQUET', 'CSV']),
  sla_tier:       z.enum(['Bronze', 'Silver', 'Gold']),
  owner:          z.string().min(2),
  description:    z.string().optional(),
})
type FormValues = z.infer<typeof schema>

const STEPS = ['Basic Info', 'Source Config', 'SLA & Owner', 'Review']

function OnboardModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const [profiling, setProfiling] = useState(false)
  const [done, setDone] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { source_type: 'KAFKA', payload_format: 'JSON', sla_tier: 'Bronze' },
  })
  const values = watch()

  const handleClose = () => {
    reset(); setStep(0); setProfiling(false); setDone(false); onClose()
  }

  const onSubmit = async () => {
    if (step < STEPS.length - 1) { setStep((s) => s + 1); return }
    setProfiling(true)
    await new Promise((r) => setTimeout(r, 2000))
    setDone(true)
    toast.success(`Dataset "${values.source_name}" registered & profiled successfully!`)
    setTimeout(handleClose, 1200)
  }

  return (
    <Modal open={open} onClose={handleClose} title="Register New Dataset" description="Profile a new data source without writing ingestion code" size="lg">
      {/* Step indicator */}
      <div className="px-6 py-4 border-b border-white/6">
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                i < step ? 'bg-brand-500 text-white' :
                i === step ? 'bg-brand-500/20 text-brand-400 ring-2 ring-brand-500/40' :
                'bg-white/5 text-slate-600'
              )}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={cn('text-xs hidden sm:block', i === step ? 'text-white' : 'text-slate-600')}>{s}</span>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-white/8 hidden sm:block" />}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="p-6 space-y-4 min-h-[240px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {step === 0 && (
                <>
                  <Input label="Dataset Name *" placeholder="ecommerce_orders" error={errors.source_name?.message} {...register('source_name')} />
                  <Textarea label="Description" placeholder="Describe what this dataset contains…" {...register('description')} />
                </>
              )}
              {step === 1 && (
                <>
                  <Select label="Source Type *" options={[
                    { value: 'KAFKA', label: 'Kafka Topic' },
                    { value: 'API',   label: 'REST API' },
                    { value: 'RDBMS', label: 'RDBMS (PostgreSQL / MySQL)' },
                    { value: 'FILE',  label: 'File (S3 / HDFS)' },
                  ]} value={values.source_type} onValueChange={(v) => register('source_type').onChange({ target: { value: v } })} />
                  <Select label="Payload Format *" options={[
                    { value: 'JSON',    label: 'JSON' },
                    { value: 'AVRO',    label: 'AVRO' },
                    { value: 'PARQUET', label: 'Parquet' },
                    { value: 'CSV',     label: 'CSV' },
                  ]} value={values.payload_format} onValueChange={(v) => register('payload_format').onChange({ target: { value: v } })} />
                </>
              )}
              {step === 2 && (
                <>
                  <Input label="Owner Team *" placeholder="team_ecom" error={errors.owner?.message} {...register('owner')} />
                  <Select label="SLA Tier *" options={[
                    { value: 'Bronze', label: '🥉 Bronze — best effort' },
                    { value: 'Silver', label: '🥈 Silver — 4h SLA' },
                    { value: 'Gold',   label: '🥇 Gold — 1h SLA, on-call' },
                  ]} value={values.sla_tier} onValueChange={(v) => register('sla_tier').onChange({ target: { value: v } })} />
                </>
              )}
              {step === 3 && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-400">Review configuration before registering:</p>
                  {[
                    { k: 'Dataset Name', v: values.source_name },
                    { k: 'Source Type',  v: values.source_type },
                    { k: 'Format',       v: values.payload_format },
                    { k: 'SLA Tier',     v: values.sla_tier },
                    { k: 'Owner',        v: values.owner },
                  ].map(({ k, v }) => (
                    <div key={k} className="flex justify-between py-1.5 border-b border-white/4">
                      <span className="text-xs text-slate-500">{k}</span>
                      <span className="text-xs font-mono text-white">{v}</span>
                    </div>
                  ))}
                  {profiling && !done && (
                    <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-brand-500/10 border border-brand-500/20">
                      <div className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-brand-300">Profiling 1000 sample records…</span>
                    </div>
                  )}
                  {done && (
                    <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-health-good/10 border border-health-good/20">
                      <span className="text-health-good">✓</span>
                      <span className="text-xs text-health-good">Schema inferred · v1 registered</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-between px-6 pb-6">
          <Button type="button" variant="ghost" onClick={() => step > 0 ? setStep((s) => s - 1) : handleClose()}>
            {step === 0 ? 'Cancel' : '← Back'}
          </Button>
          <Button type="submit" loading={profiling && !done}>
            {step < STEPS.length - 1 ? 'Next →' : 'Register & Profile Sample'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ── Dataset Card ──────────────────────────────────────────────────────────────
function DatasetCard({ ds }: { ds: Dataset }) {
  const tierColors: Record<SlaTier, string> = {
    Bronze: 'text-amber-700 bg-amber-900/20 border-amber-800/30',
    Silver: 'text-slate-300 bg-slate-700/20 border-slate-600/30',
    Gold:   'text-yellow-400 bg-yellow-900/20 border-yellow-700/30',
  }

  return (
    <Card hover>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
          <Database className="w-4 h-4 text-brand-400" />
        </div>
        <div className="flex gap-1.5">
          <Badge className={tierColors[ds.sla_tier]}>{ds.sla_tier}</Badge>
          <Badge className={statusColor(ds.status)} dot dotClass={
            ds.status === 'FAILED'  ? 'bg-health-critical' :
            ds.status === 'RUNNING' ? 'bg-brand-400 animate-pulse' :
            'bg-health-good'
          }>{ds.status}</Badge>
        </div>
      </div>

      <h3 className="text-sm font-semibold text-white font-mono mb-1">{ds.source_name}</h3>
      <p className="text-xs text-slate-500 mb-3 line-clamp-2">{ds.description}</p>

      <HealthBar score={ds.health_score} className="mb-2" />

      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-bold font-mono" style={{ color: ds.health_score >= 90 ? '#10b981' : ds.health_score >= 70 ? '#f59e0b' : '#f43f5e' }}>
            {ds.health_score.toFixed(1)}
          </p>
          <p className="text-2xs text-slate-600">Health Score</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-mono text-white">{formatNumber(ds.record_count)}</p>
          <p className="text-2xs text-slate-600">records</p>
        </div>
        <div className="text-right">
          <p className={cn('text-sm font-mono', ds.error_count > 0 ? 'text-health-critical' : 'text-slate-500')}>
            {formatNumber(ds.error_count)}
          </p>
          <p className="text-2xs text-slate-600">errors</p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
        <span className="text-2xs text-slate-600">{ds.source_type} · {ds.payload_format}</span>
        <span className="text-2xs text-slate-600">{formatRelativeTime(ds.last_run_at)}</span>
      </div>
    </Card>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export function DatasetsPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'ALL' | SourceType>('ALL')
  const [showOnboard, setShowOnboard] = useState(false)

  const datasets = useDatasets()
  const filtered = datasets.filter((d) => {
    const matchSearch = d.source_name.includes(search.toLowerCase()) || d.owner.includes(search.toLowerCase())
    const matchFilter = filter === 'ALL' || d.source_type === filter
    return matchSearch && matchFilter
  })

  return (
    <div className="page-container space-y-6">
      {/* Actions bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search by name or owner…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search className="w-3.5 h-3.5" />}
          className="sm:w-72"
        />
        <div className="flex gap-2 flex-1">
          {(['ALL','KAFKA','API','RDBMS','FILE'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                filter === t ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <Button icon={<Plus className="w-3.5 h-3.5" />} size="sm" onClick={() => setShowOnboard(true)}>
          New Dataset
        </Button>
      </div>

      {/* Count */}
      <p className="text-xs text-slate-500">{filtered.length} dataset{filtered.length !== 1 ? 's' : ''}</p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Database className="w-7 h-7" />}
          title="No datasets found"
          description="Register your first data source to start monitoring quality."
          action={{ label: 'Register Dataset', onClick: () => setShowOnboard(true), icon: <Plus className="w-3.5 h-3.5" /> }}
        />
      ) : (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {filtered.map((ds) => (
            <motion.div key={ds.id} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.25 } } }}>
              <DatasetCard ds={ds} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <OnboardModal open={showOnboard} onClose={() => setShowOnboard(false)} />
    </div>
  )
}
