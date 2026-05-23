<!--
  图案锁验证组件 —— Canvas 实现，仿 Android 手势密码。

  ── 界面构成 ──
  - 上方: 80×80 缩小预览 (targetCanvas)，显示目标路径及序号
  - 下方: 200×200 绘制区 (drawCanvas)，用户左键拖拽连线

  ── 交互流程 ──
  onMounted → generatePath() → drawTargetPreview() → draw()
  mousedown (button===0) → 命中起点 → drawing=true
  mousemove → 命中后续点 → canJump 校验 → userPath 追加 → draw()
  mouseup   → onEnd(): 对比 userPath 与 targetPath
    ├─ 匹配: state='success', 500ms 后 emit('match')
    └─ 不匹配: state='failure', 800ms 后 generatePath() 刷新, emit('fail')

  ── canJump 规则 (Android 手势) ──
  - 相邻 (dx≤1 && dy≤1): 总是合法
  - 间隔 1 点 (dx%2===0 && dy%2===0): 中间点必须已访问
  - 马步 (如 0→5): 总是合法

  ── 暴露方法 ──
  getTargetPath() → number[]  查询当前目标路径（测试用）
  reset()                     重置为新路径

  @emits match - 用户绘制的路径与目标完全匹配
  @emits fail  - 不匹配，内部已自动刷新目标路径
-->
<template>
  <div class="pattern-lock" :class="{ success: state === 'success', failure: state === 'failure' }">
    <p class="prompt">
      <template v-if="state === 'success'">验证通过</template>
      <template v-else-if="state === 'failure'">图案不匹配，请重试</template>
      <template v-else>请绘制下方图案以验证</template>
    </p>

    <canvas
      ref="targetCanvas"
      width="100"
      height="100"
      class="target-canvas"
    ></canvas>

    <canvas
      ref="drawCanvas"
      width="200"
      height="200"
      class="draw-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onEnd"
      @mouseleave="onEnd"
      @touchstart.prevent="onTouchStart"
      @touchmove.prevent="onTouchMove"
      @touchend.prevent="onEnd"
    ></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const emit = defineEmits(['match', 'fail'])

// ── 绘制区坐标 (200×200 Canvas) ──
const CANVAS_SIZE = 200
const COL = 3
const MARGIN = 40
const SPACING = (CANVAS_SIZE - MARGIN * 2) / (COL - 1) // 60

/** 位点坐标: [ (40,40), (100,40), (160,40), (40,100), ... ] */
const dots = Array.from({ length: 9 }, (_, i) => ({
  id: i,
  x: MARGIN + (i % COL) * SPACING,
  y: MARGIN + Math.floor(i / COL) * SPACING,
}))

// ── 预览区坐标 (100×100 Canvas) ──
const TARGET_SIZE = 100
const T_MARGIN = 20
const T_SPACING = (TARGET_SIZE - T_MARGIN * 2) / (COL - 1)

const targetDots = Array.from({ length: 9 }, (_, i) => ({
  id: i,
  x: T_MARGIN + (i % COL) * T_SPACING,
  y: T_MARGIN + Math.floor(i / COL) * T_SPACING,
}))

// ── 响应式状态 ──
const targetCanvas = ref(null)
const drawCanvas = ref(null)
/** 'idle' | 'drawing' | 'success' | 'failure' */
const state = ref('idle')
/** 目标路径: 如 [0, 4, 8, 5] */
const targetPath = ref([])
/** 用户当前绘制路径 */
const userPath = ref([])
const drawing = ref(false)
const cursorPos = ref(null)
const dotRadius = 14
const hitRadius = 22

// ══════════════════════════════════════════════
// 路径生成 & 规则
// ══════════════════════════════════════════════

/**
 * 随机生成 4~6 个不重复位点的路径，遵守 canJump 邻接规则。
 * 生成后自动调用 drawTargetPreview() 更新预览。
 */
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
      if (canJump(current, next, used)) candidates.push(next)
    }
    if (candidates.length === 0) break
    current = candidates[Math.floor(Math.random() * candidates.length)]
    path.push(current)
    used.add(current)
  }
  targetPath.value = path
  drawTargetPreview()
}

/**
 * 判断 from → to 是否满足击剑邻接规则。
 * @param {number} from - 起点 dot id
 * @param {number} to   - 目标 dot id
 * @param {Set<number>} used - 已访问的 dot id 集合
 * @returns {boolean}
 */
