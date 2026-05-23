/**
 * 项目管理 Store — 管理当前选中的项目及项目列表
 *
 * productId 作为项目唯一标识，所有请求在 header 中通过 request 拦截器自动携带。
 * productId 同时写入 localStorage，供 request 模块在 Store 未初始化时读取。
 * 切换项目时通过 window 事件通知各分析模块清空 Store 数据。
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import request from '@/request'
import { setProductId } from '@/request'

export const useProductStore = defineStore('product', () => {
  const projects = ref([])
  const currentProductId = ref(localStorage.getItem('currentProductId') || '')
  const loading = ref(false)

  const currentProject = computed(() =>
    projects.value.find(p => p.productId === currentProductId.value) || null
  )

  async function fetchProjects() {
    loading.value = true
    try {
      const res = await request.get('/api/projects')
      projects.value = res.data || []
      if (!currentProductId.value && projects.value.length > 0) {
        currentProductId.value = projects.value[0].productId
        setProductId(projects.value[0].productId)
      }
    } catch (e) {
      window.$message?.error('获取项目列表失败')
    } finally {
      loading.value = false
    }
  }

  function switchProject(productId) {
    if (currentProductId.value === productId) return
    currentProductId.value = productId
    setProductId(productId)
    // 广播项目切换事件，各分析模块 Store 监听并清空自身数据
    window.dispatchEvent(new CustomEvent('project-switched', { detail: { productId } }))
  }

  return {
    projects, currentProductId, currentProject, loading,
    fetchProjects, switchProject,
  }
})
