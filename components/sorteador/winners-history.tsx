"use client"

import { Trophy, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Participant } from "@/lib/csv-parser"

interface WinnersHistoryProps {
  winners: Participant[]
  onClear: () => void
}

export function WinnersHistory({ winners, onClear }: WinnersHistoryProps) {
  if (winners.length === 0) return null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Trophy className="h-4 w-4 text-accent" />
          Historico de Vencedores
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <Trash2 className="h-3 w-3" />
          Limpar
        </Button>
      </div>
      <div className="space-y-2">
        {winners.map((w, i) => (
          <div
            key={`winner-${i}`}
            className="flex items-center gap-3 rounded-lg border border-accent/20 bg-accent/5 px-4 py-2.5"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent">
              {i + 1}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">
                @{w.username}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {w.comentario}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
