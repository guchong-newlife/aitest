/**
 * 事件分析 API 请求封装
 * 基于 src/request 统一请求模块。
 */
import request from '@/request'

/**
 * 执行分析查询
 * @param {import('../types/eventAnalysis').AnalysisPayload} payload
 * @param {AbortSignal} [signal]
 */
export function queryAnalysis(payload, signal) {
  return request.post('/api/analysis/query', payload, { signal, timeout: 30000 })
}

/** 获取预设事件列表 */
export function fetchPresetEvents() {
  return request.get('/api/events/presets')
}

/** 获取预设属性列表 */
export function fetchPresetProperties() {
  return request.get('/api/properties/presets')
}

/**
 * 获取属性可选值
 * @param {string} property
 */
export function fetchPropertyValues(property) {
  return request.get('/api/properties/values', { property })
}

/**
 * 获取书签列表
 * @param {string} module
 */
export function fetchBookmarks(module) {
  return request.get('/api/bookmarks', { module })
}

/**
 * 保存书签
 * @param {string} label - 书签名称
 * @param {object} query - 完整查询配置
 */
export function saveBookmark(label, query) {
  return request.post('/api/bookmarks', { label, query })
}

/** 获取用户信息 */
export function fetchUserInfo() {
  return request.get('/api/user/info')
}

/**
 * 登录
 * @param {string} email
 * @param {string} password
 */
export function login(email, password) {
  return request.post('/api/login', { email, password })
}

/** 退出登录 */
export function logout() {
  return request.post('/api/auth/logout')
}
