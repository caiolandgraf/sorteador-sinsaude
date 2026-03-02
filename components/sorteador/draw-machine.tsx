"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { Shuffle, Trophy, RotateCcw, Users, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Participant } from "@/lib/csv-parser"

interface DrawMachineProps {
  participants: Participant[]
  previousWinners: Participant[]
  onWinnerSelected: (winner: Participant) => void
  onBatchWinnersSelected: (winners: Participant[]) => void
}

export function DrawMachine({
  participants,
  previousWinners,
  onWinnerSelected,
  onBatchWinnersSelected,
}: DrawMachineProps) {
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentDisplay, setCurrentDisplay] = useState<Participant | null>(null)
  const [batchWinners, setBatchWinners] = useState<Participant[]>([])
  const [drawCount, setDrawCount] = useState(1)
  const [currentRound, setCurrentRound] = useState(0)
  const [totalRounds, setTotalRounds] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const drawAbortedRef = useRef(false)

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
  }, [])

  useEffect(() => {
    return cleanup
  }, [cleanup])

  // Get available participants (exclude previous winners)
  const availableParticipants = participants.filter(
    (p) => !previousWinners.some((w) => w.username === p.username)
  )

  const maxDrawCount = Math.min(availableParticipants.length, 50)

  const animateSingleDraw = useCallback(
    (pool: Participant[]): Promise<Participant | null> => {
      return new Promise((resolve) => {
        if (pool.length === 0) {
          resolve(null)
          return
        }

        let speed = 50
        let elapsed = 0
        const totalDuration = drawCount > 1 ? 2500 : 4000

        const animate = () => {
          intervalRef.current = setInterval(() => {
            if (drawAbortedRef.current) {
              if (intervalRef.current) clearInterval(intervalRef.current)
              resolve(null)
              return
            }

            const randomIndex = Math.floor(Math.random() * pool.length)
            setCurrentDisplay(pool[randomIndex])
            elapsed += speed

            if (elapsed >= totalDuration) {
              if (intervalRef.current) clearInterval(intervalRef.current)

              const winnerIndex = Math.floor(Math.random() * pool.length)
              const selectedWinner = pool[winnerIndex]
              setCurrentDisplay(selectedWinner)
              resolve(selectedWinner)
              return
            }

            if (elapsed > totalDuration * 0.6) {
              if (intervalRef.current) clearInterval(intervalRef.current)
              speed = Math.min(speed + 40, 500)
              animate()
            }
          }, speed)
        }

        animate()
      })
    },
    [drawCount]
  )

  const startDraw = useCallback(async () => {
    if (availableParticipants.length === 0) return

    cleanup()
    drawAbortedRef.current = false
    setIsDrawing(true)
    setBatchWinners([])

    const count = Math.min(drawCount, availableParticipants.length)
    setTotalRounds(count)

    let pool = [...availableParticipants]
    const newWinners: Participant[] = []

    for (let i = 0; i < count; i++) {
      if (drawAbortedRef.current) break

      setCurrentRound(i + 1)

      const winner = await animateSingleDraw(pool)

      if (!winner || drawAbortedRef.current) break

      newWinners.push(winner)
      setBatchWinners([...newWinners])
      onWinnerSelected(winner)

      // Remove winner from pool
      pool = pool.filter((p) => p.username !== winner.username)

      // Brief pause between draws (if not last)
      if (i < count - 1) {
        await new Promise<void>((resolve) => {
          timeoutRef.current = setTimeout(resolve, 800)
        })
      }
    }

    setIsDrawing(false)
    if (newWinners.length > 0) {
      onBatchWinnersSelected(newWinners)
    }
  }, [availableParticipants, drawCount, animateSingleDraw, onWinnerSelected, onBatchWinnersSelected, cleanup])

  const reset = useCallback(() => {
    cleanup()
    drawAbortedRef.current = true
    setBatchWinners([])
    setCurrentDisplay(null)
    setIsDrawing(false)
    setCurrentRound(0)
    setTotalRounds(0)
  }, [cleanup])

  const lastWinner = batchWinners.length > 0 ? batchWinners[batchWinners.length - 1] : null
  const isFinished = !isDrawing && batchWinners.length > 0

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Winner quantity selector */}
      <div className="flex w-full items-center justify-center gap-4 rounded-xl border bg-muted/40 px-5 py-4">
        <Users className="h-5 w-5 text-primary" />
        <span className="text-sm font-medium text-foreground">
          Quantidade de sorteados:
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 border-primary/20"
            onClick={() => setDrawCount(Math.max(1, drawCount - 1))}
            disabled={isDrawing || drawCount <= 1}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <input
            type="number"
            min={1}
            max={maxDrawCount}
            value={drawCount}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10)
              if (!isNaN(val) && val >= 1 && val <= maxDrawCount) {
                setDrawCount(val)
              }
            }}
            disabled={isDrawing}
            className="h-8 w-16 rounded-md border border-primary/20 bg-card text-center text-sm font-bold text-foreground outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
          />
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 border-primary/20"
            onClick={() => setDrawCount(Math.min(maxDrawCount, drawCount + 1))}
            disabled={isDrawing || drawCount >= maxDrawCount}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        {maxDrawCount > 0 && (
          <span className="text-xs text-muted-foreground">
            (max: {maxDrawCount})
          </span>
        )}
      </div>

      {/* Display area */}
      <div className="relative w-full">
        <div
          className={`relative flex min-h-[200px] flex-col items-center justify-center rounded-2xl border-2 px-6 py-8 transition-all ${
            isFinished
              ? "border-accent/50 bg-accent/5"
              : isDrawing
              ? "border-primary/50 bg-primary/5"
              : "border-border bg-card"
          }`}
        >
          {/* Progress indicator for multi-draw */}
          {isDrawing && totalRounds > 1 && (
            <div className="absolute top-4 right-4 rounded-full bg-primary/10 px-3 py-1">
              <p className="text-xs font-semibold text-primary">
                {currentRound} / {totalRounds}
              </p>
            </div>
          )}

          {!currentDisplay && !isDrawing && batchWinners.length === 0 && (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Shuffle className="h-7 w-7 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">
                Clique em &quot;Sortear&quot; para iniciar
              </p>
              {availableParticipants.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {availableParticipants.length} participantes disponiveis
                </p>
              )}
            </div>
          )}

          {/* During drawing - show current name */}
          {isDrawing && currentDisplay && (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="animate-pulse transition-transform">
                <p className="text-2xl font-bold text-primary">
                  @{currentDisplay.username}
                </p>
              </div>
              <p className="max-w-sm text-sm text-muted-foreground">
                {currentDisplay.comentario}
              </p>
            </div>
          )}

          {/* Finished - show results */}
          {isFinished && (
            <div className="flex w-full flex-col items-center gap-4">
              {batchWinners.length === 1 ? (
                /* Single winner display */
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/15">
                    <Trophy className="h-7 w-7 text-accent" />
                  </div>
                  <p className="text-2xl font-bold text-accent">
                    @{lastWinner?.username}
                  </p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    {lastWinner?.comentario}
                  </p>
                  <div className="rounded-full bg-accent/10 px-4 py-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">
                      Vencedor!
                    </p>
                  </div>
                </div>
              ) : (
                /* Multiple winners display */
                <div className="flex w-full flex-col items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-accent" />
                    <p className="text-lg font-bold text-accent">
                      {batchWinners.length} Vencedores Sorteados!
                    </p>
                  </div>
                  <div className="grid w-full max-w-lg gap-2">
                    {batchWinners.map((w, i) => (
                      <div
                        key={`batch-${i}`}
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
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {isFinished ? (
          <>
            <Button
              onClick={reset}
              variant="outline"
              className="gap-2 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary"
            >
              <RotateCcw className="h-4 w-4" />
              Novo Sorteio
            </Button>
            <Button
              onClick={() => {
                reset()
                setTimeout(startDraw, 100)
              }}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Shuffle className="h-4 w-4" />
              Sortear Novamente
            </Button>
          </>
        ) : (
          <Button
            onClick={startDraw}
            disabled={isDrawing || availableParticipants.length === 0}
            size="lg"
            className="gap-2 bg-primary px-10 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isDrawing ? (
              <>
                <Shuffle className="h-5 w-5 animate-spin" />
                Sorteando {totalRounds > 1 ? `(${currentRound}/${totalRounds})` : ""}...
              </>
            ) : (
              <>
                <Shuffle className="h-5 w-5" />
                Sortear {drawCount > 1 ? `${drawCount} pessoas` : ""}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
