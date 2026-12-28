export type Blinds = Readonly<{ small: number; big: number }>
export const defaultBlinds: Blinds = { small: 1, big: 2 }
export const defaultBuyIn = 200
export const maxBlind = 1_000_000
export function validBlinds(value: unknown): value is Blinds {
  if (!value || typeof value !== 'object' || !('small' in value) || !('big' in value)) return false
  const { small, big } = value
  return (
    typeof small === 'number' &&
    typeof big === 'number' &&
    Number.isSafeInteger(small) &&
    Number.isSafeInteger(big) &&
    small > 0 &&
    big > small &&
    big <= maxBlind
  )
}
export function readBlinds(): Blinds {
  try {
    const saved = JSON.parse(localStorage.getItem('pocket-kings.blinds'))
    if (validBlinds(saved)) return saved
  } catch {}
  return defaultBlinds
}
export function saveBlinds(blinds: Blinds) {
  if (!validBlinds(blinds)) return false
  try {
    localStorage.setItem('pocket-kings.blinds', JSON.stringify(blinds))
    return true
  } catch {
    return false
  }
}
