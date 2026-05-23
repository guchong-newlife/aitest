/**
 * 统一请求模块 —— 基于 axios 的二次封装。
 *
 * ── 调用链路 ──
 * 调用方 (LoginView / 业务组件)
 *   → request.get(url, params) 或 request.post(url, params)
 *     → filterParams(params)         // 过滤空值
 *     → getCache(url, filtered)      // POST 缓存命中 → 直接返回
 *     → enqueue(factory)             // 入并发队列
 *       → axiosInstance.request()    // 实际 HTTP 请求
 *         → 请求拦截器: 注入 Authorization (Bearer token)
 *         → 响应拦截器: 解包 res.data / 统一错误包装
 *     → setCache(url, filtered, promise)  // POST 写入缓存
 *
 * ── 导出一览 ──
 *   default: request  { get, post, put, delete, patch }
 *   named:    clearCache, getToken, setToken, removeToken
 *
 * @module request
 */

import axios from 'axios'
import { getCache, setCache, clearCache } from './cache'
import { enqueue } from './queue'

const TOKEN_KEY = 'token'
const PRODUCT_ID_KEY = 'currentProductId'

const instance = axios.create({
  baseURL: '/',
  timeout: 3000,
})

/**
 * 请求拦截器 —— 注入 Authorization 和 Product-Id 头。
 * token 由登录成功后 setToken() 写入。
 * productId 由项目切换时 setProductId() 写入。
 */
instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  const productId = getProductId()
  if (productId) {
    config.headers['Product-Id'] = productId
  }
  return config
})

/**
 * 响应拦截器 —— 成功时解包 data，失败时提取 message 统一为 Error。
 */
instance.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.message || err.message || '请求失败'
    const error = new Error(msg)
    error.code = err.code
    error.name = err.name
    error.response = err.response
    return Promise.reject(error)
  },
)

/**
 * 过滤 params 中值为空字符串 / null / undefined 的 key。
 * 避免无效参数污染 query string 或 request body。
 * @param {object} params
 * @returns {object}
 */
function filterParams(params) {
  if (!params) return {}
  const result = {}
  for (const [key, val] of Object.entries(params)) {
    if (val === '' || val === null || val === undefined) continue
    result[key] = val
  }
  return result
}

/**
 * 创建指定 HTTP method 的请求函数。
 *
 * - GET: 过滤后参数作为 query params
 * - POST: 过滤后参数作为 body，且 (url + 过滤后参数) 缓存 5 分钟
 * - 登录接口 /api/login 不缓存
 *
 * @param {string} method - HTTP method
 * @returns {(url: string, params: object) => Promise}
 */
function createRequest(method) {
  return (url, params, options = {}) => {
    const filtered = filterParams(params)

    const factory = () =>
      instance.request({
        url,
        method,
        [method === 'get' ? 'params' : 'data']: filtered,
        ...options,
      })

    if (method === 'post' && url !== '/api/login') {
      const cached = getCache(url, filtered)
      if (cached) return cached

      const promise = enqueue(factory)
      setCache(url, filtered, promise)
      return promise
    }

    return enqueue(factory)
  }
}

const request = {
  get: createRequest('get'),
  post: createRequest('post'),
  put: createRequest('put'),
  delete: createRequest('delete'),
  patch: createRequest('patch'),
}

export default request
export { clearCache }

// ── Token 管理 ──

/**
 * 从 localStorage 读取 token。
 * @returns {string | null}
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

/**
 * 写入 token 到 localStorage。登录成功后调用。
 * @param {string} token
 */
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

/**
 * 移除 token。登出时调用。
 */
export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// ── ProductId 管理 ──

/**
 * 从 localStorage 读取当前项目 productId。
 * @returns {string | null}
 */
export function getProductId() {
  return localStorage.getItem(PRODUCT_ID_KEY) || ''
}

/**
 * 设置当前项目 productId 到 localStorage。项目切换时调用。
 * @param {string} productId
 */
export function setProductId(productId) {
  localStorage.setItem(PRODUCT_ID_KEY, productId)
}
