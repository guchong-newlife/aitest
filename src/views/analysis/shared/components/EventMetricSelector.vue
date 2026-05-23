<template>
  <div class="ev-row">
    <div class="ev-row-label">
      选择事件与指标 <span class="hint">— 待分析的目标行为事件与指标</span>
    </div>
    <div class="ev-row-content metrics-row">
      <n-select
        filterable
        :value="eventName"
        :options="eventOptions"
        placeholder="选择事件"
        style="min-width: 220px; max-width: 300px"
        @update:value="$emit('update:eventName', $event)"
      />
      <n-cascader
        :value="metricValue"
        :options="cascaderOptions"
        placeholder="选择指标"
        :check-strategy="'child'"
        :show-path="true"
        expand-trigger="click"
        clearable
        style="min-width: 180px; max-width: 300px"
        @update:value="$emit('update:metric', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { NSelect, NCascader } from 'naive-ui'

defineProps({
  eventName: { type: String, default: '' },
  metricValue: { type: [String, null], default: null },
  eventOptions: { type: Array, default: () => [] },
  cascaderOptions: { type: Array, default: () => [] },
})

defineEmits(['update:eventName', 'update:metric'])
</script>
