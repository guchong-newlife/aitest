<template>
  <div class="result-panel">
    <!-- configDirty 提示 -->
    <div v-if="configDirty && status === 'done'" class="dirty-banner">
      当前配置已变更
    </div>

    <!-- Error 消息 -->
    <div v-if="status === 'error' && errorMessage" class="error-banner">
      {{ errorMessage }}
    </div>

    <!-- Header: 图表 Tabs + 维度显隐 + 导出 -->
    <div class="result-header">
      <div class="chart-tabs">
        <button
          v-for="tab in chartTabs"
          :key="tab.key"
          :class="{ active: activeChart === tab.key }"
          @click="$emit('update:activeChart', tab.key)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="header-right">
        <DimensionToggles
          v-if="status === 'done' && result"
          :dimensions="result.dimensions || []"
          :dimVisibility="dimVisibility"
          :result="result"
          @toggle="onToggleDim"
        />
        <button
          class="btn-export"
          :disabled="!result || (!result.tableData || result.tableData.length === 0)"
          @click="exportCSV"
        >导出CSV</button>
      </div>
    </div>

    <!-- Body -->
    <div class="result-body">
      <!-- Loading -->
      <LoadingOverlay
        v-if="status === 'loading'"
        :visible="true"
        :scanCount="scanCount"
        :elapsed="elapsed"
        @cancel="$emit('cancel')"
      />

      <!-- Empty -->
      <div v-if="status === 'idle'" class="no-data">
        <div class="no-data-icon">📊</div>
        <div class="no-data-title">点击上方"开始分析"按钮查看结果</div>
        <div class="no-data-hint">可添加多个分析事件和自定义事件、配置表达式后开始分析</div>
      </div>

      <!-- Chart -->
      <div v-if="status === 'done' && result && activeChart !== 'table'" class="chart-container">
        <ChartView
          :chartData="chartDataForView"
          :chartType="activeChart === 'pie' ? 'pie' : activeChart"
          :dimVisibility="dimVisibility"
        />
      </div>

      <!-- Table -->
      <div v-if="status === 'done' && result && activeChart === 'table'" class="table-wrap">
        <TableView
          :tableData="result.tableData || []"
          :summary="result.summary"
        />
      </div>
    </div>

    <!-- Status bar -->
    <div v-if="status === 'done' && result" class="result-status">
      <span>查询耗时: {{ queryTime || 0 }}s</span>
      <span>缓存命中: {{ cacheHit ? '是' : '否' }}</span>
      <span v-if="expressionsText">表达式: {{ expressionsText }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import LoadingOverlay from '../../shared/components/LoadingOverlay.vue'
import DimensionToggles from './DimensionToggles.vue'
import ChartView from './ChartView.vue'
import TableView from './TableView.vue'

const props = defineProps({
  result: { type: Object, default: null },
  status: { type: String, default: 'idle' },
  errorMessage: { type: String, default: '' },
  scanCount: { type: Number, default: 0 },
  elapsed: { type: Number, default: 0 },
  configDirty: { type: Boolean, default: false },
  activeChart: { type: String, default: 'line' },
  dimVisibility: { type: Object, default: () => ({}) },
  queryTime: { type: Number, default: 0 },
  cacheHit: { type: Boolean, default: false },
})

const emit = defineEmits(['cancel', 'update:activeChart', 'toggle-dim'])

const chartTabs = [
  { key: 'line', label: '折线图' },
  { key: 'bar', label: '柱状图' },
  { key: 'pie', label: '饼图' },
  { key: 'table', label: '表格' },
]

const chartDataForView = computed(() => {
  if (!props.result) return null
  return {
    xAxis: props.result.xAxis,
    series: props.result.series,
    pieData: props.result.pieData,
  }
})

const expressionsText = computed(() => {
  // extract expressions from result context
  return ''
})

function onToggleDim(dim) {
  emit('toggle-dim', dim)
}

function exportCSV() {
  if (!props.result?.tableData || props.result.tableData.length === 0) {
    window.$message?.warning('暂无数据可导出')
    return
  }

  const rows = props.result.tableData
  const columns = Object.keys(rows[0])

  let csv = '﻿' + columns.join(',') + '\n'

  for (const row of rows) {
    const values = columns.map(col => {
      let val = row[col]
      val = val === null || val === undefined ? '' : String(val)
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        val = '"' + val.replace(/"/g, '""') + '"'
      }
      return val
    })
    csv += values.join(',') + '\n'
  }

  if (props.result.summary) {
    const summaryVals = columns.map(col => {
      let val = props.result.summary[col] ?? ''
      val = String(val)
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        val = '"' + val.replace(/"/g, '""') + '"'
      }
      return val
    })
    csv += summaryVals.join(',') + '\n'
  }

  const now = new Date()
  const ts = now.toISOString().split('T')[0] + '_' +
    String(now.getHours()).padStart(2, '0') +
    String(now.getMinutes()).padStart(2, '0') +
    String(now.getSeconds()).padStart(2, '0')
  const filename = `事件分析_${ts}.csv`

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.result-panel {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,.06);
  border: 1px solid #e2e8f0;
}
.dirty-banner {
  padding: 8px 16px;
  background: #fff7e6;
  color: #d46b08;
  border-radius: 0;
  font-size: 13px;
  font-weight: 600;
  border-bottom: 1px solid #ffd591;
}
.error-banner {
  padding: 12px 16px;
  background: #fff1f0;
  color: #cf1322;
  border-radius: 0;
  font-size: 13px;
  border-bottom: 1px solid #ffa39e;
}

/* Header */
.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid #e2e8f0;
  flex-wrap: wrap;
  gap: 10px;
}
.chart-tabs {
  display: flex;
  gap: 0;
}
.chart-tabs button {
  height: 32px;
  padding: 0 16px;
  border: 1px solid #e2e8f0;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all .15s;
  color: #475669;
}
.chart-tabs button:first-child {
  border-radius: 6px 0 0 6px;
}
.chart-tabs button:last-child {
  border-radius: 0 6px 6px 0;
}
.chart-tabs button.active {
  background: #1a73e8;
  color: #fff;
  border-color: #1a73e8;
  font-weight: 600;
}
.chart-tabs button:hover:not(.active) {
  background: #e8f0fe;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.btn-export {
  height: 32px;
  padding: 0 16px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  color: #475669;
  transition: all .15s;
  white-space: nowrap;
}
.btn-export:hover {
  border-color: #1a73e8;
  color: #1a73e8;
}
.btn-export:disabled {
  opacity: .4;
  cursor: not-allowed;
}

/* Body */
.result-body {
  position: relative;
  min-height: 360px;
}
.chart-container {
  padding: 20px;
  height: 400px;
}
.table-wrap {
  padding: 0;
  overflow-x: auto;
}
.no-data {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}
.no-data-icon {
  font-size: 48px;
  margin-bottom: 12px;
}
.no-data-title {
  font-size: 14px;
  color: #475669;
}
.no-data-hint {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 4px;
}

/* Status bar */
.result-status {
  padding: 8px 20px;
  font-size: 11px;
  color: #94a3b8;
  display: flex;
  gap: 20px;
  border-top: 1px solid #e2e8f0;
  flex-wrap: wrap;
}
</style>
