import { useState } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, Cpu, MemoryStick, Activity } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { AgentStatusBadge } from '../../components/shared/AgentStatusBadge'
import { Button } from '../../components/ui/Button'
import { useAgents } from '../../hooks/useApi'
import { cn, formatRelativeTime } from '../../lib/utils'
import type { AgentRole, Agent } from '../../types'
import { toast } from 'sonner'

export function AgentsPage() {
  const baseAgents = useAgents()
  const [overrides, setOverrides] = useState<Record<string, Partial<Agent>>>({})
  const [restarting, setRestarting] = useState<string | null>(null)

  // live agents + local restart overrides
  const agents = baseAgents.map((a) => (overrides[a.id] ? { ...a, ...overrides[a.id] } : a))

  const restart = async (id: string) => {
    setRestarting(id)
    await new Promise(r => setTimeout(r, 1500))
    setOverrides(prev => ({ ...prev, [id]: { status: 'HEALTHY', cpu_pct: 10, memory_pct: 28, queue_lag: 0 } }))
    setRestarting(null)
    toast.success('Agent restarted successfully')
  }

  const roles: AgentRole[] = ['COORDINATOR', 'SCHEMA', 'INGESTION', 'QUALITY', 'PROFILER']

  const healthy = agents.filter(a => a.status !== 'UNHEALTHY').length
  const unhealthy = agents.filter(a => a.status === 'UNHEALTHY').length

  return (
    <div className="page-container space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <p className="text-2xl font-bold font-mono text-health-good">{healthy}</p>
          <p className="text-xs text-slate-500 mt-1">Healthy / Processing</p>
        </Card>
        <Card className={cn(unhealthy > 0 && 'border-rose-500/30')}>
          <p className={cn('text-2xl font-bold font-mono', unhealthy > 0 ? 'text-health-critical' : 'text-slate-500')}>{unhealthy}</p>
          <p className="text-xs text-slate-500 mt-1">Unhealthy</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold font-mono text-white">{agents.length}</p>
          <p className="text-xs text-slate-500 mt-1">Total Agents</p>
        </Card>
      </div>

      {/* Per-role groups */}
      <div className="space-y-5">
        {roles.map(role => {
          const group = agents.filter(a => a.role === role)
          return (
            <Card key={role} padding="none">
              <div className="px-5 py-4 border-b border-white/6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">{role}</h3>
                  <p className="text-xs text-slate-500">{group.length} replicas</p>
                </div>
                <div className="flex gap-1.5">
                  {group.map(a => (
                    <div key={a.id} className={cn('w-2 h-2 rounded-full', a.status === 'UNHEALTHY' ? 'bg-health-critical animate-pulse' : a.status === 'PROCESSING' ? 'bg-brand-400 animate-pulse' : a.status === 'IDLE' ? 'bg-slate-600' : 'bg-health-good')} />
                  ))}
                </div>
              </div>
              <div className="divide-y divide-white/4">
                {group.map(agent => (
                  <motion.div key={agent.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-mono text-white">{agent.name}</p>
                        <AgentStatusBadge status={agent.status} />
                      </div>
                      <p className="text-2xs text-slate-500 mt-0.5">
                        {agent.version} · heartbeat {formatRelativeTime(agent.last_heartbeat)}
                      </p>
                    </div>

                    {/* Metrics */}
                    <div className="hidden md:flex items-center gap-6 text-xs">
                      <div className="flex items-center gap-1.5">
                        <Cpu className="w-3 h-3 text-slate-600" />
                        <div className="w-16 h-1.5 bg-white/6 rounded-full">
                          <div className={cn('h-full rounded-full', agent.cpu_pct > 80 ? 'bg-health-critical' : agent.cpu_pct > 60 ? 'bg-health-warning' : 'bg-brand-400')} style={{ width: `${agent.cpu_pct}%` }} />
                        </div>
                        <span className="text-slate-400 font-mono w-8">{agent.cpu_pct}%</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MemoryStick className="w-3 h-3 text-slate-600" />
                        <div className="w-16 h-1.5 bg-white/6 rounded-full">
                          <div className={cn('h-full rounded-full', agent.memory_pct > 85 ? 'bg-health-critical' : agent.memory_pct > 70 ? 'bg-health-warning' : 'bg-emerald-400')} style={{ width: `${agent.memory_pct}%` }} />
                        </div>
                        <span className="text-slate-400 font-mono w-8">{agent.memory_pct}%</span>
                      </div>
                      {agent.queue_lag > 0 && (
                        <div className="flex items-center gap-1 text-amber-400">
                          <Activity className="w-3 h-3" />
                          <span className="font-mono">{agent.queue_lag.toLocaleString()} lag</span>
                        </div>
                      )}
                    </div>

                    {agent.status === 'UNHEALTHY' && (
                      <Button
                        size="xs"
                        variant="danger"
                        loading={restarting === agent.id}
                        icon={<RefreshCw className="w-3 h-3" />}
                        onClick={() => restart(agent.id)}
                      >
                        Restart
                      </Button>
                    )}
                  </motion.div>
                ))}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
