/**
 * 事件分析模块 — 常量定义
 * 预设事件列表、属性列表、操作符、粒度选项等
 */

/** 预设事件列表 (对应测试文档附录 A.1) */
export const PRESET_EVENTS = [
  {
    id: 'PaySuccess', name: '支付成功', nameEn: 'PaySuccess', category: '交易',
    properties: [
      { id: 'pay_method', name: '支付方式', nameEn: 'pay_method', description: '用户完成支付所使用的渠道，如微信支付、支付宝等' },
      { id: 'order_amount', name: '订单金额', nameEn: 'order_amount', description: '单笔订单的实际支付金额（单位：元）' },
      { id: 'province', name: '省份', nameEn: 'province', description: '用户支付时所处的省份区域' },
    ],
  },
  {
    id: 'SubmitOrder', name: '提交订单', nameEn: 'SubmitOrder', category: '交易',
    properties: [
      { id: 'order_amount', name: '订单金额', nameEn: 'order_amount', description: '单笔订单的实际支付金额（单位：元）' },
      { id: 'province', name: '省份', nameEn: 'province', description: '用户提交订单时所处的省份区域' },
      { id: 'channel', name: '渠道来源', nameEn: 'channel', description: '用户进入平台的渠道标识' },
      { id: 'user_level', name: '用户等级', nameEn: 'user_level', description: '用户会员等级：VIP、高级、中级、初级' },
    ],
  },
  {
    id: 'ViewProduct', name: '浏览商品', nameEn: 'ViewProduct', category: '行为',
    properties: [
      { id: 'province', name: '省份', nameEn: 'province', description: '用户浏览商品时所处的省份区域' },
      { id: 'channel', name: '渠道来源', nameEn: 'channel', description: '用户进入平台的渠道标识' },
      { id: 'app_version', name: '应用版本', nameEn: 'app_version', description: '用户当前使用的应用版本号' },
    ],
  },
  {
    id: 'AddToCart', name: '加入购物车', nameEn: 'AddToCart', category: '行为',
    properties: [
      { id: 'pay_method', name: '支付方式', nameEn: 'pay_method', description: '后续支付可能使用的支付渠道' },
      { id: 'order_amount', name: '订单金额', nameEn: 'order_amount', description: '购物车中商品的总金额' },
      { id: 'app_version', name: '应用版本', nameEn: 'app_version', description: '用户当前使用的应用版本号' },
      { id: 'user_level', name: '用户等级', nameEn: 'user_level', description: '用户会员等级：VIP、高级、中级、初级' },
    ],
  },
  {
    id: 'UserRegister', name: '用户注册', nameEn: 'UserRegister', category: '生命周期',
    properties: [
      { id: 'province', name: '省份', nameEn: 'province', description: '用户注册时所在的省份区域' },
      { id: 'channel', name: '渠道来源', nameEn: 'channel', description: '用户注册的来源渠道标识' },
      { id: 'app_version', name: '应用版本', nameEn: 'app_version', description: '用户注册时的应用版本号' },
    ],
  },
  {
    id: 'AppLaunch', name: '应用启动', nameEn: 'AppLaunch', category: '行为',
    properties: [
      { id: 'province', name: '省份', nameEn: 'province', description: '用户启动应用时所在的省份区域' },
      { id: 'channel', name: '渠道来源', nameEn: 'channel', description: '用户启动应用的来源渠道' },
      { id: 'app_version', name: '应用版本', nameEn: 'app_version', description: '用户启动的应用版本号' },
      { id: 'user_level', name: '用户等级', nameEn: 'user_level', description: '用户会员等级：VIP、高级、中级、初级' },
    ],
  },
]

/** 预设属性列表 (对应测试文档附录 A.2) */
export const PRESET_PROPERTIES = [
  { id: 'pay_method', name: '支付方式', type: 'string' },
  { id: 'order_amount', name: '订单金额', type: 'number' },
  { id: 'province', name: '省份', type: 'string' },
  { id: 'app_version', name: '应用版本', type: 'string' },
  { id: 'channel', name: '渠道来源', type: 'string' },
  { id: 'user_level', name: '用户等级', type: 'string' },
]

/** 属性值映射 */
export const PROPERTY_VALUES = {
  pay_method: ['微信支付', '支付宝', '银联支付', 'Apple Pay'],
  order_amount: [],
  province: ['广东', '北京', '上海', '浙江', '江苏', '四川', '湖北', '山东'],
  app_version: ['v2.3.0', 'v2.2.0', 'v2.1.0', 'v1.9.0'],
  channel: ['推广', '自然流量', '地推', '社群'],
  user_level: ['VIP', '高级', '中级', '初级'],
}

/** 过滤操作符列表 */
export const FILTER_OPERATORS = [
  { label: '等于 (=)', value: '=' },
  { label: '不等于 (≠)', value: '≠' },
  { label: '大于 (>)', value: '>' },
  { label: '大于等于 (≥)', value: '≥' },
  { label: '小于 (<)', value: '<' },
  { label: '小于等于 (≤)', value: '≤' },
  { label: '包含', value: '包含' },
  { label: '不包含', value: '不包含' },
  { label: '已设置', value: '已设置' },
  { label: '未设置', value: '未设置' },
  { label: '正则匹配', value: '正则匹配' },
  { label: '区间', value: '区间' },
]

