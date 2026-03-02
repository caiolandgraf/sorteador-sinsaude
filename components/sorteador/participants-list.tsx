"use client"

import { User, MessageSquare } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Participant } from "@/lib/csv-parser"

interface ParticipantsListProps {
  participants: Participant[]
  highlightedUsername?: string
}

export function ParticipantsList({
  participants,
  highlightedUsername,
}: ParticipantsListProps) {
  if (participants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <User className="h-10 w-10 text-muted-foreground/40" />
        <p className="mt-3 text-sm text-muted-foreground">
          Nenhum participante encontrado
        </p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[340px] pr-3">
      <div className="space-y-1.5">
        {participants.map((p, i) => {
          const isHighlighted =
            highlightedUsername &&
            p.username.toLowerCase() === highlightedUsername.toLowerCase()
          return (
            <div
              key={`${p.username}-${i}`}
              className={`flex items-start gap-3 rounded-lg px-3 py-2.5 transition-all ${
                isHighlighted
                  ? "bg-primary text-primary-foreground ring-2 ring-primary"
                  : "bg-muted/50 hover:bg-muted"
              }`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isHighlighted
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {i + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-semibold truncate ${
                    isHighlighted ? "text-primary-foreground" : "text-foreground"
                  }`}
                >
                  @{p.username}
                </p>
                <p
                  className={`mt-0.5 text-xs truncate flex items-center gap-1 ${
                    isHighlighted
                      ? "text-primary-foreground/70"
                      : "text-muted-foreground"
                  }`}
                >
                  <MessageSquare className="h-3 w-3 shrink-0" />
                  {p.comentario}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </ScrollArea>
  )
}
