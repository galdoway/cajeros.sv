type ScheduleResult = {
  isOpen: boolean | null
  label: string
}

const DAY_MAP: Record<string, number[]> = {
  L: [1],
  M: [2],
  X: [3],
  J: [4],
  V: [5],
  S: [6],
  D: [0],
  "L-V": [1, 2, 3, 4, 5],
  "L-S": [1, 2, 3, 4, 5, 6],
  "L-D": [0, 1, 2, 3, 4, 5, 6],
}

function parseTime(str: string): number | null {
  const trimmed = str.trim().toLowerCase()

  const ampm = trimmed.match(/^(\d{1,2})\s*(am|pm)$/)
  if (ampm) {
    let h = parseInt(ampm[1], 10)
    if (ampm[2] === "pm" && h !== 12) h += 12
    if (ampm[2] === "am" && h === 12) h = 0
    return h * 100
  }

  const hm = trimmed.match(/^(\d{1,2}):(\d{2})$/)
  if (hm) {
    return parseInt(hm[1], 10) * 100 + parseInt(hm[2], 10)
  }

  return null
}

function isInTimeRange(
  now: Date,
  days: number[],
  openTime: number,
  closeTime: number,
): boolean {
  const currentDay = now.getDay()
  if (!days.includes(currentDay)) return false
  const currentTime = now.getHours() * 100 + now.getMinutes()
  return currentTime >= openTime && currentTime < closeTime
}

export function parseSchedule(schedule: string): ScheduleResult {
  if (!schedule || schedule.trim() === "") {
    return { isOpen: null, label: "" }
  }

  const s = schedule.trim()

  if (s === "24h" || s === "24/7") {
    return { isOpen: true, label: "Abierto 24h" }
  }

  const now = new Date()
  const segments = s.split("|").map((seg) => seg.trim())

  for (const segment of segments) {
    const match = segment.match(/^([A-Z](?:-[A-Z])?)[\s]+(\S+)-(\S+)$/)
    if (!match) continue

    const days = DAY_MAP[match[1]]
    if (!days) continue

    const openTime = parseTime(match[2])
    const closeTime = parseTime(match[3])
    if (openTime === null || closeTime === null) continue

    if (isInTimeRange(now, days, openTime, closeTime)) {
      return { isOpen: true, label: `Abierto · cierra ${match[3]}` }
    }
  }

  if (segments.some((seg) => seg.match(/^[A-Z]/))) {
    return { isOpen: false, label: "Cerrado" }
  }

  return { isOpen: null, label: s }
}
