/**
 * Mock API — 事件分析模块
 * vite-plugin-mock 开发环境拦截所有事件分析相关 API
 *
 * 接口列表 (对应设计文档 §11 附录 A):
 *   POST /api/analysis/query
 *   GET  /api/events/presets
 *   GET  /api/properties/presets
 *   GET  /api/properties/values
 *   GET  /api/bookmarks
 *   POST /api/bookmarks
 *   DELETE /api/bookmarks/:id
 *   POST /api/auth/login
 *   POST /api/auth/logout
 *   GET  /api/user/info
 *   GET  /api/projects
 *
 * 支持模拟: 超时、500 错误、空结果
 */

// ── 状态变量 (跨请求共享) ──
function makeQuery(overrides = {}) {
  return {
    units: [
      {
        id: 1, type: 'regular',
        eventName: '支付成功 (PaySuccess)',
        metrics: [{ name: '触发用户数' }, { name: '总次数' }],
        filters: { and: [{ or: [{ property: 'pay_method', operator: '=', value: '微信支付' }] }] },
      },
      {
        id: 2, type: 'regular',
        eventName: '浏览商品 (ViewProduct)',
        metrics: [{ name: '触发用户数' }],
        filters: { and: [{ or: [{ property: 'province', operator: '=', value: '广东' }] }] },
      },
    ],
    globalFilters: [],
    timeRange: { preset: 'last7days', start: '', end: '' },
    compareMode: 'none',
    timeMode: 'static',
    granularity: 'day',
    groupDimensions: [],
    module: 'event',
    ...overrides,
  }
}

/** 为每个项目生成 5 条差异化书签 */
function makeProjectBookmarks(productId) {
  const variants = {
    prod_001: {
      filters: [{ property: 'pay_method', operator: '=', value: '微信支付' }],
      groupDim: [{ name: '支付方式', type: 'string' }],
      eventName: '提交订单 (SubmitOrder)',
    },
    prod_002: {
      filters: [{ property: 'channel', operator: '=', value: '推广' }],
      groupDim: [{ name: '渠道来源', type: 'string' }],
      eventName: '应用启动 (AppLaunch)',
    },
    prod_003: {
      filters: [{ property: 'user_level', operator: '=', value: 'VIP' }],
      groupDim: [{ name: '用户等级', type: 'string' }],
      eventName: '支付成功 (PaySuccess)',
    },
    prod_004: {
      filters: [{ property: 'app_version', operator: '=', value: 'v2.3.0' }],
      groupDim: [{ name: '应用版本', type: 'string' }],
      eventName: '浏览商品 (ViewProduct)',
    },
    prod_005: {
      filters: [{ property: 'province', operator: '=', value: '广东' }],
      groupDim: [{ name: '省份', type: 'string' }],
      eventName: '提交订单 (SubmitOrder)',
    },
  }
  const v = variants[productId] || variants.prod_001

  return [
    { label: '近7天转化概览',      value: `${productId}_bm_001`, productId, query: makeQuery({ globalFilters: v.filters }) },
    { label: '本月核心指标分析',    value: `${productId}_bm_002`, productId, query: makeQuery({
      timeRange: { preset: 'thisMonth', start: '', end: '' },
      globalFilters: v.filters,
      groupDimensions: v.groupDim,
    })},
    { label: '上周分组数据',        value: `${productId}_bm_003`, productId, query: makeQuery({
      timeRange: { preset: 'last7days', start: '', end: '' },
      units: [{
        id: 1, type: 'regular',
        eventName: v.eventName,
        metrics: [{ name: '触发用户数' }, { name: '总次数' }, { name: '人均次数' }],
        filters: { and: [{ or: v.filters }] },
      }],
      groupDimensions: v.groupDim,
    })},
    { label: '近30天趋势对比',      value: `${productId}_bm_004`, productId, query: makeQuery({
      timeRange: { preset: 'custom', start: '2026-04-21', end: '2026-05-21' },
      groupDimensions: v.groupDim,
      granularity: 'week',
    })},
    { label: '昨日事件联动分析',    value: `${productId}_bm_005`, productId, query: makeQuery({
      timeRange: { preset: 'yesterday', start: '', end: '' },
      units: [
        { id: 1, type: 'regular', eventName: '用户注册 (UserRegister)', metrics: [{ name: '触发用户数' }], filters: { and: [{ or: [] }] } },
        { id: 2, type: 'regular', eventName: v.eventName, metrics: [{ name: '触发用户数' }, { name: '总次数' }], filters: { and: [{ or: v.filters }] } },
        { id: 3, type: 'custom', tokens: [{ type: 'bracket', value: '(' }, { type: 'ref', value: 'A' }, { type: 'op', value: '+' }, { type: 'ref', value: 'B' }, { type: 'bracket', value: ')' }, { type: 'op', value: '÷' }, { type: 'ref', value: 'B' }], displayFormat: 'pct' },
      ],
      compareMode: 'prev_period',
    })},
  ]
}

