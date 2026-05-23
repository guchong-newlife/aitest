<template>
  <div class="main-wrap">
    <!-- 中栏: op-panel 单卡片四层 -->
    <div class="op-panel">
      <!-- Layer 1: 标题 + 书签 -->
      <div class="op-layer layer1">
        <BookmarkBar
          moduleName="event"
          title="事件分析"
          :currentConfig="currentBookmarkConfig"
          @load="onLoadBookmark"
        />
      </div>

      <!-- Layer 2: 事件单元列表 + 添加按钮 -->
      <div class="op-layer">
        <div class="op-layer-title">分析事件与自定义事件（同一层级，拖拽排序）</div>
        <EventUnitList
          :units="unitsStore.units"
          :canAddUnit="unitsStore.canAddUnit"
          :getBadgeLetter="unitsStore.getBadgeLetter"
          :getRefsForUnit="unitsStore.getRefsForUnit"
          @remove="onRemoveUnit"
          @update="onUpdateUnit"
          @reorder="onReorderUnits"
          @copy="onCopyUnit"
          @add-regular="unitsStore.addRegularUnit()"
          @add-custom="unitsStore.addCustomUnit()"
        />
      </div>

      <!-- Layer 3: 全局配置 -->
      <div class="op-layer">
        <div class="op-layer-title">全局配置</div>
        <GlobalConfig
          :globalFilters="unitsStore.globalFilters"
          :timeRange="unitsStore.timeRange"
          :compareMode="unitsStore.compareMode"
          :timeMode="unitsStore.timeMode"
          :granularity="unitsStore.granularity"
          :groupDimensions="unitsStore.groupDimensions"
          @update:globalFilters="v => unitsStore.globalFilters = v"
          @update:timeRange="v => unitsStore.timeRange = v"
          @update:compareMode="v => unitsStore.compareMode = v"
          @update:timeMode="v => unitsStore.timeMode = v"
          @update:granularity="v => unitsStore.granularity = v"
          @update:groupDimensions="v => unitsStore.groupDimensions = v"
        />
      </div>

      <!-- Layer 4: 操作按钮 -->
      <div class="layer4">
        <ActionButtons
          :loading="analysisStore.status === 'loading'"
          :canAnalyze="true"
          @analyze="onStartAnalysis"
          @cancel="onCancelAnalysis"
          @reset="onReset"
        />
      </div>
    </div>

    <!-- 底部: 结果面板 -->
    <ResultPanel
      :result="analysisStore.result"
      :status="analysisStore.status"
      :errorMessage="analysisStore.errorMessage"
      :scanCount="analysisStore.scanCount"
      :elapsed="analysisStore.elapsed"
      :configDirty="unitsStore.configDirty"
      :activeChart="analysisStore.activeChart"
      :dimVisibility="analysisStore.dimVisibility"
      :queryTime="analysisStore.queryTime"
      :cacheHit="analysisStore.cacheHit"
      @cancel="onCancelAnalysis"
      @update:activeChart="v => analysisStore.activeChart = v"
      @toggle-dim="onToggleDim"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useEventUnitsStore } from './stores/eventUnits.js'
import { useAnalysisStore } from './stores/analysisResult.js'
import { useAnalysis } from './composables/useAnalysis.js'
import BookmarkBar from '../shared/components/BookmarkBar.vue'
import EventUnitList from '../shared/components/EventUnitList.vue'
import GlobalConfig from '../shared/components/GlobalConfig.vue'
import ActionButtons from './components/ActionButtons.vue'
import ResultPanel from './components/ResultPanel.vue'

const unitsStore = useEventUnitsStore()
const analysisStore = useAnalysisStore()
const { startAnalysis, cancelAnalysis, reset } = useAnalysis()

// 监听项目切换事件，清空 Store 数据
function onProjectSwitched() {
  unitsStore.resetAll()
  analysisStore.resetResult()
  unitsStore.addRegularUnit()
}

onMounted(() => {
  if (unitsStore.units.length === 0) {
    unitsStore.addRegularUnit()
  }
  window.addEventListener('project-switched', onProjectSwitched)
})

onUnmounted(() => {
  window.removeEventListener('project-switched', onProjectSwitched)
})

const currentBookmarkConfig = computed(() => ({
  units: unitsStore.units,
  globalFilters: unitsStore.globalFilters,
  timeRange: unitsStore.timeRange,
  compareMode: unitsStore.compareMode,
  timeMode: unitsStore.timeMode,
  granularity: unitsStore.granularity,
  groupDimensions: unitsStore.groupDimensions,
  module: 'event',
}))

function onLoadBookmark(config) {
  if (!config) return
  unitsStore.resetAll()
  if (config.units) {
    config.units.forEach(u => unitsStore.units.push(JSON.parse(JSON.stringify(u))))
  }
  if (config.globalFilters) unitsStore.globalFilters = JSON.parse(JSON.stringify(config.globalFilters))
  if (config.timeRange) unitsStore.timeRange = { ...config.timeRange }
  if (config.compareMode) unitsStore.compareMode = config.compareMode
  if (config.timeMode) unitsStore.timeMode = config.timeMode
  if (config.granularity) unitsStore.granularity = config.granularity
  if (config.groupDimensions) unitsStore.groupDimensions = JSON.parse(JSON.stringify(config.groupDimensions))
  unitsStore.clearConfigDirty()
}

function onRemoveUnit(id) {
  unitsStore.removeUnit(id)
}

function onUpdateUnit(id, patch) {
  unitsStore.updateUnit(id, patch)
}

function onReorderUnits(fromIdx, toIdx) {
  unitsStore.reorderUnits(fromIdx, toIdx)
}

function onCopyUnit(id) {
  unitsStore.copyUnit(id)
}

function onStartAnalysis() { startAnalysis() }
function onCancelAnalysis() { cancelAnalysis() }
function onReset() { reset() }

function onToggleDim(dim) {
  const current = analysisStore.dimVisibility
  const updated = { ...current }
  updated[dim] = updated[dim] === false ? true : false
  analysisStore.dimVisibility = updated
}
</script>

<style scoped>
.main-wrap {
  padding: 16px 16px;
}
.op-panel {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,.06);
  border: 1px solid #e2e8f0;
  margin-bottom: 16px;
  overflow: hidden;
}
.op-layer {
  padding: 16px 24px;
}
.op-layer + .op-layer {
  border-top: 1px solid #e2e8f0;
}
.layer1 {
  display: flex;
  align-items: center;
  gap: 16px;
}
.layer4 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px 24px;
  background: linear-gradient(180deg, #fafbfd, #fff);
  border-top: 1px solid #e2e8f0;
}
.op-layer-title {
  font-size: 11px;
  color: #94a3b8;
  letter-spacing: .5px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.op-layer-title::before {
  content: '▎';
}
.op-layer-title::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}
</style>
