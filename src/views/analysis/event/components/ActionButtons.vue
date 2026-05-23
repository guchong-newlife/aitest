<template>
  <div class="action-buttons">
    <button
      class="btn-analyze"
      :disabled="loading"
      @click="$emit('analyze')"
    >
      {{ loading ? '分析中...' : '🔍 开始分析' }}
    </button>
    <button
      v-if="loading"
      class="btn-cancel"
      @click="$emit('cancel')"
    >取消</button>
    <button
      class="btn-reset"
      @click="$emit('reset')"
    >↺ 重置条件</button>
  </div>
</template>

<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  canAnalyze: { type: Boolean, default: true },
})

defineEmits(['analyze', 'cancel', 'reset'])
</script>

<style scoped>
.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.btn-analyze {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 42px;
  padding: 0 48px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  background: #1a73e8;
  color: #fff;
  box-shadow: 0 2px 8px rgba(26,115,232,.25);
  transition: all .15s;
}
.btn-analyze:hover {
  background: #1557b0;
  box-shadow: 0 4px 12px rgba(26,115,232,.35);
}
.btn-analyze:active {
  transform: scale(.98);
}
.btn-analyze:disabled {
  opacity: .7;
  cursor: not-allowed;
}
.btn-cancel,
.btn-reset {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  background: #fff;
  color: #475669;
  border: 1px solid #e2e8f0;
  transition: all .15s;
}
.btn-cancel:hover,
.btn-reset:hover {
  border-color: #1a73e8;
  color: #1a73e8;
}
</style>
