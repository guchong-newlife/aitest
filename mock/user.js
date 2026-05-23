/**
 * Mock API —— vite-plugin-mock 开发环境拦截。
 *
 * 所有 export default [] 中的路由在 dev server 中被拦截，
 * 生产构建不包含此文件。
 *
 * ── 接口列表 ──
 * POST /api/login  登录: code=200 + token (凭据正确) / HTTP 400 + "账号或者密码错误"
 * GET  /api/user   用户信息
 * POST /api/user   创建用户
 * GET  /api/list   数据列表
 */

export default [
  // ── 登录 ──
  {
    url: '/api/login',
    method: 'post',
    /**
     * 登录校验 —— 硬编码凭据: guchong@qq.com / password1234
     * @param {object} body - { email, password }
     */
    response: ({ body }) => {
      const { email, password } = body
      if (email === 'guchong@qq.com' && password === 'password1234') {
        return {
          code: 200,
          data: { token: 'mock-token-' + Date.now() },
          message: '登录成功',
        }
      }
      return {
        statusCode: 400,
        body: {
          code: 400,
          message: '账号或者密码错误',
        },
      }
    },
  },

  // ── 用户信息 ──
  {
    url: '/api/user',
    method: 'get',
    response: () => ({
      code: 200,
      data: {
        id: 1,
        name: 'guchong',
        role: 'admin',
      },
      message: 'ok',
    }),
  },

  // ── 创建用户 ──
  {
    url: '/api/user',
    method: 'post',
    response: ({ body }) => ({
      code: 200,
      data: { id: Date.now(), ...body },
      message: 'created',
    }),
  },

  // ── 数据列表 ──
  {
    url: '/api/list',
    method: 'get',
    response: () => ({
      code: 200,
      data: [
        { id: 1, title: 'Item 1' },
        { id: 2, title: 'Item 2' },
      ],
      message: 'ok',
    }),
  },
]
