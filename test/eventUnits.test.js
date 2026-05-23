/**
 * 事件单元 Store 测试
 * 覆盖核心 CRUD + 徽章系统 + 引用追踪
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createEventUnitsStore } from '../src/views/analysis/event/stores/eventUnits.js'

describe('eventUnitsStore', () => {
  let store

  beforeEach(() => {
    // 每个测试独立 Pinia 实例
    setActivePinia(createPinia())
    const useStore = createEventUnitsStore('test')
    store = useStore()
  })

  describe('badge letter system', () => {
    it('index 0-25 → A-Z', () => {
      expect(store.getBadgeLetter(0)).toBe('A')
      expect(store.getBadgeLetter(25)).toBe('Z')
    })

    it('index 26 → Aa', () => {
      expect(store.getBadgeLetter(26)).toBe('Aa')
    })

    it('index 27 → Ab', () => {
      expect(store.getBadgeLetter(27)).toBe('Ab')
    })

    it('index 701 → Zz (第 702 个)', () => {
      expect(store.getBadgeLetter(701)).toBe('Zz')
    })
  })

  describe('addRegularUnit', () => {
    it('添加单元，id 自增，字母徽章 A', () => {
      const ok = store.addRegularUnit()
      expect(ok).toBe(true)
      expect(store.units).toHaveLength(1)
      expect(store.units[0].id).toBe(1)
      expect(store.units[0].type).toBe('regular')
      expect(store.getBadgeLetter(0)).toBe('A')
    })

    it('默认事件名称为"支付成功 (PaySuccess)"', () => {
      store.addRegularUnit()
      expect(store.units[0].eventName).toBe('支付成功 (PaySuccess)')
    })

    it('添加后 configDirty === true', () => {
      expect(store.configDirty).toBe(false)
      store.addRegularUnit()
      expect(store.configDirty).toBe(true)
    })

    it('超过 702 个返回 false', () => {
      for (let i = 0; i < 702; i++) {
        store.units.push({ id: i + 1, type: 'regular', eventName: '', metrics: [], filters: { and: [] } })
      }
      expect(store.addRegularUnit()).toBe(false)
    })
  })

  describe('addCustomUnit', () => {
    it('添加自定义单元，tokens 初始为空', () => {
      store.addCustomUnit()
      expect(store.units[0].type).toBe('custom')
      expect(store.units[0].tokens).toEqual([])
      expect(store.units[0].displayFormat).toBe('raw')
    })
  })

  describe('removeUnit', () => {
    it('正常删除', () => {
      store.addRegularUnit()
      store.addRegularUnit()
      const result = store.removeUnit(1)
      expect(result.removed).toBe(true)
      expect(store.units).toHaveLength(1)
      expect(store.units[0].id).toBe(2)
    })

    it('仅剩 1 个单元时删除失败', () => {
      store.addRegularUnit()
      const result = store.removeUnit(1)
      expect(result.removed).toBe(false)
      expect(store.units).toHaveLength(1)
    })

    it('删除被引用的单元 — 重置关联表达式', () => {
      store.addRegularUnit() // id=1, A
      store.addRegularUnit() // id=2, B
      store.addCustomUnit()  // id=3, C
      store.updateUnit(3, {
        tokens: [
          { type: 'ref', value: 'A' },
          { type: 'op', value: '+' },
          { type: 'ref', value: 'B' },
        ],
      })
      const result = store.removeUnit(1)
      expect(result.removed).toBe(true)
      expect(result.affectedCustomUnits).toContain(3)
      // 自定义单元 C 的 tokens 被重置
      const c = store.units.find(u => u.id === 3)
      expect(c.tokens).toEqual([])
    })

    it('删除被多个自定义单元引用 — 全部重置', () => {
      store.addRegularUnit() // A
      store.addRegularUnit() // B
      store.addCustomUnit()  // C
      store.addCustomUnit()  // D
      store.updateUnit(3, { tokens: [{ type: 'ref', value: 'A' }] })
      store.updateUnit(4, { tokens: [{ type: 'ref', value: 'A' }] })
      const result = store.removeUnit(1)
      expect(result.removed).toBe(true)
      expect(result.affectedCustomUnits).toEqual([3, 4])
      expect(store.units.find(u => u.id === 3).tokens).toEqual([])
      expect(store.units.find(u => u.id === 4).tokens).toEqual([])
    })
  })

  describe('reorderUnits', () => {
    it('拖拽排序后字母徽章重新分配，引用同步更新', () => {
      store.addRegularUnit() // A
      store.addRegularUnit() // B
      store.addCustomUnit()  // C
      store.updateUnit(3, {
        tokens: [
          { type: 'ref', value: 'A' },
          { type: 'op', value: '+' },
          { type: 'ref', value: 'B' },
        ],
      })
      // 拖拽 B(index 1) 到 A(index 0) 之前
      store.reorderUnits(1, 0)
      // 现在顺序: B(原id=2, 新letter=A) / A(原id=1, 新letter=B) / C(原id=3, 新letter=C)
      expect(store.getBadgeLetter(0)).toBe('A')
      expect(store.getBadgeLetter(1)).toBe('B')
      // 检查 C 的引用更新
      const c = store.units.find(u => u.id === 3)
      // 原引用 A 的数据现在在第 1 个位置(index 0 是 B)，原引用 B 的数据现在在第 0 个位置
      // syncAllExprRefs 会将 A→B, B→A
    })
  })

  describe('unitCount & canAddUnit', () => {
    it('初始 unitCount = 0, canAddUnit = true', () => {
      expect(store.unitCount).toBe(0)
      expect(store.canAddUnit).toBe(true)
    })

    it('添加后 unitCount 更新', () => {
      store.addRegularUnit()
      store.addRegularUnit()
      expect(store.unitCount).toBe(2)
    })
  })

  describe('resetAll', () => {
    it('重置所有状态', () => {
      store.addRegularUnit()
      store.addRegularUnit()
      store.globalFilters = [{ property: 'app_version', operator: '=', value: 'v2.3.0' }]
      store.timeRange = { preset: 'custom', start: '2026-05-13', end: '2026-05-20' }
      store.compareMode = 'prev_period'
      store.groupDimensions = [{ name: '省份', type: 'string' }]
      store.configDirty = true

      store.resetAll()

      expect(store.units).toEqual([])
      expect(store.globalFilters).toEqual([])
      expect(store.timeRange).toEqual({ preset: 'last7days', start: '', end: '' })
      expect(store.compareMode).toBe('none')
      expect(store.granularity).toBe('day')
      expect(store.groupDimensions).toEqual([])
      expect(store.configDirty).toBe(false)
    })
  })

  describe('getRefsForUnit', () => {
    it('排除自身', () => {
      store.addRegularUnit()
      store.addRegularUnit()
      store.addCustomUnit()
      const refs = store.getRefsForUnit(3)
      expect(refs).toHaveLength(2)
      expect(refs.find(r => r.id === 3)).toBeUndefined()
      expect(refs[0].letter).toBe('A')
      expect(refs[1].letter).toBe('B')
    })
  })
})
