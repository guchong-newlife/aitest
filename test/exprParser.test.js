/**
 * 表达式解析器单元测试
 * 覆盖 TC-API-012 buildAnalysisPayload 子用例 + 表达式校验
 */
import { describe, it, expect } from 'vitest'
import { tokensToExpression, validateExpression, buildAnalysisPayload } from '../src/views/analysis/event/utils/exprParser.js'

// Mock eventUnitsStore 工厂函数
function createMockStore(units = []) {
  const u = [...units]
  return {
    units: u,
    globalFilters: [],
    timeRange: { preset: 'last7days', start: '', end: '' },
    compareMode: 'none',
    timeMode: 'static',
    granularity: 'day',
    groupDimensions: [{ name: '省份', type: 'string' }],
    getBadgeLetter(idx) {
      if (idx < 26) return String.fromCharCode(65 + idx)
      const i = idx - 26
      return String.fromCharCode(65 + Math.floor(i / 26)) + String.fromCharCode(97 + (i % 26))
    },
  }
}

describe('tokensToExpression', () => {
  it('将 token 序列转换为表达式字符串', () => {
    const tokens = [
      { type: 'bracket', value: '(' },
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
      { type: 'ref', value: 'B' },
      { type: 'bracket', value: ')' },
      { type: 'op', value: '÷' },
      { type: 'ref', value: 'B' },
    ]
    expect(tokensToExpression(tokens)).toBe('(A+B)÷B')
  })

  it('空 tokens 返回空字符串', () => {
    expect(tokensToExpression([])).toBe('')
  })

  it('单个 token 正确转换', () => {
    expect(tokensToExpression([{ type: 'ref', value: 'A' }])).toBe('A')
  })
})

describe('validateExpression', () => {
  it('空表达式返回错误', () => {
    const r = validateExpression([])
    expect(r.valid).toBe(false)
    expect(r.error).toBe('表达式不能为空')
  })

  it('null 表达式返回错误', () => {
    const r = validateExpression(null)
    expect(r.valid).toBe(false)
  })

  it('合法表达式 (A+B)÷B 通过校验', () => {
    const tokens = [
      { type: 'bracket', value: '(' },
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
      { type: 'ref', value: 'B' },
      { type: 'bracket', value: ')' },
      { type: 'op', value: '÷' },
      { type: 'ref', value: 'B' },
    ]
    expect(validateExpression(tokens).valid).toBe(true)
  })

  it('简单引用 A+B 通过校验', () => {
    const tokens = [
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
      { type: 'ref', value: 'B' },
    ]
    expect(validateExpression(tokens).valid).toBe(true)
  })

  it('括号不配对 — 缺少右括号', () => {
    const tokens = [
      { type: 'bracket', value: '(' },
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
      { type: 'ref', value: 'B' },
    ]
    const r = validateExpression(tokens)
    expect(r.valid).toBe(false)
    expect(r.error).toContain('缺少')
    expect(r.error).toContain('右括号')
  })

  it('括号不配对 — 多余的右括号', () => {
    const tokens = [
      { type: 'ref', value: 'A' },
      { type: 'bracket', value: ')' },
    ]
    const r = validateExpression(tokens)
    expect(r.valid).toBe(false)
    expect(r.error).toBe('括号不匹配：多余的右括号')
  })

  it('运算符位置错误 — 连续运算符', () => {
    const tokens = [
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
      { type: 'op', value: '÷' },
      { type: 'ref', value: 'B' },
    ]
    const r = validateExpression(tokens)
    expect(r.valid).toBe(false)
    expect(r.error).toBe('运算符位置错误')
  })

  it('引用之间缺少运算符', () => {
    const tokens = [
      { type: 'ref', value: 'A' },
      { type: 'ref', value: 'B' },
    ]
    const r = validateExpression(tokens)
    expect(r.valid).toBe(false)
    expect(r.error).toBe('引用之间缺少运算符')
  })

  it('表达式不能以运算符结尾', () => {
    const tokens = [
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
    ]
    const r = validateExpression(tokens)
    expect(r.valid).toBe(false)
    expect(r.error).toBe('表达式不能以运算符结尾')
  })
})

