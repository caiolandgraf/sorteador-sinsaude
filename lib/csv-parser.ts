export interface Participant {
  username: string
  comentario: string
}

export function parseCSV(text: string): Participant[] {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []

  const participants: Participant[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    // Handle CSV with quoted fields
    let username = ''
    let comentario = ''

    if (line.includes('"')) {
      const match = line.match(/^([^,]+),(".*?"|[^,]*)$/)
      if (match) {
        username = match[1].trim()
        comentario = match[2].replace(/^"|"$/g, '').trim()
      }
    } else {
      const firstComma = line.indexOf(',')
      if (firstComma !== -1) {
        username = line.substring(0, firstComma).trim()
        comentario = line.substring(firstComma + 1).trim()
      }
    }

    if (username) {
      participants.push({ username, comentario })
    }
  }

  return participants
}

export function removeDuplicates(participants: Participant[]): Participant[] {
  const seen = new Set<string>()
  return participants.filter((p) => {
    const key = p.username.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function filterByComment(
  participants: Participant[],
  filterText: string
): Participant[] {
  if (!filterText.trim()) return participants
  const lower = filterText.toLowerCase()
  return participants.filter((p) =>
    p.comentario.toLowerCase().includes(lower)
  )
}
