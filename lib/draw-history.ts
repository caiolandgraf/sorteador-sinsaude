import type { Participant } from "@/lib/csv-parser"

export interface DrawRecord {
  id: string
  name: string
  date: string
  winnersCount: number
  winners: Participant[]
  totalParticipants: number
  filters: {
    removedDuplicates: boolean
    commentFilter: string
  }
}

export interface DrawHistory {
  draws: DrawRecord[]
}

const STORAGE_KEY = "sinsaude-draw-history"

export function loadHistory(): DrawHistory {
  if (typeof window === "undefined") return { draws: [] }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { draws: [] }
    return JSON.parse(raw) as DrawHistory
  } catch {
    return { draws: [] }
  }
}

export function saveHistory(history: DrawHistory): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

export function addDraw(record: DrawRecord): DrawHistory {
  const history = loadHistory()
  history.draws.unshift(record)
  saveHistory(history)
  return history
}

export function clearHistory(): DrawHistory {
  const empty: DrawHistory = { draws: [] }
  saveHistory(empty)
  return empty
}

export function deleteDraw(id: string): DrawHistory {
  const history = loadHistory()
  history.draws = history.draws.filter((d) => d.id !== id)
  saveHistory(history)
  return history
}

export function exportHistoryAsJSON(history: DrawHistory): string {
  return JSON.stringify(history, null, 2)
}

export function generateId(): string {
  return `draw-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
