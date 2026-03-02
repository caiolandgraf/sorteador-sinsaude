"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import { SorteadorHeader } from "@/components/sorteador/header"
import { CsvUpload } from "@/components/sorteador/csv-upload"
import { FilterControls } from "@/components/sorteador/filter-controls"
import { ParticipantsList } from "@/components/sorteador/participants-list"
import { DrawMachine } from "@/components/sorteador/draw-machine"
import { WinnersHistory } from "@/components/sorteador/winners-history"
import { DrawHistoryPanel } from "@/components/sorteador/draw-history-panel"
import { Confetti } from "@/components/sorteador/confetti"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  parseCSV,
  removeDuplicates as removeDuplicatesFn,
  filterByComment,
  type Participant,
} from "@/lib/csv-parser"
import {
  loadHistory,
  addDraw,
  deleteDraw,
  clearHistory,
  generateId,
  type DrawHistory,
} from "@/lib/draw-history"
import { Pencil, Shuffle, History } from "lucide-react"

const DEFAULT_CSV = `username,comentario
alessandra.neris,EU QUERO - Hoftalon
carlaroratho,Eu quero hospital \u2764\ufe0f
ajaquecamargo,Eu quero - Cl\u00ednica Psicomedtran Londrina
thawanaghisleri,Eu quero -hospital evang\u00e9lico londrina
julianaborgesdefreitas,EU QUERO - Hospital do Cora\u00e7\u00e3o de
cintiap609,Eu quero - hospital Evang\u00e9lico
glaucia_faria_andrade,Eu quero... cl\u00ednica prohabilitar
cintia.elena.39,"Eu quero, Hospital do Cora\u00e7\u00e3o Bela Su\u00ed\u00e7a"
josiana1985,Eu quero-Santa Casa de Londrina
isaabelaagoncalveszanin,EU QUERO - Hospital Evang\u00e9lico de Londrina
naylaamartins,Eu quero - Hospital Evang\u00e9lico de Londrina
andressa.tca,Eu quero -hospital evang\u00e9lico de londrina
alinelamariodarosa,Eu quero Hospital do Cora\u00e7\u00e3o \u2764\ufe0f
simonemyazawa,Eu quero - Abakids
okodazana,Eu quero_ abakids
llais_fernanda,Eu quero \u2764\ufe0f hospital do cora\u00e7\u00e3o Bela Su\u00ed\u00e7a
larilalalima,Eu quero - consult\u00f3rio de Evander Moraes Botura
andreatravassos_25,Eu quero- Hospital Evang\u00e9lico de Londrina
thaisclima0,Eu quero - Hospital Gastroclinica
oikobayashi,Eu quero! - Hospital Evang\u00e9lico de Londrina
janeoliveira306,Eu quero Hospital do Cora\u00e7\u00e3o Bela Su\u00ed\u00e7a
ju_amorim_vicentini,Eu quero consult\u00f3rio Dra Maria L\u00facia Picasso
lucia.faria.9421,Eu quero santa casa Londrina
cordeiiro.bea,Eu quero - hospital Evang\u00e9lico
vall_jp,Eu quero clinica Londo Med
rosianepj,"Eu quero, hospital do c\u00e2ncer"
marcondescaarol,Eu quero - Cl\u00ednica Yamamoto
_pamelamelina,Eu quero hospital do cora\u00e7\u00e3o Bella Su\u00ed\u00e7a
gepaulalemes,Eu quero clinica da mente
helciizzardi,Eu quero- Santa Casa de Londrina
daizaverussa,Eu quero. Abakids
larissa_salete,Eu quero - Hospital Evang\u00e9lico de Londrina
alvess.luana,Eu quero - Abakids
katia.rosa.718,Eu quero hospital Evang\u00e9lico
neuzeli_mendes,Eu quero - @hospitalgastroclinica
renatapaiano3,Eu quero - iscal
brunaalcantaraamor,Eu quero hospital Santa casa de Camb\u00e9
_barbarabsouza,Eu quero - Hospital Evang\u00e9lico de Londrina
miryellen.tena,Eu quero -Hospital Gastroclinica
denisemonteiro5322,Eu quero - hospital evang\u00e9lico de Londrina
mauriani,EU QUERO - Hospital Evangelico de Londrina \u2764\ufe0f
aandressa.gomes,"Eu quero, hospital do cora\u00e7\u00e3o"
pawla_mello,EU QUERO - Dr Luiz Fernando Tibery Queiroz @dr.luiztibery
glendha_durans,Eu quero- hospital evang\u00e9lico de Londrina
eu.talitasantos_ofc,Eu quero \u2764\ufe0f Hospital do Cora\u00e7\u00e3o Bela Su\u00ed\u00e7a \ud83d\ude0d
danyaralopes,Eu quero @helondrina
fernanda_alves2609,Eu querooooo hospital evang\u00e9lica de Londrina
nete.silva.1004,Eu quero @Santa Casa
angelicaeavon,Eu quero instituto mulher
jehmouraoliveira,Eu quero \ud83d\ude0dhospital do cora\u00e7\u00e3o bela Su\u00edca
jessicamayara_9,Eu quero hospital do cora\u00e7\u00e3o
gioooows,EU QUERO - Hospital Evang\u00e9lico de Londrina
meslduda,Eu quero - Abakids
caroline_gaion,EU QUERO - Hospital Evang\u00e9lico De Londrina
saandraacampos,Eu quero. Hospital Evang\u00e9lico de Londrina
iracicdeirade,Eu quero hospital evang\u00e9lico
el.isangela3075,EU QUERO - hospital Evangelico de Londrina
luana_santos1897,Eu quero - santa casa de Londrina
ana_saranz,Eu quero- Hospital evang\u00e9lico
cleide.moreira.505523,Eu quero .hospital Santa casa de londrina \u2764\ufe0f
nath_augustaa,Eu quero - Hospital Evang\u00e9lico
keite1405,Eu querooooo.... Hospital do cora\u00e7\u00e3o \u2764\ufe0f
francieli.carla.1,Eu quero - Hospital Evang\u00e9lico
carinasouzapacheco,Eu quero Hospital Evangelico Londrina
karina.amador.773,Eu quero hospital do c\u00e2ncer
danieli.aparecida,EU QUERO- HOSPITAL DO CORA\u00c7\u00c3O.
emilohana,EU QUERO \ud83d\udc90 - hospital do cora\u00e7\u00e3o Bela su\u00ed\u00e7a
caahhcristinaa,Eu quero- clinica Genesis
jessyka.rosa,"EU QUERO , Aebel - Hospital evang\u00e9lico de Londrina"
ivonealho,Eu quero- Hospital Evang\u00e9lico londrina
bassoelianasoares,@bassoelianasoares eu quero hospital do cora\u00e7\u00e3o bela Su\u00ed\u00e7a
tafnis.bueno,Eu quero - abakids
simone_miranda05,"Eu quero, lacep psic\u00f3loga"
silmara.ferreir,Eu quero -abakids
mellinemoralles,eu quero - Hospital Evang\u00e9lico de Londrina`

