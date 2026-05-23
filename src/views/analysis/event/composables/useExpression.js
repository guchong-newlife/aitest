/**
 * 表达式构建器逻辑
 * 对应设计文档 §4.3
 *
 * 职责:
 *   - Token 增删清空
 *   - 实时校验（括号配对、语法错误 → 红色高亮）
 *   - 预览文本计算
 *   - 括号嵌套深度限制 ≤ 10
 *   - Token 总数限制 ≤ 100
 */
import { ref, computed } from 'vue'
import { MAX_BRACKET_DEPTH, MAX_TOKEN_COUNT } from '../utils/constants.js'

/**
 * @param {import('../types/eventAnalysis').ExprToken[]} initialTokens
 */
export function useExpression(initialTokens = []) {
  const tokens = ref([...initialTokens])
  const displayFormat = ref('raw')

  /** 计算文本形式的公式 */
  const formula = computed(() => {
    return tokens.value.map(t => t.value).join('')
  })

  /** 计算预览文本 */
  const preview = computed(() => {
    if (tokens.value.length === 0) return ''
    let text = '= ' + formula.value
    if (displayFormat.value === 'pct') text += ' × 100%'
    return text
  })

  /**
   * 插入 token，带上限检查
   * @param {'bracket'|'op'|'ref'} type
   * @param {string} value
   * @returns {boolean}
   */
  function insertToken(type, value) {
    if (tokens.value.length >= MAX_TOKEN_COUNT) {
      window.$message?.warning('最多支持 100 个 token')
      return false
    }
    if (type === 'bracket' && value === '(') {
      const currentDepth = tokens.value.filter(t => t.type === 'bracket' && t.value === '(').length
                         - tokens.value.filter(t => t.type === 'bracket' && t.value === ')').length
      if (currentDepth >= MAX_BRACKET_DEPTH) {
        window.$message?.warning('最多支持 10 层嵌套')
        return false
      }
    }
    tokens.value.push({ type, value })
    return true
  }

  function removeToken(index) {
    tokens.value.splice(index, 1)
  }

  function clearTokens() {
    tokens.value = []
  }

  /** 校验：括号是否配对 */
  const isValid = computed(() => {
    let depth = 0
    for (const t of tokens.value) {
      if (t.type === 'bracket' && t.value === '(') depth++
      if (t.type === 'bracket' && t.value === ')') depth--
      if (depth < 0) return false
    }
    return depth === 0
  })

  /** 校验：是否有连续运算符等语法错误（实时校验，仅红色高亮，不显示具体消息） */
  const hasSyntaxError = computed(() => {
    let lastIsOp = true // 开头不能是运算符
    for (const t of tokens.value) {
      if (t.type === 'op') {
        if (lastIsOp) return true // 两个运算符连续
        lastIsOp = true
      } else if (t.type === 'bracket') {
        if (t.value === '(') lastIsOp = true
        else lastIsOp = false
      } else {
        lastIsOp = false
      }
    }
    return lastIsOp // 不能以运算符结尾
  })

  return {
    tokens, displayFormat, formula, preview, isValid, hasSyntaxError,
    insertToken, removeToken, clearTokens,
  }
}