/** 基础指标（无需下钻） */
export const BASIC_METRICS = ['总次数', '人均次数']

/** 子指标（属性下钻后可选的指标） */
export const SUB_METRICS = ['总次数', '人均次数', '上四分位', '下四分位', 'P95', 'P80']

/** 指标选项（兼容旧代码） */
export const METRIC_OPTIONS = BASIC_METRICS.map(m => ({ label: m, value: m }))

/**
 * 构建级联指标选择器选项
 * @param {Array<{id:string,name:string,nameEn:string,description:string}>} eventProperties
 * @returns {Array} NCascader options
 */
export function buildMetricCascaderOptions(eventProperties) {
  const basic = BASIC_METRICS.map(m => ({ label: m, value: m }))
  const propertyBased = (eventProperties || []).map(prop => ({
    label: `${prop.name} (${prop.id})`,
    value: prop.id,
    children: SUB_METRICS.map(m => ({
      label: m,
      value: `${prop.id}::${m}`,
    })),
  }))
  return [...basic, ...propertyBased]
}

/**
 * 解析级联指标值为 { name, property? } 结构
 * @param {string} value - 如 "总次数" 或 "pay_method::总次数"
 * @returns {{ name: string, property?: string }}
 */
export function parseMetricValue(value) {
  if (value.includes('::')) {
    const [property, name] = value.split('::')
    return { name, property }
  }
  return { name: value }
}

/**
 * 根据指标值和事件属性生成展示文案
 * @param {{ name: string, property?: string }} metric
 * @param {Array} eventProperties
 * @returns {string}
 */
export function getMetricLabel(metric, eventProperties) {
  if (metric.property && eventProperties) {
    const prop = eventProperties.find(p => p.id === metric.property)
    const propName = prop ? prop.name : metric.property
    return `${propName}的${metric.name}`
  }
  return metric.name
}

/** 最大指标数/单元 */
export const MAX_METRICS_PER_UNIT = 8

/** 表达式运算符 */
export const EXPR_OPERATORS = [
  { label: '+', value: '+' },
  { label: '−', value: '−' },
  { label: '×', value: '×' },
  { label: '÷', value: '÷' },
]

/** 时间范围预设 */
export const TIME_PRESETS = [
  { label: '今天', value: 'today' },
  { label: '昨天', value: 'yesterday' },
  { label: '最近 7 天', value: 'last7days' },
  { label: '本月', value: 'thisMonth' },
  { label: '自定义', value: 'custom' },
]

/** 时间粒度选项 */
export const GRANULARITY_OPTIONS = [
  { label: '分钟', value: 'minute' },
  { label: '小时', value: 'hour' },
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
]

/** 对比模式选项 */
export const COMPARE_MODE_OPTIONS = [
  { label: '关闭', value: 'none' },
  { label: '对比上周期', value: 'prev_period' },
  { label: '同比', value: 'yoy' },
]

/** 时间模式选项 */
export const TIME_MODE_OPTIONS = [
  { label: '静态时间', value: 'static' },
  { label: '动态时间', value: 'dynamic' },
]

/** 展示格式选项 */
export const DISPLAY_FORMAT_OPTIONS = [
  { label: '原始值', value: 'raw' },
  { label: '百分比', value: 'pct' },
]

/** 最大单元数 */
export const MAX_UNITS = 702

/** 最大括号嵌套深度 */
export const MAX_BRACKET_DEPTH = 10

/** 最大 token 数 */
export const MAX_TOKEN_COUNT = 100

/** 最大分组维度数 */
export const MAX_GROUP_DIMENSIONS = 10

/** 最大时间跨度 (天) */
export const MAX_TIME_SPAN_DAYS = 365

/** 超时时间 (ms) */
export const API_TIMEOUT = 30000

/** 最大重试次数 */
export const MAX_RETRIES = 3

/**
 * 时间粒度可用性规则 — 设计文档 §4.1.1
 * @param {number} spanDays - 时间跨度天数
 * @param {string} granularity - 粒度
 * @returns {boolean}
 */
/**
 * 时间粒度可用性规则 — 设计文档 §4.1.1
 * | 时间跨度 | 分钟 | 小时 | 日 | 周 | 月 |
 * |----------|:----:|:----:|:--:|:--:|:--:|
 * | ≤ 1 天 | ✅ | ✅ | ✅ | — | — |
 * | ≤ 7 天 | ✅ | ✅ | ✅ | ✅ | ✅ |
 * | ≤ 30 天 | ✅ | ✅ | ✅ | ✅ | ✅ |
 * | ≤ 90 天 | — | ✅ | ✅ | ✅ | ✅ |
 * | > 90 天 | — | — | ✅ | ✅ | ✅ |
 */
export function isGranularityAvailable(spanDays, granularity) {
  if (granularity === 'day') return true
  if (granularity === 'minute') return spanDays <= 30
  if (granularity === 'hour') return spanDays <= 90
  // week / month: not available for ≤ 1 day
  if (granularity === 'week' || granularity === 'month') return spanDays > 1
  return true
}

/**
 * 计算时间跨度天数
 * @param {string} start - YYYY-MM-DD
 * @param {string} end - YYYY-MM-DD
 * @returns {number}
 */
export function calcSpanDays(start, end) {
  if (!start || !end) return 0
  return Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)) + 1
}
