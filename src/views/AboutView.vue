<!--
  关于页 —— 展示项目说明 + 跨页面读取 Pinia 计数器状态。

  counter.count 与 HomeView 中的 count 为同一响应式引用。
-->
<template>
  <div class="about">
    <h2>About</h2>
    <p>This is a Vue 3 project with Vue Router and Pinia.</p>
    <p>Current counter value: <strong>{{ counter.count }}</strong></p>
  </div>
</template>

<script setup>
import { useCounterStore } from '../stores/counter'

const counter = useCounterStore()
</script>

<style scoped>
.about {
  text-align: center;
  padding: 2rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.about h2 {
  color: #42b883;
  margin-bottom: 1rem;
}
</style>
