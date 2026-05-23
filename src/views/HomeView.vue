<!--
  首页 —— 展示欢迎组件 + Pinia 计数器交互。

  counter 实例跨 HomeView / AboutView 共享，一方修改另一方可实时观察。
-->
<template>
  <div class="home">
    <HelloWorld msg="Welcome to Your Vue 3 App" />
    <div class="counter">
      <p>Pinia Counter: <strong>{{ counter.count }}</strong></p>
      <p>Double: <strong>{{ counter.doubleCount }}</strong></p>
      <button @click="counter.increment">+</button>
      <button @click="counter.decrement">-</button>
    </div>
  </div>
</template>

<script setup>
import HelloWorld from '../components/HelloWorld.vue'
import { useCounterStore } from '../stores/counter'

const counter = useCounterStore()
</script>

<style scoped>
.home {
  text-align: center;
}

.counter {
  margin-top: 2rem;
  padding: 1.5rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.counter p {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.counter button {
  padding: 0.5rem 1.5rem;
  margin: 0 0.5rem;
  font-size: 1.2rem;
  border: none;
  border-radius: 4px;
  background: #42b883;
  color: #fff;
  cursor: pointer;
}

.counter button:hover {
  background: #35a372;
}
</style>
