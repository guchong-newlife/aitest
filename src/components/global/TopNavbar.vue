<template>
  <header class="topbar">
    <!-- Part 1: Logo -->
    <div class="logo" @click="$router.push('/home')">
      <svg class="logo-svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="8" fill="url(#logo-grad)" />
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32">
            <stop offset="0%" stop-color="#1a73e8" />
            <stop offset="100%" stop-color="#4a9ff5" />
          </linearGradient>
        </defs>
        <text x="16" y="22" text-anchor="middle" fill="#fff" font-size="14" font-weight="700" font-family="sans-serif">AI</text>
        <circle cx="7" cy="7" r="2.5" fill="#fff" opacity="0.9" />
        <circle cx="25" cy="7" r="1.8" fill="#fff" opacity="0.7" />
        <circle cx="7" cy="25" r="1.5" fill="#fff" opacity="0.6" />
      </svg>
      <span class="logo-text">AI数据分析</span>
    </div>

    <!-- Part 2: Project Selector -->
    <div class="project-selector">
      <span class="project-label">项目</span>
      <n-select
        v-model:value="selectedProductId"
        :options="projectOptions"
        placeholder="请选择项目"
        size="small"
        class="project-nselect"
        @update:value="onProjectChange"
      />
    </div>

    <!-- Part 3: Navigation Menu (Two-Level) -->
    <nav class="main-nav">
      <div
        v-for="item in menuItems"
        :key="item.key"
        class="nav-item"
        :class="{ active: item.active }"
        @mouseenter="activeMenu = item.key"
        @mouseleave="activeMenu = null"
      >
        <span class="nav-label">{{ item.label }}</span>
        <span class="nav-arrow">▾</span>

        <!-- Dropdown Submenu -->
        <div v-if="activeMenu === item.key" class="nav-dropdown">
          <template v-for="(group, gi) in item.children" :key="gi">
            <div v-if="group.groupLabel" class="dropdown-group-label">
              {{ group.groupLabel }}
            </div>
            <router-link
              v-for="child in (group.items || [group])"
              :key="child.key"
              :to="child.route"
              class="dropdown-item"
              @click.stop="activeMenu = null"
            >
              {{ child.label }}
            </router-link>
            <div v-if="gi < item.children.length - 1 && group.groupLabel" class="dropdown-sep"></div>
          </template>
        </div>
      </div>
    </nav>

    <!-- Part 4: User Info -->
    <div class="user-area">
      <div class="user-info-item" title="用户姓名">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
        <span>{{ userInfo?.name || 'guchong' }}</span>
      </div>
      <div class="user-info-item" title="角色类型">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
        </svg>
        <span>{{ userInfo?.role || '系统管理员' }}</span>
      </div>
      <button class="logout-btn" title="退出系统" @click="$emit('logout')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        退出
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NSelect } from 'naive-ui'
import request from '@/request'

const props = defineProps({
  userInfo: { type: Object, default: () => ({ id: '', name: '', email: '', avatar: '', role: '' }) },
})

defineEmits(['logout', 'project-change'])

const router = useRouter()
const route = useRoute()

// ── Project State ──
const projects = ref([])
const selectedProductId = ref(localStorage.getItem('currentProductId') || null)

const projectOptions = computed(() =>
  projects.value.map(p => ({
    label: p.productName,
    value: p.productId,
  }))
)

async function fetchProjects() {
  try {
    const res = await request.get('/api/projects')
    projects.value = res.data || []
    if (!selectedProductId.value && projects.value.length > 0) {
      selectedProductId.value = projects.value[0].productId
      localStorage.setItem('currentProductId', selectedProductId.value)
    }
  } catch (e) {
    // 静默处理
  }
}

function onProjectChange(value) {
  if (value) {
    selectedProductId.value = value
    localStorage.setItem('currentProductId', value)
    window.dispatchEvent(new CustomEvent('project-switched', {
      detail: { productId: value },
    }))
  }
}

onMounted(fetchProjects)

// ── Menu ──
const activeMenu = ref(null)