// 按 productId 存储用户新增的书签
const userBookmarks = new Map()

// 用于超时模拟: 可通过 URL 参数 ?timeoutCount=N 控制前 N 次超时
let timeoutCounter = 0
let errorCounter = 0

/**
 * 生成 mock 分析结果数据
 * @param {object} payload
 * @param {'small'|'medium'|'large'} size
 */
function generateAnalysisResult(payload, size = 'small') {
  const sizes = { small: 30, medium: 300, large: 10000 }
  const rowCount = sizes[size] || 30

  // 生成日期序列
  const xAxis = []
  const startDate = new Date('2026-05-01')
  for (let i = 0; i < Math.min(rowCount, 365); i++) {
    const d = new Date(startDate)
    d.setDate(d.getDate() + i)
    xAxis.push(d.toISOString().split('T')[0])
  }

  // 生成 series
  const series = []
  const dimensions = payload.groupDimensions || []
  const units = payload.units || []

  for (const unit of units) {
    for (const dim of dimensions.length > 0 ? dimensions : ['总计']) {
      for (const metric of (unit.metrics || ['触发用户数'])) {
        series.push({
          name: `${dim}·${unit.letter}·${metric}`,
          letter: unit.letter,
          type: 'event',
          data: xAxis.map(() => Math.floor(Math.random() * 5000) + 500),
        })
      }
    }
  }

  // 自定义单元表达式结果
  for (const unit of units) {
    if (unit.type === 'custom') {
      for (const dim of dimensions.length > 0 ? dimensions : ['总计']) {
        series.push({
          name: `${dim}·${unit.letter}·计算结果`,
          letter: unit.letter,
          type: 'expr',
          data: xAxis.map(() => Math.floor(Math.random() * 3000) + 200),
        })
      }
    }
  }

  // 饼图数据
  const pieData = series.slice(0, 10).map(s => ({
    name: s.name,
    value: s.data.reduce((a, b) => a + b, 0),
  }))

  // 表格数据
  const tableData = xAxis.map((date, i) => {
    const row = { 日期: date }
    series.forEach(s => {
      row[s.name] = s.data[i]
    })
    return row
  })

  // 汇总行
  const summary = { 日期: '合计' }
  series.forEach(s => {
    summary[s.name] = s.data.reduce((a, b) => a + b, 0)
  })

  return {
    code: 200,
    message: 'ok',
    data: {
      xAxis,
      series,
      pieData,
      tableData,
      summary,
      dimensions: dimensions.length > 0 ? dimensions : ['总计'],
    },
    meta: {
      queryTime: Math.random() * 3 + 0.5,
      scannedRows: rowCount * 1000 + Math.floor(Math.random() * 50000),
      cacheHit: Math.random() > 0.5,
      expressions: units.filter(u => u.type === 'custom').map(u => u.expression),
    },
  }
}

