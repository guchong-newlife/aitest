<template>
  <div class="event-unit-header">
    <span class="drag-handle" title="拖拽排序">⋮⋮</span>
    <span class="unit-label">
      <span class="badge" :class="`badge-${badgeType}`">{{ badgeLetter }}</span>
      {{ title }}
      <span v-if="badgeType === 'custom'" class="unit-type-tag">自定义</span>
    </span>
    <button class="btn-toggle" @click="$emit('toggle')">
      {{ expanded ? '▲' : '▼' }}
    </button>
    <button v-if="showCopy" class="btn-copy" @click="$emit('copy')">复制</button>
    <n-popconfirm
      positive-text="删除"
      negative-text="取消"
      @positive-click="$emit('delete')"
    >
      <template #trigger>
        <button class="btn-delete" :disabled="unitsCount <= 1">删除</button>
      </template>
      <div v-if="affectedUnitNames.length > 0">
        该单元被自定义事件 {{ affectedUnitNames.join('、') }} 引用，删除后相关表达式将重置为空
      </div>
      <div v-else>确定删除事件 {{ badgeLetter }} 吗？</div>
    </n-popconfirm>
  </div>
</template>

<script setup>
import { NPopconfirm } from 'naive-ui'

defineProps({
  badgeLetter: { type: String, required: true },
  badgeType: { type: String, default: 'regular' },
  title: { type: String, default: '' },
  expanded: { type: Boolean, default: true },
  unitsCount: { type: Number, default: 1 },
  affectedUnitNames: { type: Array, default: () => [] },
  showCopy: { type: Boolean, default: false },
})

defineEmits(['toggle', 'copy', 'delete'])
</script>
