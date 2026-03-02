import Image from "next/image"

export function SorteadorHeader() {
  return (
    <header className="flex items-center justify-center gap-4 py-6">
      <Image
        src="/images/logo-sinsaude.png"
        alt="Logo Sinsaude"
        width={220}
        height={60}
        className="h-12 w-auto"
        priority
      />
      <div className="h-10 w-px bg-border" />
      <h1 className="text-2xl font-bold tracking-tight text-primary">
        Sorteador
      </h1>
    </header>
  )
}