export default [
  // ═══════════════ 分析查询 ═══════════════
  {
    url: '/api/analysis/query',
    method: 'post',
    /**
     * POST /api/analysis/query
     * 支持 ?timeoutCount=N (前 N 次超时，第 N+1 次成功)
     * 支持 ?timeoutAll=1 (4 次都超时)
     * 支持 ?error500=1 (返回 500)
     * 支持 ?empty=1 (返回空结果)
     * 支持 ?size=small|medium|large (数据量级)
     */
    response: ({ body, query }) => {
      // 超时模拟 (30s + 自动重试 3 次)
      if (query.timeoutAll === '1') {
        // 模拟 sleep 30s — 但 mock 不支持真正的 sleep
        // 改为直接返回 504 超时错误
        return {
          statusCode: 504,
          body: { code: 504, message: 'Gateway Timeout', data: null, meta: {} },
        }
      }

      if (query.timeoutCount) {
        const max = parseInt(query.timeoutCount)
        if (timeoutCounter < max) {
          timeoutCounter++
          return {
            statusCode: 504,
            body: { code: 504, message: 'Gateway Timeout', data: null, meta: {} },
          }
        }
        timeoutCounter = 0 // 重置
      }

      // 500 错误模拟
      if (query.error500 === '1') {
        if (errorCounter < 1) {
          errorCounter++
          return {
            statusCode: 500,
            body: { code: 500, message: '服务繁忙，请稍后重试', data: null, meta: {} },
          }
        }
        errorCounter = 0
      }

      // 空结果
      if (query.empty === '1') {
        return {
          code: 200,
          message: 'ok',
          data: { xAxis: [], series: [], pieData: [], tableData: [], summary: {}, dimensions: [] },
          meta: { queryTime: 0.1, scannedRows: 0, cacheHit: false, expressions: [] },
        }
      }

      const size = query.size || 'small'
      return generateAnalysisResult(body, size)
    },
  },

  // ═══════════════ 预设事件 ═══════════════
  {
    url: '/api/events/presets',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'ok',
      data: [
        {
          id: 'PaySuccess', name: '支付成功', nameEn: 'PaySuccess', category: '交易',
          properties: [
            { id: 'pay_method', name: '支付方式', nameEn: 'pay_method', description: '用户完成支付所使用的渠道' },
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
            { id: 'user_level', name: '用户等级', nameEn: 'user_level', description: '用户会员等级' },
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
            { id: 'user_level', name: '用户等级', nameEn: 'user_level', description: '用户会员等级' },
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
            { id: 'user_level', name: '用户等级', nameEn: 'user_level', description: '用户会员等级' },
          ],
        },
      ],
    }),
  },

  // ═══════════════ 预设属性 ═══════════════
  {
    url: '/api/properties/presets',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'ok',
      data: [
        { id: 'pay_method', name: '支付方式', type: 'string', preset: true },
        { id: 'order_amount', name: '订单金额', type: 'number', preset: true },
        { id: 'province', name: '省份', type: 'string', preset: true },
        { id: 'app_version', name: '应用版本', type: 'string', preset: true },
        { id: 'channel', name: '渠道来源', type: 'string', preset: true },
        { id: 'user_level', name: '用户等级', type: 'string', preset: true },
      ],
    }),
  },

  // ═══════════════ 属性值列表 ═══════════════
  {
    url: '/api/properties/values',
    method: 'get',
    response: ({ query }) => {
      const valuesMap = {
        pay_method: ['微信支付', '支付宝', '银联支付', 'Apple Pay'],
        province: ['广东', '北京', '上海', '浙江', '江苏', '四川', '湖北', '山东'],
        app_version: ['v2.3.0', 'v2.2.0', 'v2.1.0', 'v1.9.0'],
        channel: ['推广', '自然流量', '地推', '社群'],
        user_level: ['VIP', '高级', '中级', '初级'],
      }
      return {
        code: 200,
        message: 'ok',
        data: valuesMap[query.property] || [],
      }
    },
  },

  // ═══════════════ 书签列表 ═══════════════
  {
    url: '/api/bookmarks',
    method: 'get',
    response: ({ query, headers }) => {
      const module = query.module || 'event'
      const productId = (headers || {})['product-id'] || 'prod_001'
      // 合并预置书签 + 用户新增书签
      const preset = makeProjectBookmarks(productId)
      const saved = userBookmarks.get(productId) || []
      const all = [...preset, ...saved]
      return {
        code: 200,
        message: 'ok',
        data: all.filter(b => b.query && b.query.module === module),
      }
    },
  },

  // ═══════════════ 保存书签 ═══════════════
  {
    url: '/api/bookmarks',
    method: 'post',
    response: ({ body, headers }) => {
      const productId = (headers || {})['product-id'] || 'prod_001'
      const bookmark = {
        label: body.label || body.name,
        value: `${productId}_bm_${Date.now()}`,
        productId,
        query: body.query,
      }
      if (!userBookmarks.has(productId)) {
        userBookmarks.set(productId, [])
      }
      userBookmarks.get(productId).push(bookmark)
      return {
        code: 201,
        message: 'ok',
        data: bookmark,
      }
    },
  },

  // ═══════════════ 认证 ═══════════════
  {
    url: '/api/auth/login',
    method: 'post',
    response: ({ body }) => {
      const { email, password } = body || {}
      if (email === 'guchong@qq.com' && password === 'password1234') {
        return {
          code: 200,
          data: { token: 'mock-token-' + Date.now(), user: { id: '1', name: 'guchong', email, avatar: '' } },
          message: '登录成功',
        }
      }
      return { statusCode: 400, body: { code: 400, message: '账号或者密码错误' } }
    },
  },
  {
    url: '/api/auth/logout',
    method: 'post',
    response: () => ({ code: 200, message: 'ok', data: null }),
  },
  {
    url: '/api/user/info',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'ok',
      data: { id: '1', name: 'guchong', email: 'guchong@qq.com', avatar: '', role: '系统管理员' },
    }),
  },

  // ═══════════════ 项目管理 ═══════════════
  {
    url: '/api/projects',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'ok',
      data: [
        { productId: 'prod_001', productName: '电商交易平台', description: '核心电商业务数据分析', status: 'active', createdAt: '2025-01-15' },
        { productId: 'prod_002', productName: '用户增长引擎', description: '用户拉新与留存数据', status: 'active', createdAt: '2025-03-20' },
        { productId: 'prod_003', productName: '金融风控系统', description: '实时风控与反欺诈分析', status: 'active', createdAt: '2025-06-10' },
        { productId: 'prod_004', productName: '内容推荐平台', description: '推荐算法效果评估', status: 'inactive', createdAt: '2025-09-01' },
        { productId: 'prod_005', productName: '物流监控大盘', description: '物流时效与异常监控', status: 'active', createdAt: '2026-01-05' },
      ],
    }),
  },
]
