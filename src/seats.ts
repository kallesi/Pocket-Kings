export const maxHumans = 9
export const maxBots = 9
export const maxSeats = maxBots + 1

export const botNames = [
  'Goblin',
  'Gigachad',
  'Doomer',
  'Rookie',
  'Ace',
  'Boss',
  'Shark',
  'Lucky',
  'Bandit',
]
export function nextBotName(names: string[]) {
  return botNames.find((name) => !names.includes(name)) ?? 'Bot ' + names.length
}
