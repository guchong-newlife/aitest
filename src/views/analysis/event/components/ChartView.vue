<template>
  <div class="chart-view">
    <div v-if="!chartData || !chartData.xAxis || chartData.xAxis.length === 0" class="empty-state">
      <div class="empty-icon">📊</div>
      <div>当前条件下无数据，请调整筛选条件</div>
    </div>
    <div v-else ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { toRef } from 'vue'
import { useChart } from '../composables/useChart.js'

const props = defineProps({
  chartData: { type: Object, default: null },
  chartType: { type: String, default: 'line' },
  dimVisibility: { type: Object, default: () => ({}) },
})

const { chartRef } = useChart(
  toRef(props, 'chartType'),
  toRef(props, 'chartData'),
  toRef(props, 'dimVisibility')
)
</script>

<style scoped>
.chart-view {
  width: 100%;
  height: 100%;
}
.chart-container {
  width: 100%;
  height: 100%;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #94a3b8;
  font-size: 13px;
}
.empty-icon {
  font-size: 36px;
  margin-bottom: 8px;
}
</style>
