import { useEffect, useState } from 'react'
import { motion, type Variants } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
  Activity, Database
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, Tooltip as ReTooltip,
  BarChart, Bar, XAxis, YAxis
} from 'recharts'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { HealthScoreBadge } from '../../components/shared/HealthScoreBadge'
import { Skeleton, SkeletonCard } from '../../components/ui/Skeleton'
import { generateSparkline } from '../../lib/mockData'
import { useDatasets, useAgents, useFindings, useAlerts } from '../../hooks/useApi'
import type { Dataset } from '../../types'
import { useAlertStore } from '../../stores/alertStore'
import { formatNumber, formatRelativeTime, statusColor, cn } from '../../lib/utils'

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show:   { opacity: 1, y:  0, transition: { duration: 0.3 } },
}

// ── Summary stats ─────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, delta, deltaLabel, color }: {
  icon: React.ReactNode; label: string; value: string; delta?: number; deltaLabel?: string; color?: string
}) {
  const isUp = (delta ?? 0) >= 0
  return (
    <motion.div variants={item}>
      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', color ?? 'bg-brand-500/10 text-brand-400')}>
            {icon}
          </div>
          {delta !== undefined && (
            <span className={cn('flex items-center gap-0.5 text-xs font-medium', isUp ? 'text-health-good' : 'text-health-critical')}>
              {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(delta)}%
            </span>
          )}
        </div>
        <div>
          <p className="text-2xl font-bold text-white font-mono">{value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          {deltaLabel && <p className="text-2xs text-slate-600 mt-0.5">{deltaLabel}</p>}
        </div>
      </Card>
    </motion.div>
  )
}

// ── Sparkline mini chart ───────────────────────────────────────────────────────
function MiniSparkline({ data, color }: { data: { day: number; value: number }[]; color: string }) {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={data} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
        <defs>
          <linearGradient id={`sg-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone" dataKey="value"
          stroke={color} strokeWidth={1.5}
          fill={`url(#sg-${color})`}
          dot={false} isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Dataset Health Card ───────────────────────────────────────────────────────
function DatasetRow({ ds, onClick }: { ds: Dataset; onClick: () => void }) {
  const sparkData = generateSparkline(ds.health_score)
  const scoreColor = ds.health_score >= 90 ? '#10b981' : ds.health_score >= 70 ? '#f59e0b' : '#f43f5e'

  return (
    <motion.div
      variants={item}
      onClick={onClick}
      className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/3 cursor-pointer transition-colors border-b border-white/4 last:border-0"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-white truncate">{ds.source_name}</p>
          <Badge className={statusColor(ds.status)} dot dotClass={ds.status === 'RUNNING' ? 'bg-brand-400 animate-pulse' : ds.status === 'FAILED' ? 'bg-health-critical animate-pulse' : 'bg-health-good'}>
            {ds.status}
          </Badge>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{ds.sla_tier} · {formatNumber(ds.record_count)} records · {formatRelativeTime(ds.last_run_at)}</p>
      </div>
      <div className="w-20 hidden sm:block">
        <MiniSparkline data={sparkData} color={scoreColor} />
      </div>
      <div className="flex items-center gap-3">
        {ds.error_count > 0 && (
          <span className="text-xs text-health-critical font-mono">{formatNumber(ds.error_count)} err</span>
        )}
        <HealthScoreBadge score={ds.health_score} size="sm" />
      </div>
    </motion.div>
  )
}

// ── Error trend bar chart ─────────────────────────────────────────────────────
const trendData = Array.from({ length: 14 }, (_, i) => ({
  day: `D-${14 - i}`,
  critical: Math.floor(Math.random() * 200 + 50),
  warning:  Math.floor(Math.random() * 400 + 100),
}))

// ── Agent summary ─────────────────────────────────────────────────────────────
function AgentSummary() {
  const agents = useAgents()
  const total    = agents.length
  const healthy  = agents.filter((a) => a.status === 'HEALTHY' || a.status === 'PROCESSING').length
  const unhealthy = agents.filter((a) => a.status === 'UNHEALTHY').length

  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="flex items-center gap-1.5">
        <span className="status-dot-green" />
        <span className="text-slate-400">{healthy} online</span>
      </div>
      {unhealthy > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="status-dot-red" />
          <span className="text-health-critical">{unhealthy} down</span>
        </div>
      )}
      <span className="text-slate-600">{total} total</span>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export function DashboardPage() {
  const navigate = useNavigate()
  const { addAlert } = useAlertStore()
  const [loading, setLoading] = useState(true)

  const datasets = useDatasets()
  const agents = useAgents()
  const findings = useFindings()
  const alerts = useAlerts()

  const avgHealth = datasets.length
    ? datasets.reduce((s, d) => s + d.health_score, 0) / datasets.length
    : 0
  const criticalFindings = findings.filter((f) => f.severity === 'CRITICAL' && f.status === 'OPEN').length
  const totalErrors = datasets.reduce((s, d) => s + d.error_count, 0)

  // Simulate loading
  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(false)
      // Seed initial alerts
      alerts.forEach((a, i) =>
        setTimeout(() => addAlert(a), i * 200)
      )
    }, 800)
    return () => clearTimeout(t)
  }, [addAlert])

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map((i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><Skeleton className="h-72 rounded-xl" /></div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm">Last refreshed 30s ago · Auto-refresh active</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-health-good">
          <span className="w-1.5 h-1.5 rounded-full bg-health-good animate-pulse-slow" />
          Live
        </div>
      </div>

      {/* Stats grid */}
      <motion.div
        variants={container} initial="hidden" animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard icon={<Activity className="w-4 h-4" />} label="Avg Health Score" value={avgHealth.toFixed(1)} delta={2.4} deltaLabel="vs yesterday" color="bg-brand-500/10 text-brand-400" />
        <StatCard icon={<Database className="w-4 h-4" />} label="Monitored Datasets" value={String(datasets.length)} color="bg-purple-500/10 text-purple-400" />
        <StatCard icon={<AlertTriangle className="w-4 h-4" />} label="Critical Findings" value={String(criticalFindings)} delta={-18} deltaLabel="vs yesterday" color="bg-rose-500/10 text-rose-400" />
        <StatCard icon={<CheckCircle2 className="w-4 h-4" />} label="Total Errors (24h)" value={formatNumber(totalErrors)} delta={-5} color="bg-amber-500/10 text-amber-400" />
      </motion.div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dataset health grid */}
        <motion.div variants={container} initial="hidden" animate="show" className="lg:col-span-2">
          <Card padding="none">
            <CardHeader className="px-5 pt-5 pb-0 mb-0">
              <CardTitle>Dataset Health</CardTitle>
              <button onClick={() => navigate('/datasets')} className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
                View all →
              </button>
            </CardHeader>
            <div className="mt-3">
              {datasets.map((ds) => (
                <DatasetRow key={ds.id} ds={ds} onClick={() => navigate(`/datasets/${ds.id}/findings`)} />
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Agent status */}
          <motion.div variants={item} initial="hidden" animate="show">
            <Card>
              <CardHeader>
                <CardTitle>Agent Status</CardTitle>
                <button onClick={() => navigate('/admin/agents')} className="text-xs text-brand-400 hover:text-brand-300">
                  Details →
                </button>
              </CardHeader>
              <AgentSummary />
              <div className="mt-4 space-y-2.5">
                {(['COORDINATOR','SCHEMA','INGESTION','QUALITY','PROFILER'] as const).map((role) => {
                  const roleAgents = agents.filter((a) => a.role === role)
                  const down = roleAgents.filter((a) => a.status === 'UNHEALTHY').length
                  const frac = roleAgents.length ? (roleAgents.filter((a) => a.status !== 'UNHEALTHY').length / roleAgents.length) * 100 : 0
                  return (
                    <div key={role}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-400">{role}</span>
                        <span className="text-xs font-mono text-slate-500">{roleAgents.filter((a) => a.status !== 'UNHEALTHY').length}/{roleAgents.length}</span>
                      </div>
                      <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all', down > 0 ? 'bg-health-critical' : 'bg-health-good')}
                          style={{ width: `${frac}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </motion.div>

          {/* Error trend */}
          <motion.div variants={item} initial="hidden" animate="show">
            <Card>
              <CardHeader>
                <CardTitle>Error Trend (14d)</CardTitle>
              </CardHeader>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={trendData} margin={{ top: 0, bottom: 0, left: -20, right: 0 }} barGap={2}>
                  <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#64748b' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#64748b' }} tickLine={false} axisLine={false} />
                  <ReTooltip
                    contentStyle={{ background: 'rgb(20,23,32)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '12px' }}
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  />
                  <Bar dataKey="warning"  stackId="a" fill="#f59e0b" radius={[0,0,2,2]} opacity={0.8} />
                  <Bar dataKey="critical" stackId="a" fill="#f43f5e" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Health distribution */}
          <motion.div variants={item} initial="hidden" animate="show">
            <Card>
              <CardHeader>
                <CardTitle>Health Distribution</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {[
                  { label: 'Excellent (>90)', count: datasets.filter(d => d.health_score >= 90).length, color: 'bg-health-good', pct: datasets.filter(d => d.health_score >= 90).length / datasets.length * 100 },
                  { label: 'Fair (70–90)',    count: datasets.filter(d => d.health_score >= 70 && d.health_score < 90).length, color: 'bg-health-warning', pct: datasets.filter(d => d.health_score >= 70 && d.health_score < 90).length / datasets.length * 100 },
                  { label: 'Critical (<70)', count: datasets.filter(d => d.health_score < 70).length, color: 'bg-health-critical', pct: datasets.filter(d => d.health_score < 70).length / datasets.length * 100 },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-slate-400">{row.label}</span>
                      <span className="text-xs font-mono text-slate-300">{row.count} dataset{row.count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-1.5 bg-white/6 rounded-full">
                      <div className={cn('h-full rounded-full', row.color)} style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Recent findings */}
      <motion.div variants={item} initial="hidden" animate="show">
        <Card padding="none">
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Recent Critical Findings</CardTitle>
            <button onClick={() => navigate('/findings')} className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
              View all →
            </button>
          </CardHeader>
          <div className="divide-y divide-white/4">
            {findings.filter(f => f.severity === 'CRITICAL').slice(0, 3).map((f) => (
              <div
                key={f.id}
                onClick={() => navigate('/findings')}
                className="flex items-start gap-4 px-5 py-3.5 hover:bg-white/3 cursor-pointer transition-colors"
              >
                <AlertTriangle className="w-4 h-4 text-health-critical mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-white">{f.column}</span>
                    <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20">{f.rule_type}</Badge>
                    <span className="text-xs text-slate-500">{datasets.find(d => d.id === f.dataset_id)?.source_name}</span>
                  </div>
                  {f.remediation_hint && (
                    <p className="text-xs text-slate-500 mt-1 truncate">{f.remediation_hint}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-mono text-health-critical">{f.error_rate.toFixed(2)}%</p>
                  <p className="text-2xs text-slate-600">{formatNumber(f.error_count)} rows</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
