<template>
  <div class="global-config">
    <!-- 全局属性筛选 -->
    <div class="field-row">
      <div class="ev-row-label">
        全局属性筛选 <span class="hint">— 对所有分析事件统一生效，与各事件自身筛选取交集</span>
      </div>
      <div class="ev-row-content">
        <div
          v-for="(filter, fi) in globalFilters"
          :key="fi"
          class="filter-row"
          style="flex: none"
        >
          <n-select
            :value="filter.property"
            :options="propertyOptions"
            placeholder="属性"
            size="small"
            style="width:150px"
            @update:value="v => updateGlobalFilter(fi, 'property', v)"
          />
          <n-select
            :value="filter.operator"
            :options="operatorOptions"
            placeholder="操作符"
            size="small"
            style="width:70px"
            @update:value="v => updateGlobalFilter(fi, 'operator', v)"
          />
          <n-select
            v-if="filter.property"
            :value="filter.value"
            :options="valueOptions(filter.property)"
            placeholder="值"
            size="small"
            style="width:150px"
            @update:value="v => updateGlobalFilter(fi, 'value', v)"
          />
          <n-input
            v-else
            :value="filter.value"
            placeholder="值"
            size="small"
            style="width:150px"
            @update:value="v => updateGlobalFilter(fi, 'value', v)"
          />
          <n-button text size="tiny" type="error" @click="removeGlobalFilter(fi)">✕</n-button>
        </div>
        <n-button size="tiny" dashed @click="addGlobalFilter">+ 全局属性</n-button>
      </div>
    </div>

    <!-- 查询时间范围 -->
    <div class="field-row">
      <div class="ev-row-label">
        查询时间范围 <span class="hint">— 指定分析数据的时间窗口</span>
      </div>
      <div class="ev-row-content">
        <n-select
          :value="timeRange.preset"
          :options="timePresetOptions"
          size="small"
          style="width:110px"
          @update:value="onPresetChange"
        />
        <n-date-picker
          v-if="timeRange.preset === 'custom'"
          type="daterange"
          :formatted-value="dateRange"
          value-format="yyyy-MM-dd"
          size="small"
          style="width:260px"
          @update:formatted-value="onDateChange"
        />
        <span class="sep" style="margin-left:12px">对比：</span>
        <n-select
          :value="compareMode"
          :options="compareOptions"
          size="small"
          style="width:110px"
          @update:value="v => $emit('update:compareMode', v)"
        />
        <span class="sep" style="margin-left:12px">模式：</span>
        <label
          v-for="opt in timeModeOptions"
          :key="opt.value"
          style="display:flex;align-items:center;gap:3px;font-size:12px;cursor:pointer;margin:0;"
        >
          <input
            type="radio"
            name="timeMode"
            :value="opt.value"
            :checked="timeMode === opt.value"
            @change="$emit('update:timeMode', opt.value)"
          />
          {{ opt.label }}
        </label>
        <span class="sep" style="margin-left:12px">粒度：</span>
        <n-select
          :value="granularity"
          :options="granularityOpts"
          size="small"
          style="width:90px"
          @update:value="v => $emit('update:granularity', v)"
        />
      </div>
    </div>

    <!-- 分组维度 -->
    <div class="field-row">
      <div class="ev-row-label">
        分组维度（可多选） <span class="hint">— 按属性对结果分组，支持数值区间和时间聚合</span>
      </div>
      <div class="ev-row-content">
        <n-select
          :value="null"
          :options="availableDimensionOpts"
          placeholder="选择维度"
          size="small"
          style="min-width:180px"
          @update:value="onAddDimension"
        />
        <span class="sep" style="margin-left:8px">已选：</span>
        <span v-for="dim in groupDimensions" :key="dim.name" class="dim-tag">
          {{ dim.name }}
          <button class="dim-tag-close" @click="removeDimension(dim)">✕</button>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { NSelect, NInput, NButton, NDatePicker } from 'naive-ui'
import {
  TIME_PRESETS, GRANULARITY_OPTIONS, COMPARE_MODE_OPTIONS, TIME_MODE_OPTIONS,
  FILTER_OPERATORS, PRESET_PROPERTIES, PROPERTY_VALUES,
  isGranularityAvailable, calcSpanDays, MAX_GROUP_DIMENSIONS,
} from '../../event/utils/constants.js'

