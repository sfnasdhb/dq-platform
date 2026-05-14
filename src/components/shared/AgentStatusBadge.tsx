import { cn } from '../../lib/utils'
import type { AgentStatus } from '../../types'

const config: Record<AgentStatus, { label: string; dot: string; bg: string }> = {
  HEALTHY:    { label: 'Healthy',    dot: 'bg-health-good animate-pulse-slow', bg: 'bg-health-good/10 text-health-good border-health-good/20' },
  UNHEALTHY:  { label: 'Unhealthy', dot: 'bg-health-critical animate-pulse', bg: 'bg-health-critical/10 text-health-critical border-health-critical/20' },
  PROCESSING: { label: 'Processing', dot: 'bg-brand-400 animate-pulse', bg: 'bg-brand-500/10 text-brand-400 border-brand-500/20' },
  IDLE:       { label: 'Idle',      dot: 'bg-slate-500', bg: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
}

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  const c = config[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border', c.bg)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', c.dot)} />
      {c.label}
    </span>
  )
}
