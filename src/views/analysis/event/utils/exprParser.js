/**
 * 表达式解析器 — 对应设计文档 §4.5
 *
 * 功能:
 *   - tokensToExpression: token 列表 → 表达式字符串
 *   - validateExpression:  提交时校验表达式合法性
 *   - buildAnalysisPayload: 构建分析请求 payload
 */

/**
 * 将 token 列表转换为后端可计算的表达式字符串
 * tokens: [{type:'bracket',value:'('},{type:'ref',value:'A'},{type:'op',value:'+'},{type:'ref',value:'B'},{type:'bracket',value:')'},{type:'op',value:'÷'},{type:'ref',value:'B'}]
 *     → expression: "(A+B)÷B"
 *
 * @param {import('../types/eventAnalysis').ExprToken[]} tokens
 * @returns {string}
 */
export function tokensToExpression(tokens) {
  return tokens.map(t => t.value).join('')
}

/**
 * 校验表达式 token 序列合法性
 * 用于提交时校验，返回具体错误消息
 *
 * @param {import('../types/eventAnalysis').ExprToken[]} tokens
 * @returns {{valid: boolean, error?: string}}
 */
export function validateExpression(tokens) {
  if (!tokens || tokens.length === 0) {
    return { valid: false, error: '表达式不能为空' }
  }

  let bracketDepth = 0
  let lastType = 'op' // 模拟开头不能是运算符

  for (const token of tokens) {
    if (token.type === 'bracket') {
      if (token.value === '(') {
        bracketDepth++
        lastType = 'bracket'
      } else {
        bracketDepth--
        lastType = 'bracket'
      }
      if (bracketDepth < 0) {
        return { valid: false, error: '括号不匹配：多余的右括号' }
      }
    } else if (token.type === 'op') {
      if (lastType === 'op') {
        return { valid: false, error: '运算符位置错误' }
      }
      lastType = 'op'
    } else if (token.type === 'ref') {
      if (lastType === 'ref') {
        return { valid: false, error: '引用之间缺少运算符' }
      }
      lastType = 'ref'
    }
  }

  if (bracketDepth !== 0) {
    return { valid: false, error: `括号不匹配：缺少 ${bracketDepth} 个右括号` }
  }
  if (lastType === 'op') {
    return { valid: false, error: '表达式不能以运算符结尾' }
  }

  return { valid: true }
}

/**
 * 构建分析请求 payload
 *
 * @param {object} unitsStore - eventUnitsStore 实例
 * @returns {import('../types/eventAnalysis').AnalysisPayload}
 */
export function buildAnalysisPayload(unitsStore) {
  const units = unitsStore.units.map((u, i) => {
    const letter = unitsStore.getBadgeLetter(i)
    if (u.type === 'regular') {
      return {
        letter,
        type: 'regular',
        event: u.eventName,
        metrics: u.metrics.map(m => m.name),
        filters: u.filters,
      }
    } else {
      return {
        letter,
        type: 'custom',
        expression: tokensToExpression(u.tokens),
        displayFormat: u.displayFormat,
      }
    }
  })

  return {
    units,
    globalFilters: unitsStore.globalFilters,
    timeRange: unitsStore.timeRange,
    compareMode: unitsStore.compareMode,
    timeMode: unitsStore.timeMode,
    granularity: unitsStore.granularity,
    groupDimensions: unitsStore.groupDimensions.map(d => d.name),
  }
}
