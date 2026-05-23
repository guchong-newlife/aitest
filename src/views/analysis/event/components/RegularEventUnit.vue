<template>
  <div class="event-unit regular-unit" :class="{ collapsed: !expanded }" draggable="true">
    <EventUnitHeader
      :badgeLetter="badgeLetter"
      badgeType="regular"
      :title="displayTitle"
      :expanded="expanded"
      :unitsCount="unitsCount"
      :affectedUnitNames="affectedUnitNames"
      :showCopy="true"
      @toggle="expanded = !expanded"
      @copy="$emit('copy', unitData.id)"
      @delete="onDelete"
    />

    <div v-if="expanded" class="event-unit-body">
      <EventMetricSelector
        :eventName="unitData.eventName"
        :metricValue="cascaderValue"
        :eventOptions="eventOptions"
        :cascaderOptions="cascaderOptions"
        @update:eventName="onEventChange"
        @update:metric="onMetricChange"
      />

      <FilterSection
        label="属性筛选（两层 且/或）"
        hint="仅对此事件生效"
        :filters="unitData.filters"
        :propertyOptions="eventPropertyOptions"
        @update="onFiltersChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import {
  PRESET_EVENTS, BASIC_METRICS, buildMetricCascaderOptions, parseMetricValue, getMetricLabel,
  PRESET_PROPERTIES,
} from '../utils/constants.js'
import EventUnitHeader from '../../shared/components/EventUnitHeader.vue'
import EventMetricSelector from '../../shared/components/EventMetricSelector.vue'
import FilterSection from '../../shared/components/FilterSection.vue'

const props = defineProps({
  unitData: { type: Object, required: true },
  badgeLetter: { type: String, required: true },
  index: { type: Number, required: true },
  unitsCount: { type: Number, default: 1 },
  affectedCustomUnitNames: { type: Array, default: () => [] },
})

const emit = defineEmits(['remove', 'update', 'copy'])

const expanded = ref(true)

const eventOptions = PRESET_EVENTS.map(e => ({
  label: `${e.name} (${e.id})`,
  value: `${e.name} (${e.id})`,
}))

const selectedEvent = computed(() =>
  PRESET_EVENTS.find(e => `${e.name} (${e.id})` === props.unitData.eventName) || PRESET_EVENTS[0]
)

const cascaderOptions = computed(() =>
  buildMetricCascaderOptions(selectedEvent.value?.properties || [])
)

const cascaderValue = computed(() => {
  const m = props.unitData.metrics[0]
  if (!m) return null
  return m.property ? `${m.property}::${m.name}` : m.name
})

const eventPropertyOptions = computed(() =>
  (selectedEvent.value?.properties || PRESET_PROPERTIES).map(p => ({ label: p.name, value: p.id }))
)

const affectedUnitNames = computed(() => props.affectedCustomUnitNames || [])

const displayTitle = computed(() => {
  const ev = selectedEvent.value
  const eventDisplay = ev ? `${ev.name}（${ev.nameEn}）` : (props.unitData.eventName || '未选择')
  const labels = props.unitData.metrics.map(m => getMetricLabel(m, ev?.properties))
  if (labels.length === 0) return `分析事件 #${props.index + 1}`
  return `${eventDisplay}的${labels.join('的')}`
})

function onDelete() { emit('remove', props.unitData.id) }

function onEventChange(eventName) {
  const newEvent = PRESET_EVENTS.find(e => `${e.name} (${e.id})` === eventName)
  const currentMetric = props.unitData.metrics[0]
  const newPropIds = new Set((newEvent?.properties || []).map(p => p.id))
  const patch = { eventName }
  if (currentMetric && currentMetric.property && !newPropIds.has(currentMetric.property)) {
    patch.metrics = [{ name: BASIC_METRICS[0] }]
  }
  emit('update', patch)
}

function onMetricChange(value) {
  if (!value) {
    emit('update', { metrics: [{ name: BASIC_METRICS[0] }] })
    return
  }
  emit('update', { metrics: [parseMetricValue(value)] })
}

function onFiltersChange(filters) {
  emit('update', { filters })
}
</script>

<style scoped>
@import '../../shared/assets/eventUnit.css';
</style>
