import { useCallback, useState } from 'react'
import ReactFlow, {
  type Node, type Edge, Background, Controls, MiniMap,
  useNodesState, useEdgesState, addEdge,
  BackgroundVariant, type Connection
} from 'reactflow'
import 'reactflow/dist/style.css'
import { motion } from 'framer-motion'
import { Play, AlertTriangle, CheckCircle2, Clock, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useRuns, useDatasets } from '../../hooks/useApi'
import { cn, formatRelativeTime, statusColor } from '../../lib/utils'
import { toast } from 'sonner'

type NodeStatus = 'SUCCESS' | 'FAILED' | 'RUNNING' | 'PENDING'

const nodeColors: Record<NodeStatus, { bg: string; border: string; text: string }> = {
  SUCCESS: { bg: '#064e3b', border: '#10b981', text: '#10b981' },
  FAILED:  { bg: '#4c0519', border: '#f43f5e', text: '#f43f5e' },
  RUNNING: { bg: '#1e1b4b', border: '#6366f1', text: '#6366f1' },
  PENDING: { bg: '#1e293b', border: '#475569', text: '#94a3b8' },
}

function AgentNode({ data }: { data: { label: string; role: string; status: NodeStatus; error?: string } }) {
  const c = nodeColors[data.status]
  return (
    <div className={cn('px-4 py-3 rounded-xl border-2 min-w-[140px] text-center')} style={{ background: c.bg, borderColor: c.border }}>
      <p className="text-xs font-semibold" style={{ color: c.text }}>{data.label}</p>
      <p className="text-2xs text-slate-400 mt-0.5">{data.role}</p>
      {data.error && (
        <div className="mt-1.5 flex items-center justify-center gap-1">
          <AlertTriangle className="w-3 h-3 text-health-critical" />
          <span className="text-2xs text-health-critical">Error</span>
        </div>
      )}
    </div>
  )
}

const nodeTypes = { agentNode: AgentNode }

// Pipeline for the failed payment_transactions run
const initNodes: Node[] = [
  { id: 'n1', type: 'agentNode', position: { x: 60,  y: 180 }, data: { label: 'Ingestion Agent', role: 'INGESTION', status: 'SUCCESS' } },
  { id: 'n2', type: 'agentNode', position: { x: 280, y: 80  }, data: { label: 'Schema Agent',    role: 'SCHEMA',    status: 'SUCCESS' } },
  { id: 'n3', type: 'agentNode', position: { x: 280, y: 280 }, data: { label: 'Profiler Agent',  role: 'PROFILER',  status: 'SUCCESS' } },
  { id: 'n4', type: 'agentNode', position: { x: 500, y: 180 }, data: { label: 'Quality Agent',   role: 'QUALITY',   status: 'FAILED', error: 'OOM' } },
  { id: 'n5', type: 'agentNode', position: { x: 720, y: 180 }, data: { label: 'Coordinator',     role: 'COORDINATOR', status: 'PENDING' } },
]

const initEdges: Edge[] = [
  { id: 'e1', source: 'n1', target: 'n2', style: { stroke: '#10b981', strokeWidth: 1.5 }, animated: false },
  { id: 'e2', source: 'n1', target: 'n3', style: { stroke: '#10b981', strokeWidth: 1.5 }, animated: false },
  { id: 'e3', source: 'n2', target: 'n4', style: { stroke: '#10b981', strokeWidth: 1.5 }, animated: false },
  { id: 'e4', source: 'n3', target: 'n4', style: { stroke: '#10b981', strokeWidth: 1.5 }, animated: false },
  { id: 'e5', source: 'n4', target: 'n5', style: { stroke: '#f43f5e', strokeWidth: 1.5, strokeDasharray: '4' }, animated: true },
]

