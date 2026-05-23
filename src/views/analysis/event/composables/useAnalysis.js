/**
 * 分析执行逻辑
 * 对应设计文档 §4.6
 *
 * 职责:
 *   - startAnalysis: 校验 → 构建 payload → 发起查询
 *   - cancelAnalysis: 取消进行中的查询
 *   - reset: 重置所有状态
 */
import { useAnalysisStore } from '../stores/analysisResult.js'
import { useEventUnitsStore } from '../stores/eventUnits.js'
import { buildAnalysisPayload, validateExpression } from '../utils/exprParser.js'

export function useAnalysis() {
  const analysisStore = useAnalysisStore()
  const unitsStore = useEventUnitsStore()

  /** 获取单元当前字母徽章（基于 Store 中的 index） */
  function getBadgeLetterForUnit(unit) {
    const idx = unitsStore.units.findIndex(u => u.id === unit.id)
    return idx >= 0 ? unitsStore.getBadgeLetter(idx) : '?'
  }

  async function startAnalysis() {
    // Step 1: 构建请求 payload
    const payload = buildAnalysisPayload(unitsStore)

    // Step 2: 基础校验
    if (payload.units.length === 0) {
      window.$message?.warning('请至少添加一个事件单元')
      return
    }

    // Step 3: 校验所有自定义单元的表达式合法性
    for (const unit of payload.units) {
      if (unit.type === 'custom') {
        const customUnit = unitsStore.units.find(
          u => u.type === 'custom' && getBadgeLetterForUnit(u) === unit.letter
        )
        const tokens = customUnit?.tokens || []
        const result = validateExpression(tokens)
        if (!result.valid) {
          window.$message?.error('自定义事件 ' + unit.letter + ' 表达式不合法: ' + result.error)
          return
        }
      }
    }

    // Step 4: 如果 configDirty，先阻断上次查询 + 清空结果
    if (unitsStore.configDirty || analysisStore.status === 'loading' || analysisStore.status === 'done' || analysisStore.status === 'error') {
      analysisStore.cancel()
      analysisStore.resetResult()
    }

    // Step 5: 执行查询（超时自动重试最多 3 次，在 analysisStore.startAnalysis 内部实现）
    const ok = await analysisStore.startAnalysis(payload)
    if (ok) {
      unitsStore.clearConfigDirty()
    }
  }

  function cancelAnalysis() {
    analysisStore.cancel()
  }

  function reset() {
    unitsStore.resetAll()
    analysisStore.resetResult()
  }

  return { startAnalysis, cancelAnalysis, reset, getBadgeLetterForUnit }
}
