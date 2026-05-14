import { create } from 'zustand'
import type { Alert } from '../types'

interface AlertState {
  alerts: Alert[]
  unreadCount: number
  addAlert: (alert: Alert) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clearAll: () => void
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  unreadCount: 0,
  addAlert: (alert) =>
    set((s) => ({
      alerts: [alert, ...s.alerts].slice(0, 100),
      unreadCount: s.unreadCount + 1,
    })),
  markRead: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),
  markAllRead: () =>
    set((s) => ({
      alerts: s.alerts.map((a) => ({ ...a, read: true })),
      unreadCount: 0,
    })),
  clearAll: () => set({ alerts: [], unreadCount: 0 }),
}))
