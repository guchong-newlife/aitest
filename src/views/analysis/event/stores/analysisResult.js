/**
 * 分析查询与结果 Store
 * 对应设计文档 §3.3.2
 *
 * 状态机: idle → loading → done/error
 * 超时自动重试最多 3 次
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { queryAnalysis } from '../api/eventAnalysis.js'
import { MAX_RETRIES } from '../utils/constants.js'

export const useAnalysisStore = defineStore('analysis', () => {
  const status = ref('idle') // 'idle' | 'loading' | 'done' | 'error'
  const result = ref(null)
  const errorMessage = ref('')
  const scanCount = ref(0)
  const elapsed = ref(0)
  const queryTime = ref(0)
  const cacheHit = ref(false)
  const activeChart = ref('line')
  const dimVisibility = ref({})
  let abortController = null
  let timerInterval = null

  async function startAnalysis(payload) {
    // 清理上一次请求
    abortController?.abort()
    result.value = null
    errorMessage.value = ''
    status.value = 'loading'
    scanCount.value = 0
    elapsed.value = 0
    abortController = new AbortController()

    // 启动计时器，模拟实时扫描进度
    timerInterval = setInterval(() => {
      elapsed.value += 0.15
      scanCount.value = Math.floor(scanCount.value * 1.05) || 500000
    }, 150)

    try {
      // 超时自动重试（最多 3 次）
      let lastError = null

      for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
        try {
          const res = await queryAnalysis(payload, abortController.signal)
          result.value = res.data
          queryTime.value = res.meta?.queryTime || 0
          cacheHit.value = res.meta?.cacheHit || false
          status.value = 'done'
          return true
        } catch (e) {
          if (e.name === 'CanceledError' || e.code === 'ERR_CANCELED') {
            status.value = 'idle'
            return
          }
          lastError = e
          // 非超时错误不重试，直接跳出
          if (e.code !== 'ECONNABORTED' && e.response?.status !== 504) {
            break
          }
        }
      }

      // 所有重试均失败
      status.value = 'error'
      errorMessage.value = lastError?.response?.data?.message || lastError?.message || '分析查询异常'
      // Sentry 上报
      if (window.reportError) {
        window.reportError({ module: 'eventAnalysis', action: 'query', error: errorMessage.value, payload })
      }
      window.$message?.error('查询超时，请缩小时间范围后重试')
    } finally {
      if (timerInterval) {
        clearInterval(timerInterval)
        timerInterval = null
      }
    }
  }

  function cancel() {
    abortController?.abort()
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
    status.value = 'idle'
    errorMessage.value = ''
  }

  function resetResult() {
    result.value = null
    status.value = 'idle'
    errorMessage.value = ''
    scanCount.value = 0
    elapsed.value = 0
  }

  return {
    status, result, errorMessage, scanCount, elapsed, queryTime, cacheHit,
    activeChart, dimVisibility, startAnalysis, cancel, resetResult,
  }
})
