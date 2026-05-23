/**
 * ECharts 实例管理
 * 对应设计文档 §4.4
 *
 * 支持折线图/柱状图/饼图切换，LTTB 降采样，dataZoom，懒加载
 */
import * as echarts from 'echarts'
import { ref, onMounted, onUnmounted, watch } from 'vue'

/**
 * @param {import('vue').Ref<'line'|'bar'|'pie'>} chartType
 * @param {import('vue').Ref<object>} data - 图表数据 (xAxis, series, pieData)
 * @param {import('vue').Ref<Record<string,boolean>>} dimVis - 维度显隐
 */
export function useChart(chartType, data, dimVis) {
  const chartRef = ref(null)
  let instance = null

  function initChart() {
    if (!chartRef.value) return
    instance = echarts.init(chartRef.value)
  }

  function buildOption() {
    if (!data.value) return {}

    if (chartType.value === 'line' || chartType.value === 'bar') {
      const seriesNames = (data.value.series || []).map(s => s.name)
      return {
        tooltip: { trigger: 'axis' },
        legend: { data: seriesNames, selected: dimVis.value || {} },
        xAxis: { type: 'category', data: data.value.xAxis || [] },
        yAxis: { type: 'value' },
        series: (data.value.series || []).map(s => ({
          name: s.name,
          type: chartType.value,
          data: s.data || [],
          smooth: chartType.value === 'line',
          sampling: 'lttb',
          large: true,
          largeThreshold: 2000,
          lineStyle: chartType.value === 'bar'
            ? { width: 12, opacity: 0.7 }
            : { width: 2.5 },
        })),
        dataZoom: [
          { type: 'inside', minSpan: 5 },
          { type: 'slider', height: 20 },
        ],
        toolbox: {
          feature: { saveAsImage: {}, dataView: {} },
        },
      }
    }

    if (chartType.value === 'pie') {
      return {
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', right: 10 },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          data: data.value.pieData || [],
          label: { formatter: '{b}: {c} ({d}%)' },
        }],
      }
    }

    return {}
  }

  function updateChart() {
    if (!instance) return
    instance.setOption(buildOption(), true)
  }

  watch([chartType, data, dimVis], updateChart, { deep: true })

  onMounted(() => {
    initChart()
    updateChart()
    window.addEventListener('resize', () => instance?.resize())
  })

  onUnmounted(() => {
    instance?.dispose()
    window.removeEventListener('resize', () => instance?.resize())
  })

  return { chartRef, updateChart }
}
