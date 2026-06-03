import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(n: number, decimals = 1): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(decimals)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(decimals)}K`
  return n.toString()
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n)
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(1)} KB`
  return `${bytes} B`
}

export function formatRelativeTime(date: Date | string | null | undefined): string {
  if (!date) return '—'
  const d = typeof date === 'string' ? new Date(date) : date
  if (isNaN(d.getTime())) return '—'
  const diff = Date.now() - d.getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1)  return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24)   return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function healthColor(score: number): string {
  if (score >= 90) return 'text-health-good'
  if (score >= 70) return 'text-health-warning'
  return 'text-health-critical'
}

export function healthBgColor(score: number): string {
  if (score >= 90) return 'bg-health-good/10 text-health-good border-health-good/20'
  if (score >= 70) return 'bg-health-warning/10 text-health-warning border-health-warning/20'
  return 'bg-health-critical/10 text-health-critical border-health-critical/20'
}

export function severityColor(severity: 'INFO' | 'WARNING' | 'CRITICAL'): string {
  const map = {
    INFO:     'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    WARNING:  'bg-amber-500/10 text-amber-400 border-amber-500/20',
    CRITICAL: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  }
  return map[severity]
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    SUCCESS:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    RUNNING:    'bg-brand-500/10 text-brand-400 border-brand-500/20',
    FAILED:     'bg-rose-500/10 text-rose-400 border-rose-500/20',
    PENDING:    'bg-amber-500/10 text-amber-400 border-amber-500/20',
    IDLE:       'bg-slate-500/10 text-slate-400 border-slate-500/20',
    HEALTHY:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    UNHEALTHY:  'bg-rose-500/10 text-rose-400 border-rose-500/20',
    ACTIVE:     'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    PROPOSED:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
    EXPIRED:    'bg-slate-500/10 text-slate-400 border-slate-500/20',
  }
  return map[status] ?? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
}

export function truncate(str: string, max = 40): string {
  return str.length > max ? str.slice(0, max) + '…' : str
}
