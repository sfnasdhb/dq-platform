import type { Dataset, Agent, Finding, SchemaProposal, DataContract, CostEvent, Alert, PipelineRun } from '../types'

// ── Datasets ─────────────────────────────────────────────────────────────────
export const mockDatasets: Dataset[] = [
  { id: 'd1', source_name: 'ecommerce_orders', source_type: 'KAFKA', payload_format: 'JSON', owner: 'team_ecom', sla_tier: 'Gold', description: 'Real-time order events from checkout service', health_score: 94.2, schema_version: 3, last_run_at: new Date(Date.now() - 5*60000).toISOString(), status: 'SUCCESS', record_count: 1_850_000, error_count: 12 },
  { id: 'd2', source_name: 'user_activity', source_type: 'KAFKA', payload_format: 'AVRO', owner: 'team_growth', sla_tier: 'Gold', description: 'User clickstream from web and mobile apps', health_score: 88.1, schema_version: 7, last_run_at: new Date(Date.now() - 12*60000).toISOString(), status: 'SUCCESS', record_count: 5_200_000, error_count: 87 },
  { id: 'd3', source_name: 'inventory_updates', source_type: 'RDBMS', payload_format: 'JSON', owner: 'team_supply', sla_tier: 'Silver', description: 'Warehouse inventory CDC from PostgreSQL', health_score: 76.4, schema_version: 2, last_run_at: new Date(Date.now() - 45*60000).toISOString(), status: 'SUCCESS', record_count: 320_000, error_count: 234 },
  { id: 'd4', source_name: 'payment_transactions', source_type: 'API', payload_format: 'JSON', owner: 'team_finance', sla_tier: 'Gold', description: 'Payment gateway webhooks — PCI scope', health_score: 62.8, schema_version: 4, last_run_at: new Date(Date.now() - 3*60000).toISOString(), status: 'FAILED', record_count: 980_000, error_count: 1_243 },
  { id: 'd5', source_name: 'product_catalog', source_type: 'FILE', payload_format: 'PARQUET', owner: 'team_ecom', sla_tier: 'Bronze', description: 'Daily product catalog snapshot from S3', health_score: 91.7, schema_version: 1, last_run_at: new Date(Date.now() - 8*60*60000).toISOString(), status: 'SUCCESS', record_count: 125_000, error_count: 5 },
  { id: 'd6', source_name: 'logistics_events', source_type: 'KAFKA', payload_format: 'JSON', owner: 'team_ops', sla_tier: 'Silver', description: 'Delivery tracking events from logistics partners', health_score: 79.3, schema_version: 2, last_run_at: new Date(Date.now() - 22*60000).toISOString(), status: 'RUNNING', record_count: 450_000, error_count: 92 },
]

