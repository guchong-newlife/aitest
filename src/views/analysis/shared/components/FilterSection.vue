<template>
  <div class="ev-row">
    <div class="ev-row-label">
      {{ label }} <span class="hint">— {{ hint }}</span>
    </div>
    <div class="ev-row-content" style="flex-direction: column; align-items: stretch">
      <div
        v-for="(andGroup, ai) in (filters?.and || [])"
        :key="ai"
        class="filter-group"
        :class="{ 'has-or': andGroup.or.length > 1 }"
      >
        <div
          v-for="(cond, ci) in andGroup.or"
          :key="ci"
          class="filter-row"
          :style="ci > 0 ? 'margin-left:32px; border-left:2px solid #FF9800; padding-left:10px;' : ''"
        >
          <span v-if="ci === 0" class="logic and">且</span>
          <span v-else class="logic or">或</span>
          <n-select
            :value="cond.property"
            :options="propertyOptions"
            placeholder="— 选择属性 —"
            size="small"
            style="width:130px"
            @update:value="v => $emit('update', changeFilter(ai, ci, 'property', v))"
          />
          <n-select
            :value="cond.operator"
            :options="operatorOptions"
            placeholder="操作符"
            size="small"
            style="width:90px"
            @update:value="v => $emit('update', changeFilter(ai, ci, 'operator', v))"
          />
          <n-select
            v-if="cond.property"
            :value="cond.value"
            :options="valueOptions(cond.property)"
            placeholder="值"
            size="small"
            style="width:130px"
            @update:value="v => $emit('update', changeFilter(ai, ci, 'value', v))"
          />
          <n-input
            v-else
            :value="cond.value"
            placeholder="值"
            size="small"
            style="width:110px"
            @update:value="v => $emit('update', changeFilter(ai, ci, 'value', v))"
          />
          <n-button text size="tiny" type="error" @click="$emit('update', removeOne(ai, ci))">✕</n-button>
        </div>
      </div>
      <div style="margin-top: 4px">
        <n-button size="tiny" dashed @click="$emit('update', addAnd())">+ 且条件</n-button>
        <n-button size="tiny" dashed style="margin-left: 4px" @click="$emit('update', addOr())">+ 或条件</n-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { NSelect, NButton, NInput } from 'naive-ui'
import { FILTER_OPERATORS, PROPERTY_VALUES } from '../../event/utils/constants.js'

const props = defineProps({
  label: { type: String, default: '属性筛选' },
  hint: { type: String, default: '仅对此事件生效' },
  filters: { type: Object, default: () => ({ and: [] }) },
  propertyOptions: { type: Array, default: () => [] },
})

defineEmits(['update'])

const operatorOptions = FILTER_OPERATORS.map(o => ({ label: o.label, value: o.value }))

function clone() {
  return JSON.parse(JSON.stringify(props.filters || { and: [] }))
}

function valueOptions(property) {
  const vals = PROPERTY_VALUES[property] || []
  return vals.map(v => ({ label: v, value: v }))
}

function changeFilter(ai, ci, key, value) {
  const f = clone()
  f.and[ai].or[ci][key] = value
  return f
}

function removeOne(ai, ci) {
  const f = clone()
  f.and[ai].or.splice(ci, 1)
  if (f.and[ai].or.length === 0) f.and.splice(ai, 1)
  if (f.and.length === 0) f.and = [{ or: [{ property: '', operator: '=', value: '' }] }]
  return f
}

function addAnd() {
  const f = clone()
  f.and.push({ or: [{ property: '', operator: '=', value: '' }] })
  return f
}

function addOr() {
  const f = clone()
  if (f.and.length === 0) {
    f.and.push({ or: [{ property: '', operator: '=', value: '' }] })
  } else {
    f.and[f.and.length - 1].or.push({ property: '', operator: '=', value: '' })
  }
  return f
}
</script>
