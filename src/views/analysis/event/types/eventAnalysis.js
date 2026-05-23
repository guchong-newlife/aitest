/**
 * 事件分析模块 — TypeScript 类型定义 (JSDoc)
 * 对应开发设计文档 §5.1
 *
 * @module types/eventAnalysis
 */

// ═══════════════ 基础类型 ═══════════════

/**
 * @typedef {'=' | '≠' | '>' | '≥' | '<' | '≤' | '包含' | '不包含' | '已设置' | '未设置' | '正则匹配' | '区间'} FilterOperator
 */

/**
 * @typedef {Object} FilterCondition
 * @property {string} property - 属性名
 * @property {FilterOperator} operator
 * @property {string|number} value
 */

/**
 * @typedef {Object} FilterGroup
 * @property {Array<{or: FilterCondition[]}>} and - 外层 AND，内层 OR
 */

/**
 * @typedef {Object} ExprToken
 * @property {'bracket'|'op'|'ref'} type
 * @property {string} value - 括号: '('|')'; 运算符: '+'|'−'|'×'|'÷'; 引用: 'A'|'B'|...
 */

// ═══════════════ 事件单元 ═══════════════

/**
 * @typedef {Object} EventUnitBase
 * @property {number} id
 * @property {'regular'|'custom'} type
 */

/**
 * @typedef {Object} MetricConfig
 * @property {string} name
 */

/**
 * @typedef {EventUnitBase & {type: 'regular', eventName: string, metrics: MetricConfig[], filters: FilterGroup}} RegularUnit
 */

/**
 * @typedef {EventUnitBase & {type: 'custom', tokens: ExprToken[], displayFormat: 'raw'|'pct'}} CustomUnit
 */

/**
 * @typedef {RegularUnit|CustomUnit} EventUnit
 */

// ═══════════════ 时间配置 ═══════════════

/**
 * @typedef {Object} TimeRange
 * @property {'today'|'yesterday'|'last7days'|'thisMonth'|'custom'} preset
 * @property {string} start - YYYY-MM-DD
 * @property {string} end
 */

/** @typedef {'none'|'prev_period'|'yoy'} CompareMode */
/** @typedef {'static'|'dynamic'} TimeMode */
/** @typedef {'minute'|'hour'|'day'|'week'|'month'} Granularity */

// ═══════════════ 分组维度 ═══════════════

/**
 * @typedef {Object} Dimension
 * @property {string} name
 * @property {'string'|'number_range'} type
 * @property {NumberRange[]} [ranges]
 */

/**
 * @typedef {Object} NumberRange
 * @property {string} label
 * @property {number} min
 * @property {number} max
 */

// ═══════════════ 书签 ═══════════════

/**
 * @typedef {Object} Bookmark
 * @property {string} id
 * @property {string} name
 * @property {string} module
 * @property {string} createdAt
 * @property {BookmarkConfig} config
 */

/**
 * @typedef {Object} BookmarkConfig
 * @property {EventUnit[]} units
 * @property {FilterCondition[]} globalFilters
 * @property {TimeRange} timeRange
 * @property {CompareMode} compareMode
 * @property {TimeMode} timeMode
 * @property {Granularity} granularity
 * @property {Dimension[]} groupDimensions
 * @property {string} module
 */

// ═══════════════ API 请求/响应 ═══════════════

/**
 * @typedef {Object} AnalysisUnitPayload
 * @property {string} letter
 * @property {'regular'|'custom'} type
 * @property {string} [event]
 * @property {string[]} [metrics]
 * @property {FilterGroup} [filters]
 * @property {string} [expression]
 * @property {'raw'|'pct'} [displayFormat]
 */

/**
 * @typedef {Object} AnalysisPayload
 * @property {AnalysisUnitPayload[]} units
 * @property {FilterCondition[]} globalFilters
 * @property {TimeRange} timeRange
 * @property {CompareMode} compareMode
 * @property {TimeMode} timeMode
 * @property {Granularity} granularity
 * @property {string[]} groupDimensions
 */

/**
 * @typedef {Object} SeriesData
 * @property {string} name
 * @property {string} letter
 * @property {'event'|'expr'|'dim'} type
 * @property {number[]} data
 */

/**
 * @typedef {Object} PieDataItem
 * @property {string} name
 * @property {number} value
 */

/**
 * @typedef {Object} AnalysisResult
 * @property {string[]} xAxis
 * @property {SeriesData[]} series
 * @property {PieDataItem[]} [pieData]
 * @property {Object[]} tableData
 * @property {Object} summary
 * @property {string[]} dimensions
 */

/**
 * @typedef {Object} AnalysisResponse
 * @property {number} code
 * @property {string} message
 * @property {AnalysisResult} data
 * @property {{queryTime: number, scannedRows: number, cacheHit: boolean, expressions: string[]}} meta
 */

/**
 * @typedef {Object} PresetEvent
 * @property {string} id
 * @property {string} name
 * @property {string} category
 */

/**
 * @typedef {Object} PresetProperty
 * @property {string} id
 * @property {string} name
 * @property {'string'|'number'|'boolean'} type
 * @property {boolean} preset
 */

/**
 * @typedef {Object} UserInfo
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} [avatar]
 */

export default {}