// ── Agents ────────────────────────────────────────────────────────────────────
export const mockAgents: Agent[] = [
  { id: 'a1', name: 'coordinator-01', role: 'COORDINATOR', replica: 1, status: 'HEALTHY', cpu_pct: 22, memory_pct: 41, queue_lag: 0, last_heartbeat: new Date(Date.now() - 18000).toISOString(), version: 'v2.4.1' },
  { id: 'a2', name: 'coordinator-02', role: 'COORDINATOR', replica: 2, status: 'HEALTHY', cpu_pct: 19, memory_pct: 38, queue_lag: 2, last_heartbeat: new Date(Date.now() - 22000).toISOString(), version: 'v2.4.1' },
  { id: 'a3', name: 'schema-01', role: 'SCHEMA', replica: 1, status: 'HEALTHY', cpu_pct: 34, memory_pct: 55, queue_lag: 0, last_heartbeat: new Date(Date.now() - 15000).toISOString(), version: 'v2.4.1' },
  { id: 'a4', name: 'schema-02', role: 'SCHEMA', replica: 2, status: 'IDLE', cpu_pct: 2, memory_pct: 28, queue_lag: 0, last_heartbeat: new Date(Date.now() - 28000).toISOString(), version: 'v2.4.1' },
  { id: 'a5', name: 'ingestion-01', role: 'INGESTION', replica: 1, status: 'PROCESSING', cpu_pct: 78, memory_pct: 82, queue_lag: 12400, last_heartbeat: new Date(Date.now() - 8000).toISOString(), version: 'v2.5.0' },
  { id: 'a6', name: 'ingestion-02', role: 'INGESTION', replica: 2, status: 'PROCESSING', cpu_pct: 72, memory_pct: 79, queue_lag: 9800, last_heartbeat: new Date(Date.now() - 10000).toISOString(), version: 'v2.5.0' },
  { id: 'a7', name: 'ingestion-03', role: 'INGESTION', replica: 3, status: 'HEALTHY', cpu_pct: 45, memory_pct: 61, queue_lag: 1200, last_heartbeat: new Date(Date.now() - 14000).toISOString(), version: 'v2.5.0' },
  { id: 'a8', name: 'quality-01', role: 'QUALITY', replica: 1, status: 'UNHEALTHY', cpu_pct: 0, memory_pct: 12, queue_lag: 45000, last_heartbeat: new Date(Date.now() - 120000).toISOString(), version: 'v2.4.1' },
  { id: 'a9', name: 'quality-02', role: 'QUALITY', replica: 2, status: 'HEALTHY', cpu_pct: 56, memory_pct: 67, queue_lag: 320, last_heartbeat: new Date(Date.now() - 12000).toISOString(), version: 'v2.4.1' },
  { id: 'a10', name: 'quality-03', role: 'QUALITY', replica: 3, status: 'HEALTHY', cpu_pct: 48, memory_pct: 60, queue_lag: 450, last_heartbeat: new Date(Date.now() - 9000).toISOString(), version: 'v2.4.1' },
  { id: 'a11', name: 'profiler-01', role: 'PROFILER', replica: 1, status: 'HEALTHY', cpu_pct: 31, memory_pct: 44, queue_lag: 0, last_heartbeat: new Date(Date.now() - 25000).toISOString(), version: 'v2.4.1' },
  { id: 'a12', name: 'profiler-02', role: 'PROFILER', replica: 2, status: 'HEALTHY', cpu_pct: 28, memory_pct: 41, queue_lag: 80, last_heartbeat: new Date(Date.now() - 20000).toISOString(), version: 'v2.4.1' },
  { id: 'a13', name: 'profiler-03', role: 'PROFILER', replica: 3, status: 'IDLE', cpu_pct: 1, memory_pct: 22, queue_lag: 0, last_heartbeat: new Date(Date.now() - 27000).toISOString(), version: 'v2.4.1' },
]

// ── Findings ─────────────────────────────────────────────────────────────────
export const mockFindings: Finding[] = [
  { id: 'f1', dataset_id: 'd4', rule_id: 'r1', rule_type: 'RANGE', column: 'amount', severity: 'CRITICAL', status: 'OPEN', error_count: 1243, total_count: 98000, error_rate: 1.27, detected_at: new Date(Date.now() - 3*60000).toISOString(), run_id: 'run_abc', remediation_hint: 'Negative amounts detected (possible return orders). Consider creating a sub-rule for order_type=RETURN.' },
  { id: 'f2', dataset_id: 'd2', rule_id: 'r2', rule_type: 'NULL_CHECK', column: 'session_id', severity: 'WARNING', status: 'OPEN', error_count: 87, total_count: 520000, error_rate: 0.017, detected_at: new Date(Date.now() - 12*60000).toISOString(), run_id: 'run_def', remediation_hint: 'Session IDs null for bot traffic. Add filter: user_agent NOT LIKE \'%bot%\'' },
  { id: 'f3', dataset_id: 'd3', rule_id: 'r3', rule_type: 'UNIQUENESS', column: 'sku_id', severity: 'WARNING', status: 'ACKNOWLEDGED', error_count: 234, total_count: 32000, error_rate: 0.73, detected_at: new Date(Date.now() - 45*60000).toISOString(), run_id: 'run_ghi', remediation_hint: 'Duplicate SKUs likely from CDC upsert overlap. Review MERGE logic.' },
  { id: 'f4', dataset_id: 'd1', rule_id: 'r4', rule_type: 'REGEX_MATCH', column: 'email', severity: 'INFO', status: 'OPEN', error_count: 12, total_count: 185000, error_rate: 0.006, detected_at: new Date(Date.now() - 5*60000).toISOString(), run_id: 'run_jkl', remediation_hint: undefined },
  { id: 'f5', dataset_id: 'd4', rule_id: 'r5', rule_type: 'TIMELINESS', column: 'event_time', severity: 'CRITICAL', status: 'OPEN', error_count: 340, total_count: 98000, error_rate: 0.35, detected_at: new Date(Date.now() - 6*60000).toISOString(), run_id: 'run_abc', remediation_hint: 'Event lag > 5 min for 0.35% records. Check Kafka consumer group payment-ingest lag.' },
]

