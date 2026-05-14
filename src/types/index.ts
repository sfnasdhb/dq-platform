// ─── Auth ────────────────────────────────────────────────────────────────────
export type Role = 'DATA_STEWARD' | 'DATA_ENGINEER' | 'SYSTEM_ADMIN'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  avatar?: string
  team: string
}

// ─── Dataset ─────────────────────────────────────────────────────────────────
export type SlaTier = 'Bronze' | 'Silver' | 'Gold'
export type SourceType = 'KAFKA' | 'API' | 'RDBMS' | 'FILE'
export type PayloadFormat = 'JSON' | 'AVRO' | 'PARQUET' | 'CSV'

export interface Dataset {
  id: string
  source_name: string
  source_type: SourceType
  payload_format: PayloadFormat
  owner: string
  sla_tier: SlaTier
  description: string
  health_score: number
  schema_version: number
  last_run_at: string
  status: 'SUCCESS' | 'RUNNING' | 'FAILED' | 'IDLE'
  record_count: number
  error_count: number
}

// ─── DQ Rules ─────────────────────────────────────────────────────────────────
export type RuleType = 'UNIQUENESS' | 'NULL_CHECK' | 'RANGE' | 'REGEX_MATCH' | 'TIMELINESS' | 'CUSTOM'
export type Severity = 'INFO' | 'WARNING' | 'CRITICAL'

export interface DqRule {
  id: string
  dataset_id: string
  column: string
  rule_type: RuleType
  severity: Severity
  threshold: number
  params: Record<string, unknown>
  version: number
  active: boolean
  last_evaluated_at: string
  pass_rate: number
}

// ─── Findings ────────────────────────────────────────────────────────────────
export interface Finding {
  id: string
  dataset_id: string
  rule_id: string
  rule_type: RuleType
  column: string
  severity: Severity
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED'
  error_count: number
  total_count: number
  error_rate: number
  detected_at: string
  run_id: string
  remediation_hint?: string
}

// ─── Schema ───────────────────────────────────────────────────────────────────
export interface SchemaField {
  name: string
  type: string
  nullable: boolean
  metadata?: Record<string, unknown>
}

export interface SchemaVersion {
  id: string
  dataset_id: string
  version: number
  fields: SchemaField[]
  compatibility_mode: 'BACKWARD' | 'FORWARD' | 'FULL' | 'NONE'
  created_at: string
}

export interface SchemaProposal {
  id: string
  dataset_id: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  compatibility: 'BREAKING' | 'NON_BREAKING'
  old_schema: SchemaField[]
  new_schema: SchemaField[]
  detected_at: string
  approvals: string[]
  required_approvals: number
}

// ─── Agent ────────────────────────────────────────────────────────────────────
export type AgentRole = 'COORDINATOR' | 'SCHEMA' | 'INGESTION' | 'QUALITY' | 'PROFILER'
export type AgentStatus = 'HEALTHY' | 'UNHEALTHY' | 'IDLE' | 'PROCESSING'

export interface Agent {
  id: string
  name: string
  role: AgentRole
  replica: number
  status: AgentStatus
  cpu_pct: number
  memory_pct: number
  queue_lag: number
  last_heartbeat: string
  version: string
}

// ─── Run/Lineage ──────────────────────────────────────────────────────────────
export interface PipelineRun {
  id: string
  dataset_id: string
  parent_run_id?: string
  status: 'SUCCESS' | 'RUNNING' | 'FAILED' | 'PENDING'
  started_at: string
  ended_at?: string
  duration_ms?: number
  records_processed: number
  error?: string
  facets?: Record<string, unknown>
}

// ─── Cost ─────────────────────────────────────────────────────────────────────
export interface CostEvent {
  run_id: string
  dataset_id: string
  cpu_seconds: number
  shuffle_bytes: number
  storage_ops: number
  estimated_cost_usd: number
  captured_at: string
  expensive_run: boolean
}

// ─── Contract ─────────────────────────────────────────────────────────────────
export type ContractStatus = 'PROPOSED' | 'ACTIVE' | 'EXPIRED' | 'AMENDED'

export interface DataContract {
  id: string
  dataset_id: string
  dataset_name: string
  producer_team: string
  consumer_team: string
  sla_freshness_minutes: number
  max_null_ratio: number
  breaking_change_notice_days: number
  schema_version_pinned: number
  status: ContractStatus
  effective_from: string
  expires_at?: string
  violations_24h: number
}

// ─── Audit ────────────────────────────────────────────────────────────────────
export interface AuditLog {
  event_id: string
  actor_id: string
  actor_name: string
  action: string
  resource_type: string
  resource_id: string
  ip_address: string
  ts: string
  chain_valid: boolean
}

// ─── Alert ────────────────────────────────────────────────────────────────────
export interface Alert {
  id: string
  event_type: string
  dataset_id?: string
  dataset_name?: string
  severity: Severity
  message: string
  ts: string
  read: boolean
}