export function LineagePage() {
  const [nodes, , onNodesChange] = useNodesState(initNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initEdges)
  const runs = useRuns()
  const datasets = useDatasets()
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null)
  const selectedRun = runs.find((r) => r.id === selectedRunId) ?? runs[0]
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)

  const onConnect = useCallback((c: Connection) => setEdges((eds) => addEdge(c, eds)), [setEdges])

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.id)
  }, [])

  const handleRetry = async () => {
    setRetrying(true)
    await new Promise(r => setTimeout(r, 1500))
    setRetrying(false)
    toast.success('Retry run created: run_abc_retry_1')
  }

  const clickedNode = nodes.find(n => n.id === selectedNode)

  if (!selectedRun) {
    return <div className="page-container"><p className="text-sm text-slate-500">No pipeline runs yet.</p></div>
  }

  return (
    <div className="page-container space-y-5">
      {/* Run selector */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {runs.map((run) => {
          const ds = datasets.find(d => d.id === run.dataset_id)
          return (
            <button
              key={run.id}
              onClick={() => setSelectedRunId(run.id)}
              className={cn(
                'flex-shrink-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all text-left',
                selectedRun.id === run.id
                  ? 'border-brand-500/40 bg-brand-500/10'
                  : 'border-white/8 hover:border-white/15 bg-white/3'
              )}
            >
              <div className={cn('w-2 h-2 rounded-full', run.status === 'SUCCESS' ? 'bg-health-good' : run.status === 'FAILED' ? 'bg-health-critical' : 'bg-brand-400 animate-pulse')} />
              <div>
                <p className="text-xs font-mono text-white">{run.id}</p>
                <p className="text-2xs text-slate-500">{ds?.source_name} · {formatRelativeTime(run.started_at)}</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* DAG */}
        <div className="lg:col-span-2 h-[460px] rounded-2xl overflow-hidden border border-white/8 bg-surface-900">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-right"
          >
            <Background variant={BackgroundVariant.Dots} color="rgba(255,255,255,0.05)" gap={24} size={1} />
            <Controls className="!bg-surface-850 !border-white/8 !rounded-xl" />
            <MiniMap
              nodeColor={(n) => {
                const status = (n.data as { status: NodeStatus }).status
                return nodeColors[status]?.border ?? '#475569'
              }}
              className="!bg-surface-850 !border-white/8 !rounded-xl"
            />
          </ReactFlow>
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {/* Run info */}
          <Card>
            <CardHeader>
              <CardTitle>Run Details</CardTitle>
              <Badge className={statusColor(selectedRun.status)}>{selectedRun.status}</Badge>
            </CardHeader>
            <div className="space-y-2 text-xs">
              {[
                { k: 'Run ID',   v: selectedRun.id },
                { k: 'Dataset',  v: datasets.find(d => d.id === selectedRun.dataset_id)?.source_name },
                { k: 'Started',  v: formatRelativeTime(selectedRun.started_at) },
                { k: 'Duration', v: selectedRun.duration_ms ? `${(selectedRun.duration_ms / 1000).toFixed(0)}s` : '-' },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-mono text-white">{v}</span>
                </div>
              ))}
            </div>
            {selectedRun.status === 'FAILED' && selectedRun.error && (
              <div className="mt-3 p-2.5 rounded-lg bg-rose-500/8 border border-rose-500/20">
                <p className="text-2xs text-rose-300 font-mono leading-relaxed">{selectedRun.error}</p>
              </div>
            )}
            {selectedRun.status === 'FAILED' && (
              <Button className="w-full mt-3" size="sm" loading={retrying} icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={handleRetry}>
                Retry Run
              </Button>
            )}
          </Card>

          {/* Node detail */}
          {clickedNode && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle>{clickedNode.data.label as string}</CardTitle>
                  <Badge className={statusColor(clickedNode.data.status as string)}>{clickedNode.data.status as string}</Badge>
                </CardHeader>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Role</span>
                    <span className="font-mono text-white">{clickedNode.data.role as string}</span>
                  </div>
                  {(clickedNode.data as { error?: string }).error && (
                    <div className="mt-2 p-2 rounded-lg bg-rose-500/8 border border-rose-500/20">
                      <p className="text-2xs text-rose-300">Java heap space OOM — reduce batch size or increase executor memory</p>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
