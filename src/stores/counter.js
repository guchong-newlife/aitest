/**
 * Pinia 计数器 Store（示例）—— 演示跨页面状态共享。
 *
 * HomeView 和 AboutView 同时 useCounterStore() 读写同一份状态，
 * 一方 increment 后另一方 doubleCount 自动同步。
 *
 * 调用链: HomeView / AboutView → useCounterStore() → 读写 count / doubleCount
 *
 * @module stores/counter
 */

import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
  /** @type {import('vue').Ref<number>} */
  const count = ref(0)

  /** 自动派生: count × 2 */
  const doubleCount = computed(() => count.value * 2)

  /** +1 */
  function increment() {
    count.value++
  }

  /** -1 */
  function decrement() {
    count.value--
  }

  return { count, doubleCount, increment, decrement }
})
