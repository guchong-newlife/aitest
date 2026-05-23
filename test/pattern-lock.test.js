/**
 * PatternLock core logic unit tests.
 * Simulates path generation and validation without DOM.
 */

const COL = 3

function canJump(from, to, used) {
  const fx = from % COL, fy = Math.floor(from / COL)
  const tx = to % COL, ty = Math.floor(to / COL)
  const dx = tx - fx, dy = ty - fy

  if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return true

  if (dx % 2 === 0 && dy % 2 === 0) {
    const midX = fx + dx / 2
    const midY = fy + dy / 2
    const mid = midY * COL + midX
    return used.has(mid)
  }

  return true
}

function generatePath() {
  const path = []
  let current = Math.floor(Math.random() * 9)
  path.push(current)
  const length = 4 + Math.floor(Math.random() * 3)
  const used = new Set([current])

  while (path.length < length) {
    const candidates = []
    for (let next = 0; next < 9; next++) {
      if (used.has(next)) continue
      if (canJump(current, next, used)) {
        candidates.push(next)
      }
    }
    if (candidates.length === 0) break
    current = candidates[Math.floor(Math.random() * candidates.length)]
    path.push(current)
    used.add(current)
  }
  return path
}

function checkMatch(userPath, targetPath) {
  return (
    userPath.length === targetPath.length &&
    userPath.every((id, i) => id === targetPath[i])
  )
}

// ── Run tests ──

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    passed++
    console.log(`  PASS: ${name}`)
  } catch (e) {
    failed++
    console.log(`  FAIL: ${name} — ${e.message}`)
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed')
}

console.log('PatternLock Tests\n')

// 1. Path generation
test('generates path of 4-6 dots', () => {
  for (let i = 0; i < 100; i++) {
    const p = generatePath()
    assert(p.length >= 4 && p.length <= 6, `bad length: ${p.length}`)
  }
})

test('generated path has unique dots', () => {
  for (let i = 0; i < 100; i++) {
    const p = generatePath()
    assert(new Set(p).size === p.length, `duplicates: ${p}`)
  }
})

test('generated path respects adjacency rules', () => {
  for (let i = 0; i < 100; i++) {
    const p = generatePath()
    const used = new Set()
    for (let j = 0; j < p.length; j++) {
      if (j > 0) {
        assert(
          canJump(p[j - 1], p[j], used),
          `invalid jump from ${p[j - 1]} to ${p[j]} in ${p}`
        )
      }
      used.add(p[j])
    }
  }
})

test('generates varied paths, not always the same', () => {
  const paths = new Set()
  for (let i = 0; i < 50; i++) {
    paths.add(generatePath().join(','))
  }
  assert(paths.size > 10, `only ${paths.size} unique paths from 50 runs`)
})

// 2. canJump rules
test('adjacent horizontal: 0→1 is valid', () => {
  assert(canJump(0, 1, new Set()) === true)
})

test('adjacent vertical: 0→3 is valid', () => {
  assert(canJump(0, 3, new Set()) === true)
})

test('adjacent diagonal: 0→4 is valid', () => {
  assert(canJump(0, 4, new Set()) === true)
})

test('jump 0→2 blocked without middle', () => {
  assert(canJump(0, 2, new Set()) === false)
})

test('jump 0→2 allowed when middle (1) visited', () => {
  assert(canJump(0, 2, new Set([1])) === true)
})

test('jump 0→8 blocked without middle', () => {
  assert(canJump(0, 8, new Set()) === false)
})

test('jump 0→8 allowed when middle (4) visited', () => {
  assert(canJump(0, 8, new Set([4])) === true)
})

test('knight move 0→5 is valid', () => {
  assert(canJump(0, 5, new Set()) === true)
})

test('jump 2→6 blocked without middle', () => {
  assert(canJump(2, 6, new Set()) === false)
})

// 3. Match checking
test('exact match returns true', () => {
  assert(checkMatch([0, 4, 8, 5], [0, 4, 8, 5]) === true)
})

test('wrong order returns false', () => {
  assert(checkMatch([0, 4, 5, 8], [0, 4, 8, 5]) === false)
})

test('different length returns false', () => {
  assert(checkMatch([0, 4, 8], [0, 4, 8, 5]) === false)
})

test('different dots returns false', () => {
  assert(checkMatch([0, 1, 2, 3], [0, 4, 8, 5]) === false)
})

test('empty user path returns false', () => {
  assert(checkMatch([], [0, 4, 8, 5]) === false)
})

// console.log(`\n${passed} passed, ${failed} failed`)
