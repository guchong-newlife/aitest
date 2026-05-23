<template>
  <div class="dimension-toggles" v-if="tags.length > 0">
    <span class="toggle-label">按分组维度显隐：</span>
    <span
      v-for="tag in tags"
      :key="tag.key"
      class="dim-tag"
      :class="{ on: isVisible(tag.key) }"
      @click="toggle(tag.key)"
    >
      <span class="dot" :style="{ background: tag.color }"></span>
      {{ tag.label }}
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  dimensions: { type: Array, default: () => [] },
  dimVisibility: { type: Object, default: () => ({}) },
  result: { type: Object, default: null },
})

const emit = defineEmits(['toggle'])

const DIM_COLORS = ['#1a73e8', '#FF9800', '#00B280', '#9C27B0', '#E91E63', '#f44336', '#607D8B', '#795548']

const tags = computed(() => {
  const list = []

  // Group dimensions
  const dims = props.result?.dimensions || props.dimensions || []
  dims.forEach((d, i) => {
    const name = typeof d === 'string' ? d : d.name || d
    list.push({
      key: name,
      label: name,
      color: DIM_COLORS[i % DIM_COLORS.length],
    })
  })

  // Series-based dimension labels
  const series = props.result?.series || []
  series.forEach((s, i) => {
    if (!list.find(t => t.key === s.name)) {
      list.push({
        key: s.name,
        label: s.name,
        color: DIM_COLORS[(dims.length + i) % DIM_COLORS.length],
      })
    }
  })

  return list
})

function isVisible(key) {
  return props.dimVisibility[key] !== false
}

function toggle(key) {
  emit('toggle', key)
}
</script>

<style scoped>
.dimension-toggles {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
}
.toggle-label {
  font-size: 12px;
  color: #475669;
}
.dim-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 10px;
  border-radius: 13px;
  font-size: 11px;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #475669;
  transition: all .15s;
  user-select: none;
}
.dim-tag.on {
  background: #e8f0fe;
  color: #1a73e8;
  border-color: #1a73e8;
}
.dim-tag:hover {
  border-color: #1a73e8;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
</style>