// ── Schema Proposals ──────────────────────────────────────────────────────────
export const mockProposals: SchemaProposal[] = [
  {
    id: 'sp1', dataset_id: 'd1', status: 'PENDING', compatibility: 'NON_BREAKING',
    old_schema: [
      { name: 'order_id', type: 'string', nullable: false },
      { name: 'total_amount', type: 'double', nullable: false },
      { name: 'status', type: 'string', nullable: true },
    ],
    new_schema: [
      { name: 'order_id', type: 'string', nullable: false },
      { name: 'total_amount', type: 'double', nullable: false },
      { name: 'status', type: 'string', nullable: true },
      { name: 'payment_method', type: 'string', nullable: true },
    ],
    detected_at: new Date(Date.now() - 2*60*60000).toISOString(),
    approvals: [], required_approvals: 1,
  },
  {
    id: 'sp2', dataset_id: 'd4', status: 'PENDING', compatibility: 'BREAKING',
    old_schema: [
      { name: 'payment_id', type: 'string', nullable: false },
      { name: 'amount', type: 'int', nullable: false },
    ],
    new_schema: [
      { name: 'payment_id', type: 'string', nullable: false },
      { name: 'amount', type: 'decimal(18,4)', nullable: false },
    ],
    detected_at: new Date(Date.now() - 30*60000).toISOString(),
    approvals: ['u1'], required_approvals: 2,
  },
]

// ── Data Contracts ────────────────────────────────────────────────────────────
export const mockContracts: DataContract[] = [
  { id: 'c1', dataset_id: 'd1', dataset_name: 'ecommerce_orders', producer_team: 'team_ecom', consumer_team: 'team_finance', sla_freshness_minutes: 60, max_null_ratio: 0.01, breaking_change_notice_days: 14, schema_version_pinned: 3, status: 'ACTIVE', effective_from: '2026-01-15T00:00:00Z', violations_24h: 0 },
  { id: 'c2', dataset_id: 'd2', dataset_name: 'user_activity', producer_team: 'team_growth', consumer_team: 'team_analytics', sla_freshness_minutes: 30, max_null_ratio: 0.05, breaking_change_notice_days: 7, schema_version_pinned: 7, status: 'ACTIVE', effective_from: '2026-02-01T00:00:00Z', violations_24h: 2 },
  { id: 'c3', dataset_id: 'd4', dataset_name: 'payment_transactions', producer_team: 'team_finance', consumer_team: 'team_reporting', sla_freshness_minutes: 15, max_null_ratio: 0.001, breaking_change_notice_days: 30, schema_version_pinned: 4, status: 'PROPOSED', effective_from: '2026-05-10T00:00:00Z', violations_24h: 0 },
]