describe('buildAnalysisPayload', () => {
  it('2 个普通单元 + 1 个自定义单元 — payload 结构完整、字母正确 (TC-API-012 sub 1)', () => {
    const store = createMockStore([
      {
        id: 1, type: 'regular',
        eventName: '提交订单 (SubmitOrder)',
        metrics: [{ name: '触发用户数' }, { name: '总次数' }],
        filters: { and: [{ or: [{ property: 'pay_method', operator: '=', value: '微信支付' }] }] },
      },
      {
        id: 2, type: 'regular',
        eventName: '浏览商品 (ViewProduct)',
        metrics: [{ name: '触发用户数' }],
        filters: { and: [{ or: [] }] },
      },
      {
        id: 3, type: 'custom',
        tokens: [
          { type: 'bracket', value: '(' },
          { type: 'ref', value: 'A' },
          { type: 'op', value: '+' },
          { type: 'ref', value: 'B' },
          { type: 'bracket', value: ')' },
          { type: 'op', value: '÷' },
          { type: 'ref', value: 'B' },
        ],
        displayFormat: 'pct',
      },
    ])

    const payload = buildAnalysisPayload(store)

    expect(payload.units).toHaveLength(3)
    expect(payload.units[0].letter).toBe('A')
    expect(payload.units[1].letter).toBe('B')
    expect(payload.units[2].letter).toBe('C')
    expect(payload.units[0].type).toBe('regular')
    expect(payload.units[0].event).toBe('提交订单 (SubmitOrder)')
    expect(payload.units[0].metrics).toEqual(['触发用户数', '总次数'])
    expect(payload.units[2].type).toBe('custom')
    expect(payload.units[2].expression).toBe('(A+B)÷B')
    expect(payload.units[2].displayFormat).toBe('pct')
  })

  it('TC-API-012 sub 2: 27 个单元 — 验证第 27 个 letter = "Aa"', () => {
    const units = []
    for (let i = 0; i < 27; i++) {
      units.push({
        id: i + 1, type: 'regular',
        eventName: '支付成功 (PaySuccess)',
        metrics: [{ name: '触发用户数' }],
        filters: { and: [{ or: [] }] },
      })
    }
    const store = createMockStore(units)
    const payload = buildAnalysisPayload(store)
    expect(payload.units).toHaveLength(27)
    expect(payload.units[25].letter).toBe('Z') // 第 26 个 (index 25)
    expect(payload.units[26].letter).toBe('Aa') // 第 27 个 (index 26)
  })

  it('TC-API-012 sub 3: 0 个单元 — units: []', () => {
    const store = createMockStore([])
    const payload = buildAnalysisPayload(store)
    expect(payload.units).toEqual([])
  })

  it('TC-API-012 sub 4: 自定义单元具体输入验证 expression = "(A+B)÷B", displayFormat = "pct"', () => {
    const tokens = [
      { type: 'bracket', value: '(' },
      { type: 'ref', value: 'A' },
      { type: 'op', value: '+' },
      { type: 'ref', value: 'B' },
      { type: 'bracket', value: ')' },
      { type: 'op', value: '÷' },
      { type: 'ref', value: 'B' },
    ]
    const store = createMockStore([
      { id: 1, type: 'regular', eventName: '支付成功 (PaySuccess)', metrics: [{ name: '触发用户数' }], filters: { and: [{ or: [] }] } },
      { id: 2, type: 'regular', eventName: '浏览商品 (ViewProduct)', metrics: [{ name: '触发用户数' }], filters: { and: [{ or: [] }] } },
      { id: 3, type: 'custom', tokens, displayFormat: 'pct' },
    ])
    const payload = buildAnalysisPayload(store)
    expect(payload.units[2].expression).toBe('(A+B)÷B')
    expect(payload.units[2].displayFormat).toBe('pct')
  })

  it('TC-API-012 sub 5: globalFilters / timeRange / groupDimensions 正确映射', () => {
    const store = createMockStore([])
    store.globalFilters = [{ property: 'app_version', operator: '=', value: 'v2.3.0' }]
    store.timeRange = { preset: 'custom', start: '2026-05-13', end: '2026-05-20' }
    store.groupDimensions = [{ name: '省份', type: 'string' }, { name: '支付方式', type: 'string' }]

    const payload = buildAnalysisPayload(store)
    expect(payload.globalFilters).toEqual([{ property: 'app_version', operator: '=', value: 'v2.3.0' }])
    expect(payload.timeRange).toEqual({ preset: 'custom', start: '2026-05-13', end: '2026-05-20' })
    expect(payload.groupDimensions).toEqual(['省份', '支付方式'])
  })
})