export default function SorteadorPage() {
  const [rawData, setRawData] = useState("")
  const [shouldRemoveDuplicates, setShouldRemoveDuplicates] = useState(true)
  const [commentFilter, setCommentFilter] = useState("")
  const [winners, setWinners] = useState<Participant[]>([])
  const [currentWinner, setCurrentWinner] = useState<Participant | null>(null)
  const [hasLoadedDefault, setHasLoadedDefault] = useState(false)
  const [drawName, setDrawName] = useState("")
  const [drawHistory, setDrawHistory] = useState<DrawHistory>({ draws: [] })
  const [showConfetti, setShowConfetti] = useState(false)

  // Load history on mount
  useEffect(() => {
    setDrawHistory(loadHistory())
  }, [])

  const allParticipants = useMemo(() => {
    if (!rawData) return []
    return parseCSV(rawData)
  }, [rawData])

  const duplicateCount = useMemo(() => {
    if (allParticipants.length === 0) return 0
    const unique = removeDuplicatesFn(allParticipants)
    return allParticipants.length - unique.length
  }, [allParticipants])

  const filteredParticipants = useMemo(() => {
    let result = allParticipants
    if (shouldRemoveDuplicates) {
      result = removeDuplicatesFn(result)
    }
    if (commentFilter.trim()) {
      result = filterByComment(result, commentFilter)
    }
    return result
  }, [allParticipants, shouldRemoveDuplicates, commentFilter])

  const handleDataLoaded = useCallback((text: string) => {
    if (text === "") {
      setRawData("")
      setWinners([])
      setCurrentWinner(null)
      setHasLoadedDefault(false)
      return
    }
    setRawData(text)
    setWinners([])
    setCurrentWinner(null)
  }, [])

  const handleLoadDefault = useCallback(() => {
    setRawData(DEFAULT_CSV)
    setHasLoadedDefault(true)
    setWinners([])
    setCurrentWinner(null)
  }, [])

  const handleWinnerSelected = useCallback((winner: Participant) => {
    setCurrentWinner(winner)
  }, [])

  const handleBatchWinnersSelected = useCallback(
    (newWinners: Participant[]) => {
      setWinners((prev) => [...prev, ...newWinners])

      // Trigger confetti
      setShowConfetti(false)
      // Use microtask to reset then set
      setTimeout(() => setShowConfetti(true), 10)

      // Save to history
      const name =
        drawName.trim() ||
        `Sorteio ${new Date().toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}`

      const record = {
        id: generateId(),
        name,
        date: new Date().toISOString(),
        winnersCount: newWinners.length,
        winners: newWinners,
        totalParticipants: filteredParticipants.length,
        filters: {
          removedDuplicates: shouldRemoveDuplicates,
          commentFilter,
        },
      }

      const updated = addDraw(record)
      setDrawHistory(updated)
    },
    [drawName, filteredParticipants.length, shouldRemoveDuplicates, commentFilter]
  )

  const handleDeleteDraw = useCallback((id: string) => {
    const updated = deleteDraw(id)
    setDrawHistory(updated)
  }, [])

  const handleClearHistory = useCallback(() => {
    const updated = clearHistory()
    setDrawHistory(updated)
  }, [])

  const hasData = rawData.length > 0

  return (
    <main className="min-h-screen bg-background">
      {/* Confetti overlay */}
      <Confetti active={showConfetti} duration={4000} />

      <div className="mx-auto max-w-6xl px-4 pb-12">
        <SorteadorHeader />

        {/* Top accent line */}
        <div className="mb-6 flex items-center gap-2">
          <div className="h-1 w-10 rounded-full bg-primary" />
          <div className="h-1 w-3 rounded-full bg-accent" />
          <div className="h-1 flex-1 rounded-full bg-border" />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sorteio" className="w-full">
          <TabsList className="mb-6 w-full max-w-sm">
            <TabsTrigger value="sorteio" className="gap-2">
              <Shuffle className="h-4 w-4" />
              Sorteio
            </TabsTrigger>
            <TabsTrigger value="historico" className="gap-2">
              <History className="h-4 w-4" />
              Historico
              {drawHistory.draws.length > 0 && (
                <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/15 px-1.5 text-[10px] font-bold text-primary">
                  {drawHistory.draws.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ========== SORTEIO TAB ========== */}
          <TabsContent value="sorteio">
            <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
              {/* Left sidebar */}
              <div className="space-y-6">
                {/* Upload section */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                  <h2 className="mb-4 text-sm font-semibold text-foreground">
                    Lista de Participantes
                  </h2>
                  <CsvUpload onDataLoaded={handleDataLoaded} hasData={hasData} />
                  {!hasData && !hasLoadedDefault && (
                    <button
                      onClick={handleLoadDefault}
                      className="mt-3 w-full rounded-lg bg-primary/5 px-4 py-2.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                    >
                      Carregar lista padrao do Sinsaude
                    </button>
                  )}
                </div>

                {/* Filters */}
                {hasData && (
                  <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <FilterControls
                      removeDuplicates={shouldRemoveDuplicates}
                      onRemoveDuplicatesChange={setShouldRemoveDuplicates}
                      commentFilter={commentFilter}
                      onCommentFilterChange={setCommentFilter}
                      totalCount={allParticipants.length}
                      filteredCount={filteredParticipants.length}
                      duplicateCount={duplicateCount}
                    />
                  </div>
                )}

                {/* Current draw winners */}
                {winners.length > 0 && (
                  <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <WinnersHistory
                      winners={winners}
                      onClear={() => setWinners([])}
                    />
                  </div>
                )}
              </div>

              {/* Main content area */}
              <div className="space-y-6">
                {/* Draw name input */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Pencil className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <label
                        htmlFor="draw-name"
                        className="mb-1 block text-xs font-medium text-muted-foreground"
                      >
                        Nome do Sorteio
                      </label>
                      <input
                        id="draw-name"
                        type="text"
                        placeholder="Ex: Sorteio Instagram Janeiro 2026"
                        value={drawName}
                        onChange={(e) => setDrawName(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                  </div>
                </div>

                {/* Draw machine */}
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                  <DrawMachine
                    participants={filteredParticipants}
                    previousWinners={winners}
                    onWinnerSelected={handleWinnerSelected}
                    onBatchWinnersSelected={handleBatchWinnersSelected}
                  />
                </div>

                {/* Participants list */}
                {hasData && (
                  <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-foreground">
                        Participantes ({filteredParticipants.length})
                      </h2>
                    </div>
                    <ParticipantsList
                      participants={filteredParticipants}
                      highlightedUsername={currentWinner?.username}
                    />
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ========== HISTORICO TAB ========== */}
          <TabsContent value="historico">
            <DrawHistoryPanel
              history={drawHistory}
              onDeleteDraw={handleDeleteDraw}
              onClearAll={handleClearHistory}
            />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <div className="h-1 w-1 rounded-full bg-accent" />
          Sorteador Sinsaude
          <div className="h-1 w-1 rounded-full bg-primary" />
        </footer>
      </div>
    </main>
  )
}