const menuItems = computed(() => {
  const p = route.path
  return [
    {
      key: 'user-analysis',
      label: '用户分析',
      active: p.startsWith('/analysis/'),
      children: [
        {
          groupLabel: '分析工具',
          items: [
            { key: 'event', label: '事件分析', route: '/analysis/event' },
            { key: 'funnel', label: '漏斗分析', route: '/analysis/funnel' },
            { key: 'retention', label: '留存分析', route: '/analysis/retention' },
            { key: 'path', label: '路径分析', route: '/analysis/path' },
          ],
        },
        {
          groupLabel: '收藏',
          items: [
            { key: 'bookmarks', label: '书签管理', route: '/analysis/bookmarks' },
          ],
        },
      ],
    },
    {
      key: 'data-manage',
      label: '数据管理',
      active: p.startsWith('/data/'),
      children: [
        {
          items: [
            { key: 'meta-events', label: '元事件', route: '/data/meta-events' },
            { key: 'meta-props', label: '元属性', route: '/data/meta-props' },
            { key: 'user-events', label: '用户事件', route: '/data/user-events' },
            { key: 'user-props', label: '用户属性', route: '/data/user-props' },
            { key: 'combo-events', label: '组合事件', route: '/data/combo-events' },
            { key: 'combo-props', label: '组合属性', route: '/data/combo-props' },
          ],
        },
      ],
    },
    {
      key: 'user-manage',
      label: '用户管理',
      active: p.startsWith('/user/'),
      children: [
        {
          items: [
            { key: 'user-query', label: '用户查询', route: '/user/query' },
            { key: 'user-tags', label: '用户标签', route: '/user/tags' },
            { key: 'user-segmentation', label: '用户分群', route: '/user/segmentation' },
          ],
        },
      ],
    },
    {
      key: 'project-manage',
      label: '项目管理',
      active: p.startsWith('/project/'),
      children: [
        {
          items: [
            { key: 'basic-info', label: '基本信息', route: '/project/basic' },
            { key: 'queue-detail', label: '查询队列明细', route: '/project/queue' },
            { key: 'op-log', label: '操作日志', route: '/project/op-log' },
            { key: 'data-stats', label: '数据入库统计', route: '/project/data-stats' },
            { key: 'error-report', label: '错误上报明细', route: '/project/error-report' },
          ],
        },
      ],
    },
    {
      key: 'sys-manage',
      label: '系统管理',
      active: p.startsWith('/system/') || p === '/system',
      children: [
        {
          items: [
            { key: 'db-settings', label: '数据库设置', route: '/system/db' },
            { key: 'server-monitor', label: '服务端监控', route: '/system/monitor' },
          ],
        },
      ],
    },
  ]
})
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  height: 52px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 20px;
  position: sticky;
  top: 0;
  z-index: 100;
  gap: 0;
}

/* ── Part 1: Logo ── */
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}
.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: #1a73e8;
  letter-spacing: 0.5px;
}

/* ── Part 2: Project Selector ── */
.project-selector {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: 28px;
  flex-shrink: 0;
}
.project-label {
  font-size: 12px;
  color: #94a3b8;
  white-space: nowrap;
}
.project-nselect {
  width: 160px;
}

/* ── Part 3: Main Navigation ── */
.main-nav {
  display: flex;
  flex: 1;
  justify-content: center;
  gap: 0;
  margin: 0 16px;
}
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 15px 16px;
  cursor: pointer;
  color: #475669;
  font-size: 13px;
  white-space: nowrap;
  border-bottom: 2px solid transparent;
  transition: all .15s;
  user-select: none;
}
.nav-item:hover,
.nav-item.active {
  color: #1a73e8;
  background: #e8f0fe;
}
.nav-item.active {
  border-bottom-color: #1a73e8;
}
.nav-arrow {
  font-size: 8px;
  margin-top: 2px;
}

/* Dropdown */
.nav-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 180px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0,0,0,.1);
  padding: 6px 0;
  z-index: 200;
  animation: dropdownIn .12s ease;
}
@keyframes dropdownIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}
.dropdown-group-label {
  padding: 6px 16px;
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.dropdown-item {
  display: block;
  padding: 8px 16px;
  font-size: 13px;
  color: #475669;
  text-decoration: none;
  transition: all .12s;
}
.dropdown-item:hover {
  background: #e8f0fe;
  color: #1a73e8;
}
.dropdown-item.router-link-exact-active {
  background: #e8f0fe;
  color: #1a73e8;
}
.dropdown-sep {
  margin: 4px 0;
  border-top: 1px solid #e2e8f0;
}

/* ── Part 4: User Area ── */
.user-area {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.user-info-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  color: #475669;
  cursor: default;
  white-space: nowrap;
}
.user-info-item:hover {
  background: #f0f2f5;
}
.user-info-item svg {
  flex-shrink: 0;
  color: #94a3b8;
}
.logout-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #fff;
  color: #475669;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  transition: all .15s;
}
.logout-btn:hover {
  color: #e53e3e;
  border-color: #e53e3e;
  background: #fff5f5;
}
</style>
