// AssemblyScript. Cards are suit * 13 + rank, with deuce at bit 0.
// Slots 0–1 hold our cards, 2–6 the board, then simulated opponents.
const cards = memory.data(25)
const deck = memory.data(52)
export function setCard(slot: i32, card: i32): void {
  store<u8>(cards + slot, card)
}
function straight(mask: i32): i32 {
  const run = mask & (mask >> 1) & (mask >> 2) & (mask >> 3) & (mask >> 4)
  if (run) return 1 << (31 - clz(run) + 4)
  return (mask & 0x100f) == 0x100f ? 8 : 0
}
function highest(mask: i32): i32 {
  return mask ? 1 << (31 - clz(mask)) : 0
}
function top(mask: i32, n: i32): i32 {
  while (popcnt(mask) > n) mask &= mask - 1
  return mask
}
// Two 13-bit masks compare the primary combination and the remaining kickers.
export function evaluate(pair: i32): i32 {
  return evaluateCards(pair, 7)
}
export function evaluateCards(pair: i32, count: i32): i32 {
  let a = 0,
    b = 0,
    c = 0,
    d = 0
  for (let i = 0; i < count; i++) {
    const card = i32(load<u8>(cards + (i < 2 ? pair + i : i)))
    const bit = 1 << (card % 13)
    if (card < 13) a |= bit
    else if (card < 26) b |= bit
    else if (card < 39) c |= bit
    else d |= bit
  }
  const flush = popcnt(a) >= 5 ? a : popcnt(b) >= 5 ? b : popcnt(c) >= 5 ? c : popcnt(d) >= 5 ? d : 0
  if (flush && straight(flush)) return (8 << 26) | straight(flush)
  const ranks = a | b | c | d,
    quads = a & b & c & d
  if (quads) return (7 << 26) | (quads << 13) | highest(ranks ^ quads)
  const pairs = (a & b) | (c & d) | ((a | b) & (c | d))
  const trips = (a & b & (c | d)) | (c & d & (a | b))
  const three = trips ? highest(trips) : 0
  if (three && pairs ^ three) return (6 << 26) | (three << 13) | highest(pairs ^ three)
  if (flush) return (5 << 26) | top(flush, 5)
  const run = straight(ranks)
  if (run) return (4 << 26) | run
  if (three) return (3 << 26) | (three << 13) | top(ranks ^ three, 2)
  if (popcnt(pairs) >= 2) {
    const two = top(pairs, 2)
    return (2 << 26) | (two << 13) | highest(ranks ^ two)
  }
  if (pairs) return (1 << 26) | (pairs << 13) | top(ranks ^ pairs, 3)
  return top(ranks, 5)
}

export function simulate(known: i32, opponents: i32, samples: i32, seed: u32): f64 {
  let size = 0
  for (let i = 0; i < 52; i++) {
    let j = 0
    while (j < known && load<u8>(cards + j) != i) j++
    if (j == known) store<u8>(deck + size++, i)
  }
  let wins: f64 = 0
  const stop = 7 + 2 * opponents
  for (let trial = 0; trial < samples; trial++) {
    // Partial Fisher-Yates on a private scratch deck, never the game's deck.
    for (let i = known; i < stop; i++) {
      seed ^= seed << 13
      seed ^= seed >> 17
      seed ^= seed << 5
      const j = i - known,
        k = j + i32(seed % u32(size - j))
      const pick = load<u8>(deck + k)
      store<u8>(deck + k, load<u8>(deck + j))
      store<u8>(deck + j, pick)
      setCard(i, pick)
    }
    const mine = evaluate(0)
    let split = 1
    for (let j = 7; j < stop; j += 2) {
      const other = evaluate(j)
      if (other > mine) {
        split = 0
        break
      }
      if (other == mine) split++
    }
    if (split) wins += 1.0 / f64(split)
  }
  return wins / f64(samples)
}