function canJump(from, to, used) {
  const fx = from % COL, fy = Math.floor(from / COL)
  const tx = to % COL, ty = Math.floor(to / COL)
  const dx = tx - fx, dy = ty - fy

  if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return true

  // 水平/垂直/对角跨 1 个点 → 中间点必须已访问
  if (dx % 2 === 0 && dy % 2 === 0) {
    const midX = fx + dx / 2
    const midY = fy + dy / 2
    const mid = midY * COL + midX
    return used.has(mid)
  }
  return true
}

// ══════════════════════════════════════════════
// Canvas 绘制
// ══════════════════════════════════════════════

/** 绘制上方 100×100 目标预览 (底点 + 路径线 + 高亮序号点) */
function drawTargetPreview() {
  const cvs = targetCanvas.value
  if (!cvs) return
  const ctx = cvs.getContext('2d')
  ctx.clearRect(0, 0, TARGET_SIZE, TARGET_SIZE)

  // 底点
  for (const d of targetDots) {
    ctx.beginPath()
    ctx.arc(d.x, d.y, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#e8edf5'
    ctx.fill()
    ctx.strokeStyle = '#b0bec5'
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // 路径线
  if (targetPath.value.length > 1) {
    ctx.beginPath()
    ctx.strokeStyle = '#4f6ef7'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    const first = targetDots[targetPath.value[0]]
    ctx.moveTo(first.x, first.y)
    for (let i = 1; i < targetPath.value.length; i++) {
      const d = targetDots[targetPath.value[i]]
      ctx.lineTo(d.x, d.y)
    }
    ctx.stroke()
  }

  // 高亮序号点
  targetPath.value.forEach((id, idx) => {
    const d = targetDots[id]
    ctx.beginPath()
    ctx.arc(d.x, d.y, 6, 0, Math.PI * 2)
    ctx.fillStyle = '#4f6ef7'
    ctx.fill()
    ctx.strokeStyle = '#3b56e0'
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.fillStyle = '#fff'
    ctx.font = '9px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(idx + 1, d.x, d.y + 1)
  })
}

/**
 * 绘制 200×200 主画布 —— 已连线段 → 虚线光标跟随 → 位点。
 * success/failure 状态下对位点施加 glow 阴影。
 */
function draw() {
  const cvs = drawCanvas.value
  if (!cvs) return
  const ctx = cvs.getContext('2d')
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

  const success = state.value === 'success'
  const failure = state.value === 'failure'
  const glowColor = success ? '#27ae60' : failure ? '#e74c3c' : null

  if (glowColor) {
    ctx.save()
    ctx.shadowColor = glowColor
    ctx.shadowBlur = 12
  }

  // 已连线段
  if (userPath.value.length > 1) {
    ctx.beginPath()
    ctx.strokeStyle = '#4f6ef7'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    const first = dots[userPath.value[0]]
    ctx.moveTo(first.x, first.y)
    for (let i = 1; i < userPath.value.length; i++) {
      const d = dots[userPath.value[i]]
      ctx.lineTo(d.x, d.y)
    }
    ctx.stroke()
  }

  // 虚线光标跟随
  if (drawing.value && cursorPos.value && userPath.value.length > 0) {
    const last = dots[userPath.value[userPath.value.length - 1]]
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(cursorPos.value.x, cursorPos.value.y)
    ctx.strokeStyle = 'rgba(79, 110, 247, 0.5)'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.setLineDash([4, 4])
    ctx.stroke()
    ctx.setLineDash([])
  }

  if (glowColor) ctx.restore()

  // 位点
  for (const d of dots) {
    const visited = userPath.value.includes(d.id)
    ctx.beginPath()
    ctx.arc(d.x, d.y, dotRadius, 0, Math.PI * 2)
    ctx.fillStyle = visited ? '#4f6ef7' : '#fff'
    ctx.fill()
    ctx.strokeStyle = visited ? '#3b56e0' : '#c0c8d4'
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

// ══════════════════════════════════════════════
// 命中检测 & 坐标系转换
// ══════════════════════════════════════════════

/**
 * 将浏览器 client 坐标映射到 Canvas 坐标系，返回命中的 dot id。
 * @param {number} clientX
 * @param {number} clientY
 * @returns {number} dot id，-1 表示未命中
 */
function getDotFromPoint(clientX, clientY) {
  if (!drawCanvas.value) return -1
  const rect = drawCanvas.value.getBoundingClientRect()
  const cx = (clientX - rect.left) * (CANVAS_SIZE / rect.width)
  const cy = (clientY - rect.top) * (CANVAS_SIZE / rect.height)
  for (const d of dots) {
    if (Math.hypot(cx - d.x, cy - d.y) < hitRadius) return d.id
  }
  return -1
}

/**
 * 将浏览器 client 坐标转换为 Canvas 坐标系，用作光标跟随位置。
 */
function getCanvasPos(clientX, clientY) {
  if (!drawCanvas.value) return null
  const rect = drawCanvas.value.getBoundingClientRect()
  return {
    x: (clientX - rect.left) * (CANVAS_SIZE / rect.width),
    y: (clientY - rect.top) * (CANVAS_SIZE / rect.height),
  }
}

// ══════════════════════════════════════════════
// 鼠标事件 (仅左键)
// ══════════════════════════════════════════════

/** mousedown → 仅左键响应；碰到位点 → 开始绘制 */
function onMouseDown(e) {
  if (e.button !== 0) return
  if (state.value === 'success') return
  state.value = 'idle'
  userPath.value = []
  drawing.value = true
  const hit = getDotFromPoint(e.clientX, e.clientY)
  if (hit >= 0) {
    userPath.value = [hit]
    cursorPos.value = getCanvasPos(e.clientX, e.clientY)
    draw()
  }
}

/** mousemove → 持续命中检测，合法跳点追加到路径并重绘 */
function onMouseMove(e) {
  if (!drawing.value) return
  cursorPos.value = getCanvasPos(e.clientX, e.clientY)
  const hit = getDotFromPoint(e.clientX, e.clientY)
  if (hit >= 0 && !userPath.value.includes(hit)) {
    const last = userPath.value[userPath.value.length - 1]
    if (canJump(last, hit, new Set(userPath.value))) {
      userPath.value = [...userPath.value, hit]
    }
  }
  draw()
}

// ══════════════════════════════════════════════
// 触摸事件
// ══════════════════════════════════════════════

function onTouchStart(e) {
  if (state.value === 'success') return
  state.value = 'idle'
  userPath.value = []
  drawing.value = true
  const t = e.touches[0]
  const hit = getDotFromPoint(t.clientX, t.clientY)
  if (hit >= 0) {
    userPath.value = [hit]
    cursorPos.value = getCanvasPos(t.clientX, t.clientY)
    draw()
  }
}

function onTouchMove(e) {
  if (!drawing.value) return
  const t = e.touches[0]
  cursorPos.value = getCanvasPos(t.clientX, t.clientY)
  const hit = getDotFromPoint(t.clientX, t.clientY)
  if (hit >= 0 && !userPath.value.includes(hit)) {
    const last = userPath.value[userPath.value.length - 1]
    if (canJump(last, hit, new Set(userPath.value))) {
      userPath.value = [...userPath.value, hit]
    }
  }
  draw()
}

// ══════════════════════════════════════════════
// 结束 & 校验
// ══════════════════════════════════════════════

/**
 * mouseup / touchend → 对比用户路径与目标路径。
 * 匹配: state='success' → 500ms 后 emit('match')
 * 失败: state='failure' → 800ms 后自动刷新目标路径 emit('fail')
 */
function onEnd() {
  if (!drawing.value) return
  drawing.value = false
  cursorPos.value = null

  const ok =
    userPath.value.length === targetPath.value.length &&
    userPath.value.every((id, i) => id === targetPath.value[i])

  if (ok) {
    state.value = 'success'
    draw()
    setTimeout(() => {
      state.value = 'idle'
      userPath.value = []
      draw()
      emit('match')
    }, 500)
  } else if (userPath.value.length > 0) {
    state.value = 'failure'
    draw()
    setTimeout(() => {
      state.value = 'idle'
      userPath.value = []
      generatePath()
      draw()
      emit('fail')
    }, 800)
  }
}

// ══════════════════════════════════════════════
// 公开方法
// ══════════════════════════════════════════════

/** 重置为目标路径并清空用户绘制 */
function reset() {
  state.value = 'idle'
  userPath.value = []
  drawing.value = false
  cursorPos.value = null
  draw()
  generatePath()
}

onMounted(() => {
  generatePath()
  draw()
})

defineExpose({ getTargetPath: () => targetPath.value, reset })
</script>

<style scoped>
.pattern-lock {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.prompt {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
  min-height: 1.2em;
}

.failure .prompt {
  color: #e74c3c;
  font-weight: 500;
}

.success .prompt {
  color: #27ae60;
  font-weight: 500;
}

.target-canvas {
  width: 80px;
  height: 80px;
  margin-bottom: 0.5rem;
}

.draw-canvas {
  width: 200px;
  height: 200px;
  touch-action: none;
  cursor: pointer;
  border-radius: 8px;
  background: #fafbfc;
  border: 1px solid #e8ecf0;
}

.failure .draw-canvas {
  border-color: rgba(231, 76, 60, 0.3);
}

.success .draw-canvas {
  border-color: rgba(39, 174, 96, 0.3);
}
</style>