const props = defineProps({
  globalFilters: { type: Array, default: () => [] },
  timeRange: { type: Object, default: () => ({ preset: 'last7days', start: '', end: '' }) },
  compareMode: { type: String, default: 'none' },
  timeMode: { type: String, default: 'static' },
  granularity: { type: String, default: 'day' },
  groupDimensions: { type: Array, default: () => [] },
})

const emit = defineEmits([
  'update:globalFilters', 'update:timeRange', 'update:compareMode',
  'update:timeMode', 'update:granularity', 'update:groupDimensions',
])

const propertyOptions = PRESET_PROPERTIES.map(p => ({ label: p.name, value: p.id }))
const operatorOptions = FILTER_OPERATORS.map(o => ({ label: o.label, value: o.value }))
const timePresetOptions = TIME_PRESETS.map(t => ({ label: t.label, value: t.value }))
const compareOptions = COMPARE_MODE_OPTIONS
const timeModeOptions = TIME_MODE_OPTIONS

function valueOptions(property) {
  const vals = PROPERTY_VALUES[property] || []
  return vals.map(v => ({ label: v, value: v }))
}

const availableDimensionOpts = computed(() => {
  const usedNames = props.groupDimensions.map(d => d.name)
  return PRESET_PROPERTIES
    .filter(p => !usedNames.includes(p.name))
    .map(p => ({ label: p.name, value: p.id }))
})

const granularityOpts = computed(() => {
  let spanDays = 7
  if (props.timeRange.preset === 'custom' && props.timeRange.start && props.timeRange.end) {
    spanDays = calcSpanDays(props.timeRange.start, props.timeRange.end)
  } else if (props.timeRange.preset === 'today' || props.timeRange.preset === 'yesterday') {
    spanDays = 1
  } else if (props.timeRange.preset === 'thisMonth') {
    spanDays = 30
  }
  return GRANULARITY_OPTIONS.map(g => ({
    label: g.label,
    value: g.value,
    disabled: !isGranularityAvailable(spanDays, g.value),
  }))
})

const dateRange = computed(() => {
  if (props.timeRange.start && props.timeRange.end) {
    return [props.timeRange.start, props.timeRange.end]
  }
  return null
})

function addGlobalFilter() {
  emit('update:globalFilters', [...props.globalFilters, { property: '', operator: '=', value: '' }])
}

function updateGlobalFilter(index, key, value) {
  const updated = props.globalFilters.map((f, i) => i === index ? { ...f, [key]: value } : f)
  emit('update:globalFilters', updated)
}

function removeGlobalFilter(index) {
  const updated = props.globalFilters.filter((_, i) => i !== index)
  emit('update:globalFilters', updated)
}

function onPresetChange(value) {
  if (value === 'custom') {
    emit('update:timeRange', { preset: 'custom', start: '', end: '' })
  } else {
    emit('update:timeRange', { preset: value, start: '', end: '' })
  }
}

function onDateChange(values) {
  if (values && values.length === 2) {
    const start = values[0]
    const end = values[1]
    if (start && end) {
      const span = calcSpanDays(start, end)
      if (span > 365) {
        window.$message?.warning('时间范围最多 365 天')
        return
      }
    }
    emit('update:timeRange', { preset: 'custom', start, end })
  }
}

function onAddDimension(value) {
  if (!value) return
  if (props.groupDimensions.length >= MAX_GROUP_DIMENSIONS) {
    window.$message?.warning('最多选择 10 个分组维度')
    return
  }
  const prop = PRESET_PROPERTIES.find(p => p.id === value)
  const newDim = { name: prop?.name || value, type: prop?.type || 'string' }
  emit('update:groupDimensions', [...props.groupDimensions, newDim])
}

function removeDimension(dim) {
  emit('update:groupDimensions', props.groupDimensions.filter(d => d.name !== dim.name))
}
</script>

<style scoped>
.global-config {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}
.ev-row-label {
  font-size: 12px;
  color: #475669;
  font-weight: 500;
}
.ev-row-label .hint {
  font-weight: 400;
  color: #94a3b8;
  font-size: 11px;
  margin-left: 4px;
}
.ev-row-content {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  background: #fafbfd;
  flex-wrap: wrap;
}
.sep {
  color: #94a3b8;
  font-size: 12px;
  white-space: nowrap;
}
.dim-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 11px;
  background: #e8f0fe;
  color: #1a73e8;
  border: 1px solid #1a73e8;
}
.dim-tag-close {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  font-size: 11px;
  padding: 0 2px;
}
</style>
