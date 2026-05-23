<template>
  <div class="event-unit custom-unit" :class="{ collapsed: !expanded }" draggable="true">
    <EventUnitHeader
      :badgeLetter="badgeLetter"
      badgeType="custom"
      :title="`自定义事件 #${index + 1}`"
      :expanded="expanded"
      :unitsCount="unitsCount"
      :affectedUnitNames="affectedUnitNames"
      @toggle="expanded = !expanded"
      @delete="onDelete"
    />

    <div v-if="expanded" class="event-unit-body">
      <div class="ev-row">
        <div class="ev-row-label">
          自定义表达式 <span class="hint">— 引用列表中的事件单元，逐步构建计算表达式，支持多层括号</span>
        </div>
        <ExpressionBuilder
          :ref="el => builderRef = el"
          :unitId="unitData.id"
          :allUnitRefs="allUnitRefs"
          :initialTokens="unitData.tokens"
          :initialFormat="unitData.displayFormat"
          @token-change="onTokenChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ExpressionBuilder from './ExpressionBuilder.vue'
import EventUnitHeader from '../../shared/components/EventUnitHeader.vue'

const props = defineProps({
  unitData: { type: Object, required: true },
  badgeLetter: { type: String, required: true },
  index: { type: Number, required: true },
  allUnitRefs: { type: Array, default: () => [] },
  unitsCount: { type: Number, default: 1 },
  affectedCustomUnitNames: { type: Array, default: () => [] },
})

const emit = defineEmits(['remove', 'update'])
const expanded = ref(true)
const builderRef = ref(null)

const affectedUnitNames = computed(() => props.affectedCustomUnitNames || [])

function onDelete() { emit('remove', props.unitData.id) }

function onTokenChange({ tokens, displayFormat }) {
  emit('update', { tokens, displayFormat })
}
</script>

<style scoped>
@import '../../shared/assets/eventUnit.css';
</style>