// ── Cost Events ───────────────────────────────────────────────────────────────
export const mockCostEvents: CostEvent[] = [
  { run_id: 'r1', dataset_id: 'd1', cpu_seconds: 1240, shuffle_bytes: 2.1e9, storage_ops: 45000, estimated_cost_usd: 0.43, captured_at: new Date(Date.now() - 5*60000).toISOString(), expensive_run: false },
  { run_id: 'r2', dataset_id: 'd2', cpu_seconds: 8900, shuffle_bytes: 18e9, storage_ops: 210000, estimated_cost_usd: 3.21, captured_at: new Date(Date.now() - 20*60000).toISOString(), expensive_run: true },
  { run_id: 'r3', dataset_id: 'd4', cpu_seconds: 3200, shuffle_bytes: 5.5e9, storage_ops: 88000, estimated_cost_usd: 1.12, captured_at: new Date(Date.now() - 60*60000).toISOString(), expensive_run: false },
  { run_id: 'r4', dataset_id: 'd3', cpu_seconds: 560, shuffle_bytes: 0.8e9, storage_ops: 12000, estimated_cost_usd: 0.18, captured_at: new Date(Date.now() - 90*60000).toISOString(), expensive_run: false },
]

// ── Alerts ────────────────────────────────────────────────────────────────────
export const mockAlerts: Alert[] = [
  { id: 'al1', event_type: 'AGENT_DOWN', severity: 'CRITICAL', message: 'quality-01 is UNHEALTHY — queue lag 45k', ts: new Date(Date.now() - 120000).toISOString(), read: false },
  { id: 'al2', event_type: 'CONTRACT_VIOLATION', dataset_id: 'd2', dataset_name: 'user_activity', severity: 'WARNING', message: 'SLA breach: freshness 187 min (limit 30 min)', ts: new Date(Date.now() - 8*60000).toISOString(), read: false },
  { id: 'al3', event_type: 'SCHEMA_DRIFT_DETECTED', dataset_id: 'd1', dataset_name: 'ecommerce_orders', severity: 'WARNING', message: 'New field payment_method detected in >90% records', ts: new Date(Date.now() - 2*60*60000).toISOString(), read: true },
  { id: 'al4', event_type: 'COST_ANOMALY', dataset_id: 'd2', dataset_name: 'user_activity', severity: 'WARNING', message: 'Run r2 cost $3.21 — 4× above P95 ($0.78)', ts: new Date(Date.now() - 20*60000).toISOString(), read: false },
]

// ── Sparkline Data ────────────────────────────────────────────────────────────
export function generateSparkline(baseline: number, days = 14) {
  return Array.from({ length: days }, (_, i) => ({
    day: i,
    value: Math.max(0, Math.min(100, baseline + (Math.random() - 0.5) * 8)),
  }))
}

// ── Pipeline Runs ──────────────────────────────────────────────────────────────
export const mockRuns: PipelineRun[] = [
  { id: 'run_abc', dataset_id: 'd4', status: 'FAILED', started_at: new Date(Date.now() - 6*60000).toISOString(), ended_at: new Date(Date.now() - 3*60000).toISOString(), duration_ms: 180000, records_processed: 0, error: 'Java heap space OOM — batch size 50k exceeded executor memory 4GB', facets: { error: { message: 'OutOfMemoryError: Java heap space', stacktrace: 'org.apache.spark.SparkException...' } } },
  { id: 'run_def', dataset_id: 'd2', status: 'SUCCESS', started_at: new Date(Date.now() - 12*60000).toISOString(), ended_at: new Date(Date.now() - 10*60000).toISOString(), duration_ms: 120000, records_processed: 5_200_000 },
  { id: 'run_jkl', dataset_id: 'd1', status: 'SUCCESS', started_at: new Date(Date.now() - 5*60000).toISOString(), ended_at: new Date(Date.now() - 4*60000).toISOString(), duration_ms: 60000, records_processed: 1_850_000 },
]
