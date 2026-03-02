"use client"

import { Search, Users, Filter } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface FilterControlsProps {
  removeDuplicates: boolean
  onRemoveDuplicatesChange: (value: boolean) => void
  commentFilter: string
  onCommentFilterChange: (value: string) => void
  totalCount: number
  filteredCount: number
  duplicateCount: number
}

export function FilterControls({
  removeDuplicates,
  onRemoveDuplicatesChange,
  commentFilter,
  onCommentFilterChange,
  totalCount,
  filteredCount,
  duplicateCount,
}: FilterControlsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Filter className="h-4 w-4 text-primary" />
        Filtros
      </div>

      <div className="flex items-center justify-between rounded-lg border bg-card px-4 py-3">
        <div className="flex items-center gap-3">
          <Users className="h-4 w-4 text-primary" />
          <Label
            htmlFor="remove-duplicates"
            className="text-sm font-medium text-foreground cursor-pointer"
          >
            Remover duplicados
          </Label>
          {duplicateCount > 0 && (
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
              {duplicateCount} duplicado{duplicateCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <Switch
          id="remove-duplicates"
          checked={removeDuplicates}
          onCheckedChange={onRemoveDuplicatesChange}
        />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Filtrar por texto no comentario..."
          value={commentFilter}
          onChange={(e) => onCommentFilterChange(e.target.value)}
          className="pl-10 bg-card"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg bg-primary/5 px-4 py-2.5">
        <span className="text-xs text-muted-foreground">Total na lista</span>
        <span className="text-sm font-bold text-primary">{totalCount}</span>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-primary/5 px-4 py-2.5">
        <span className="text-xs text-muted-foreground">
          Participantes validos
        </span>
        <span className="text-sm font-bold text-primary">{filteredCount}</span>
      </div>
    </div>
  )
}
