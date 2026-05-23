/**
 * 事件单元管理 Store — 工厂函数
 * 对应设计文档 §3.3.1
 *
 * 通过 moduleNamespace 实现不同分析模块间的状态隔离。
 */
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { PRESET_EVENTS, BASIC_METRICS } from '../utils/constants.js'

/**
 * 工厂函数：每个分析模块调用一次，传入 moduleNamespace 创建独立 Store
 * @param {string} moduleNamespace - 模块标识 (如 'event', 'funnel', 'retention')
 */
export function createEventUnitsStore(moduleNamespace) {
  const storeId = `eventUnits-${moduleNamespace}`

  return defineStore(storeId, () => {
    // ── 状态 ──
    const namespace = moduleNamespace
    const units = ref([])
    const globalFilters = ref([])
    const timeRange = ref({ preset: 'last7days', start: '', end: '' })
    const compareMode = ref('none')
    const timeMode = ref('static')
    const granularity = ref('day')
    const groupDimensions = ref([])
    const configDirty = ref(false)
    let nextId = 1

    // ── 字母徽章系统 ──
    const MAX_UNITS = 702

    function getBadgeLetter(index) {
      if (index < 26) {
        return String.fromCharCode(65 + index) // A-Z
      }
      const i = index - 26
      const first = String.fromCharCode(65 + Math.floor(i / 26))
      const second = String.fromCharCode(97 + (i % 26))
      return first + second // Aa, Ab, ... Zz
    }

    /** 供自定义单元引用的其他单元列表（排除自身） */
    function getRefsForUnit(excludeId) {
      return units.value
        .map((u, i) => ({ letter: getBadgeLetter(i), ...u }))
        .filter(u => u.id !== excludeId)
    }

    /** 当前事件单元总数 */
    const unitCount = computed(() => units.value.length)

    /** 检查是否可以添加新单元 */
    const canAddUnit = computed(() => units.value.length < MAX_UNITS)

    // ── 操作方法 ──
    function addRegularUnit() {
      if (units.value.length >= MAX_UNITS) return false
      const id = nextId++
      const firstEvent = PRESET_EVENTS[0]
      units.value.push({
        id, type: 'regular',
        eventName: `${firstEvent.name} (${firstEvent.id})`,
        metrics: [{ name: BASIC_METRICS[0] }],
        filters: { and: [{ or: [{ property: '', operator: '=', value: '' }] }] },
      })
      markConfigDirty()
      return true
    }

    function addCustomUnit() {
      if (units.value.length >= MAX_UNITS) return false
      const id = nextId++
      units.value.push({
        id, type: 'custom',
        tokens: [],
        displayFormat: 'raw',
      })
      markConfigDirty()
      return true
    }

    /**
     * 删除事件单元（含引用检查）
     * @returns {{removed: boolean, affectedCustomUnits: number[]}}
     */
    function removeUnit(id) {
      const idx = units.value.findIndex(u => u.id === id)
      if (idx < 0) return { removed: false, affectedCustomUnits: [] }

      // 仅剩 1 个单元时不允许删除
      if (units.value.length <= 1) return { removed: false, affectedCustomUnits: [] }

      // 检查是否被任何自定义单元引用
      const affected = []
      const letter = getBadgeLetter(idx)
      for (const u of units.value) {
        if (u.type === 'custom' && u.tokens.some(t => t.type === 'ref' && t.value === letter)) {
          affected.push(u.id)
        }
      }

      units.value.splice(idx, 1)

      // 将被影响的自定义单元表达式重置为初始状态
      for (const customId of affected) {
        const unit = units.value.find(u => u.id === customId)
        if (unit && unit.type === 'custom') {
          unit.tokens = []
        }
      }

      markConfigDirty()
      return { removed: true, affectedCustomUnits: affected }
    }

    /**
     * 更新所有自定义单元 token 中的字母引用
     * 拖拽排序后，各单元 index 发生变化，需将 token ref 值同步到新的 badge letter
     */
    function syncAllExprRefs(oldUnits) {
      for (const unit of units.value) {
        if (unit.type !== 'custom') continue
        for (const token of unit.tokens) {
          if (token.type !== 'ref') continue
          const oldIdx = oldUnits.findIndex(u =>
            u.type !== 'custom' && getBadgeLetter(oldUnits.indexOf(u)) === token.value
          )
          if (oldIdx >= 0) {
            const oldUnit = oldUnits[oldIdx]
            const newIdx = units.value.findIndex(u => u.id === oldUnit.id)
            if (newIdx >= 0) {
              token.value = getBadgeLetter(newIdx)
            }
          }
        }
      }
    }

    function reorderUnits(fromIdx, toIdx) {
      const snapshot = [...units.value]
      const [item] = units.value.splice(fromIdx, 1)
      units.value.splice(toIdx, 0, item)
      syncAllExprRefs(snapshot)
      markConfigDirty()
    }

    function updateUnit(id, patch) {
      const unit = units.value.find(u => u.id === id)
      if (unit) {
        Object.assign(unit, patch)
        markConfigDirty()
      }
    }

    // ── 监听全局配置变更，同步 configDirty ──
    watch(
      [globalFilters, timeRange, compareMode, timeMode, granularity, groupDimensions],
      () => { configDirty.value = true },
      { deep: true }
    )

    function copyUnit(id) {
      if (units.value.length >= MAX_UNITS) return null
      const idx = units.value.findIndex(u => u.id === id)
      if (idx < 0) return null
      const cloned = JSON.parse(JSON.stringify(units.value[idx]))
      cloned.id = nextId++
      units.value.splice(idx + 1, 0, cloned)
      markConfigDirty()
      return cloned.id
    }

    function markConfigDirty() {
      configDirty.value = true
    }

    function clearConfigDirty() {
      configDirty.value = false
    }

    function resetAll() {
      units.value = []
      globalFilters.value = []
      timeRange.value = { preset: 'last7days', start: '', end: '' }
      compareMode.value = 'none'
      timeMode.value = 'static'
      granularity.value = 'day'
      groupDimensions.value = []
      configDirty.value = false
      nextId = 1
    }

    return {
      namespace, units, globalFilters, timeRange, compareMode, timeMode,
      granularity, groupDimensions, configDirty, unitCount, canAddUnit,
      getBadgeLetter, getRefsForUnit, addRegularUnit, addCustomUnit,
      removeUnit, reorderUnits, syncAllExprRefs, updateUnit, copyUnit,
      markConfigDirty, clearConfigDirty, resetAll,
    }
  })  // 返回 useStore 函数（不立即调用，由消费方调用）
}

// 预置常用模块 Store
export const useEventUnitsStore = createEventUnitsStore('event')
export const useFunnelUnitsStore = createEventUnitsStore('funnel')
export const useRetentionUnitsStore = createEventUnitsStore('retention')
