<template>
  <div class="loading-overlay" v-if="visible">
    <div class="spinner"></div>
    <div class="loading-text">正在分析中，请稍候...</div>
    <div class="loading-detail">正在扫描 <strong>{{ formatNumber(scanCount) }}</strong> 条事件数据</div>
    <div class="loading-detail">已用时 <span>{{ elapsed.toFixed(1) }}</span>s</div>
    <button
      v-if="cancelable"
      class="btn-cancel"
      @click="$emit('cancel')"
    >取消</button>
  </div>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  scanCount: { type: Number, default: 0 },
  elapsed: { type: Number, default: 0 },
  cancelable: { type: Boolean, default: true },
})

defineEmits(['cancel'])

function formatNumber(n) {
  if (n >= 1e7) return (n / 1e7).toFixed(1) + '千万'
  if (n >= 1e4) return (n / 1e4).toFixed(1) + '万'
  return n.toLocaleString()
}
</script>

<style scoped>
.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,.85);
  z-index: 10;
  border-radius: 8px;
}
.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top-color: #1a73e8;
  border-radius: 50%;
  animation: spin .8s linear infinite;
  margin-bottom: 12px;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.loading-text {
  font-size: 13px;
  color: #475669;
}
.loading-detail {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 4px;
}
.btn-cancel {
  margin-top: 24px;
  height: 32px;
  padding: 0 16px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #fff;
  color: #475669;
  font-size: 13px;
  cursor: pointer;
}
.btn-cancel:hover {
  border-color: #e53e3e;
  color: #e53e3e;
}
</style>
