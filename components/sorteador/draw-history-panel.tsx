"use client"

import { useState } from "react"
import {
  History,
  Trash2,
  Download,
  ChevronDown,
  ChevronUp,
  Trophy,
  Users,
  Filter,
  X,
  CalendarDays,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import type { DrawRecord, DrawHistory } from "@/lib/draw-history"
import { exportHistoryAsJSON } from "@/lib/draw-history"

interface DrawHistoryPanelProps {
  history: DrawHistory
  onDeleteDraw: (id: string) => void
  onClearAll: () => void
}

export function DrawHistoryPanel({
  history,
  onDeleteDraw,
  onClearAll,
}: DrawHistoryPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const handleExport = () => {
    const json = exportHistoryAsJSON(history)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `sorteios-sinsaude-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filteredDraws = searchTerm.trim()
    ? history.draws.filter(
        (d) =>
          d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.winners.some((w) =>
            w.username.toLowerCase().includes(searchTerm.toLowerCase())
          )
      )
    : history.draws

  // Stats
  const totalDraws = history.draws.length
  const totalWinners = history.draws.reduce((sum, d) => sum + d.winnersCount, 0)
  const uniqueWinners = new Set(
    history.draws.flatMap((d) => d.winners.map((w) => w.username))
  ).size

  if (history.draws.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <History className="h-9 w-9 text-muted-foreground" />
        </div>
        <div>
          <p className="text-lg font-semibold text-foreground">
            Nenhum sorteio realizado
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Os sorteios realizados aparecerão aqui com todos os detalhes
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border bg-card p-4 text-center shadow-sm">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <CalendarDays className="h-5 w-5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-foreground">{totalDraws}</p>
          <p className="text-xs text-muted-foreground">Sorteios</p>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center shadow-sm">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
            <Trophy className="h-5 w-5 text-accent" />
          </div>
          <p className="text-2xl font-bold text-foreground">{totalWinners}</p>
          <p className="text-xs text-muted-foreground">Premios</p>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center shadow-sm">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-foreground">{uniqueWinners}</p>
          <p className="text-xs text-muted-foreground">Vencedores unicos</p>
        </div>
      </div>

      {/* Search and actions */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome do sorteio ou vencedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-input bg-card py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="h-10 gap-2 border-primary/20 px-4 text-primary hover:bg-primary/5 hover:text-primary"
        >
          <Download className="h-4 w-4" />
          Exportar JSON
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onClearAll}
          className="h-10 gap-2 border-border px-4 text-muted-foreground hover:text-foreground"
        >
          <Trash2 className="h-4 w-4" />
          Limpar tudo
        </Button>
      </div>

      {/* Results count */}
      {searchTerm.trim() && (
        <p className="text-xs text-muted-foreground">
          {filteredDraws.length} resultado{filteredDraws.length !== 1 ? "s" : ""} encontrado{filteredDraws.length !== 1 ? "s" : ""}
        </p>
      )}

      {/* Draw list */}
      <div className="space-y-3">
        {filteredDraws.map((draw) => (
          <DrawRecordCard
            key={draw.id}
            draw={draw}
            isExpanded={expandedId === draw.id}
            onToggle={() =>
              setExpandedId(expandedId === draw.id ? null : draw.id)
            }
            onDelete={() => onDeleteDraw(draw.id)}
          />
        ))}
      </div>

      {filteredDraws.length === 0 && searchTerm.trim() && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Search className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            Nenhum sorteio encontrado para &quot;{searchTerm}&quot;
          </p>
        </div>
      )}
    </div>
  )
}

function DrawRecordCard({
  draw,
  isExpanded,
  onToggle,
  onDelete,
}: {
  draw: DrawRecord
  isExpanded: boolean
  onToggle: () => void
  onDelete: () => void
}) {
  const date = new Date(draw.date)
  const formattedDate = date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
  const formattedTime = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Header */}
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/30"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Trophy className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-foreground truncate">
            {draw.name}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{formattedDate} as {formattedTime}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">
              <Trophy className="h-3 w-3" />
              {draw.winnersCount} vencedor{draw.winnersCount > 1 ? "es" : ""}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3" />
              {draw.totalParticipants} participantes
            </span>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />
        )}
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="border-t border-border px-5 py-4">
          {/* Filters info */}
          <div className="mb-4 flex flex-wrap gap-2">
            {draw.filters.removedDuplicates && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Filter className="h-3 w-3" />
                Sem duplicados
              </span>
            )}
            {draw.filters.commentFilter && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Filter className="h-3 w-3" />
                Filtro: &quot;{draw.filters.commentFilter}&quot;
              </span>
            )}
          </div>

          {/* Winners grid */}
          <div className="grid gap-2 sm:grid-cols-2">
            {draw.winners.map((w, i) => (
              <div
                key={`${draw.id}-w-${i}`}
                className="flex items-center gap-3 rounded-lg border border-accent/20 bg-accent/5 px-4 py-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent">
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

          {/* Delete button */}
          <div className="mt-4 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="gap-1.5 text-xs text-muted-foreground hover:text-accent"
            >
              <X className="h-3.5 w-3.5" />
              Remover sorteio
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
