/**
 * POST 请求缓存模块 —— 相同 url + 参数 5 分钟内复用首次响应。
 *
 * 缓存的是请求 Promise 本身而非返回值，因此高并发下对同一接口的多个
 * 调用会共享同一个 in-flight Promise，不会发出重复请求。
 *
 * 调用链: request/index.js (createRequest) → cache.js (getCache / setCache)
 *
 * @module request/cache
 */

/** @type {Map<string, { promise: Promise, timestamp: number }>} */
const store = new Map()

/** 缓存有效期 5 分钟 */
const TTL = 5 * 60 * 1000

/**
 * 构造缓存键。
 * JSON.stringify 对循环引用会抛错，此时退化为 String()。
 * @param {string} url
 * @param {object} data
 * @returns {string}
 */
function buildKey(url, data) {
  try {
    return `${url}::${JSON.stringify(data)}`
  } catch {
    return `${url}::${String(data)}`
  }
}

/**
 * 读取缓存。过期自动清除并返回 undefined。
 * @param {string} url
 * @param {object} data
 * @returns {Promise | undefined}
 */
export function getCache(url, data) {
  const key = buildKey(url, data)
  const entry = store.get(key)
  if (!entry) return undefined
  if (Date.now() - entry.timestamp > TTL) {
    store.delete(key)
    return undefined
  }
  return entry.promise
}

/**
 * 写入缓存。
 * @param {string} url
 * @param {object} data
 * @param {Promise} promise - 请求 Promise
 */
export function setCache(url, data, promise) {
  const key = buildKey(url, data)
  store.set(key, { promise, timestamp: Date.now() })
}

/**
 * 清空全部缓存，可用于登出或手动失效场景。
 */
export function clearCache() {
  store.clear()
}
