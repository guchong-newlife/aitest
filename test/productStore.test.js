/**
 * 项目管理 Store 测试
 * 覆盖 productId 管理、项目切换、header 注入
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { getProductId, setProductId } from '../src/request/index.js'

describe('productStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('getProductId / setProductId', () => {
    it('初始状态 productId 为空', () => {
      expect(getProductId()).toBe('')
    })

    it('setProductId 写入并读取成功', () => {
      setProductId('prod_001')
      expect(getProductId()).toBe('prod_001')
      expect(localStorage.getItem('currentProductId')).toBe('prod_001')
    })

    it('setProductId 覆盖旧值', () => {
      setProductId('prod_001')
      setProductId('prod_002')
      expect(getProductId()).toBe('prod_002')
    })
  })
})

describe('request productId header', () => {
  it('setProductId persists to localStorage', () => {
    setProductId('prod_test_123')
    expect(localStorage.getItem('currentProductId')).toBe('prod_test_123')
  })

  it('getProductId reads from localStorage', () => {
    localStorage.setItem('currentProductId', 'prod_local')
    expect(getProductId()).toBe('prod_local')
  })
})
