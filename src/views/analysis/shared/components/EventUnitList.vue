<template>
  <div ref="listRef" class="event-unit-list">
    <div v-if="units.length === 0" class="empty-list">
      暂无事件单元，点击下方按钮添加
    </div>

    <template v-for="(unit, index) in units" :key="unit.id">
      <RegularEventUnit
        v-if="unit.type === 'regular'"
        :unitData="unit"
        :badgeLetter="getBadgeLetter(index)"
        :index="index"
        :unitsCount="units.length"
        :affectedCustomUnitNames="getAffectedNames(unit.id)"
        @remove="onRemove"
        @update="(patch) => onUpdate(unit.id, patch)"
        @copy="onCopy"
      />
      <CustomEventUnit
        v-else
        :unitData="unit"
        :badgeLetter="getBadgeLetter(index)"
        :index="index"
        :allUnitRefs="getRefsForUnit(unit.id)"
        :unitsCount="units.length"
        :affectedCustomUnitNames="getAffectedNames(unit.id)"
        @remove="onRemove"
        @update="(patch) => onUpdate(unit.id, patch)"
      />
    </template>

    <div v-if="canAddUnit" class="add-unit-btns">
      <button class="add-btn add-regular" @click="addRegularUnit">
        + 添加分析事件
      </button>
      <button class="add-btn add-custom" @click="addCustomUnit">
        + 添加自定义事件
      </button>
    </div>
    <div v-else class="max-warning">
      添加事件已超过最大值
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import RegularEventUnit from '../../event/components/RegularEventUnit.vue'
import CustomEventUnit from '../../event/components/CustomEventUnit.vue'
import { useDragDrop } from '../composables/useDragDrop.js'

const props = defineProps({
  units: { type: Array, default: () => [] },
  canAddUnit: { type: Boolean, default: true },
  getBadgeLetter: { type: Function, required: true },
  getRefsForUnit: { type: Function, required: true },
})

const emit = defineEmits(['remove', 'update', 'reorder', 'add-regular', 'add-custom', 'copy'])

const listRef = ref(null)

useDragDrop(listRef, (fromIdx, toIdx) => {
  emit('reorder', fromIdx, toIdx)
})

function onRemove(id) { emit('remove', id) }
function onUpdate(id, patch) { emit('update', id, patch) }
function onCopy(id) { emit('copy', id) }
function addRegularUnit() { emit('add-regular') }
function addCustomUnit() { emit('add-custom') }

function getAffectedNames(unitId) {
  const idx = props.units.findIndex(u => u.id === unitId)
  if (idx < 0) return []
  const letter = props.getBadgeLetter(idx)
  const names = []
  for (const u of props.units) {
    if (u.type === 'custom' && u.tokens?.some(t => t.type === 'ref' && t.value === letter)) {
      const uidx = props.units.findIndex(x => x.id === u.id)
      names.push(props.getBadgeLetter(uidx))
    }
  }
  return names
}
</script>

<style scoped>
.event-unit-list {
  min-height: 60px;
}
.empty-list {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-size: 14px;
}
.add-unit-btns {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.add-btn {
  flex: 1;
  height: 34px;
  border: 1px dashed #e2e8f0;
  border-radius: 6px;
  background: #fff;
  font-size: 13px;
  cursor: pointer;
  color: #475669;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .15s;
}
.add-btn:hover {
  border-color: #1a73e8;
  color: #1a73e8;
  background: #e8f0fe;
}
.add-custom {
  border-color: #7C3AED;
  color: #7C3AED;
}
.add-custom:hover {
  border-color: #7C3AED;
  background: #f3effe;
}
.max-warning {
  text-align: center;
  padding: 8px;
  color: #e53e3e;
  font-size: 13px;
  font-weight: 600;
}
</style>
