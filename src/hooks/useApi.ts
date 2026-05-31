/**
 * React Query hooks wrapping the serving API (Milestone 3).
 *
 * Each list hook returns an array directly for drop-in replacement of the old
 * `mock*` constants. While loading or if the API is unreachable, it falls back
 * to the mock fixtures so the dashboard is never blank during a demo; once the
 * API responds, real data (Postgres + MinIO Gold + dq_scores) is shown.
 */
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import {
  mockDatasets, mockAgents, mockFindings, mockAlerts, mockProposals, mockRuns,
} from '../lib/mockData'
import type {
  Dataset, Agent, Finding, Alert, SchemaProposal, PipelineRun,
} from '../types'

function useList<T>(key: string, url: string, fallback: T[]): T[] {
  const q = useQuery({
    queryKey: [key],
    queryFn: async () => (await api.get<T[]>(url)).data,
  })
  // undefined while loading / on error -> fallback (mock); real data on success
  return q.data ?? fallback
}

export const useDatasets = () => useList<Dataset>('datasets', '/datasets', mockDatasets)
export const useFindings = () => useList<Finding>('findings', '/findings', mockFindings)
export const useAgents = () => useList<Agent>('agents', '/agents', mockAgents)
export const useRuns = () => useList<PipelineRun>('pipeline-runs', '/pipeline-runs', mockRuns)
export const useAlerts = () => useList<Alert>('alerts', '/alerts', mockAlerts)
export const useSchemaProposals = () =>
  useList<SchemaProposal>('schema-proposals', '/schema-proposals', mockProposals)

// Health-score breakdown (6 criteria) for a single dataset — used on detail views.
export interface CriteriaScore { name: string; weight: number; score: number; weighted_score: number }
export interface DatasetScore {
  dataset_id: string
  final_score: number
  criteria: Record<string, CriteriaScore>
  scored_at?: string
}

export function useDatasetScore(datasetId: string | undefined) {
  return useQuery({
    queryKey: ['dataset-score', datasetId],
    enabled: !!datasetId,
    queryFn: async () => (await api.get<DatasetScore>(`/datasets/${datasetId}/score`)).data,
  })
}
