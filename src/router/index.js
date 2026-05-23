/**
 * 路由配置 —— SPA 页面路由表。
 *
 * 菜单结构：
 *   用户分析 → 事件分析 / 漏斗分析 / 留存分析 / 路径分析 / 书签管理
 *   数据管理 → 元事件 / 元属性 / 用户事件 / 用户属性 / 组合事件 / 组合属性
 *   用户管理 → 用户查询 / 用户标签 / 用户分群
 *   项目管理 → 基本信息 / 查询队列明细 / 操作日志 / 数据入库统计 / 错误上报明细
 *   系统管理 → 数据库设置 / 服务端监控
 */
import { createRouter, createWebHistory } from 'vue-router'

// 占位组件工厂
const placeholder = (title) => ({
  template: `<div style="max-width:1200px;margin:0 auto;padding:60px 20px;text-align:center;color:#94a3b8;">
    <div style="font-size:48px;margin-bottom:16px;">🚧</div>
    <div style="font-size:16px;color:#475669;margin-bottom:8px;">${title}</div>
    <div style="font-size:13px;">该功能页面正在建设中，敬请期待</div>
  </div>`,
})

const routes = [
  {
    path: '/',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { layout: 'blank' },
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutView.vue'),
  },

  // ── 用户分析 ──
  {
    path: '/analysis/event',
    name: 'EventAnalysis',
    component: () => import('../views/analysis/event/index.vue'),
    meta: { title: '事件分析' },
  },
  {
    path: '/analysis/funnel',
    name: 'FunnelAnalysis',
    component: () => import('../views/analysis/event/index.vue'),
    meta: { title: '漏斗分析' },
  },
  {
    path: '/analysis/retention',
    name: 'RetentionAnalysis',
    component: () => import('../views/analysis/event/index.vue'),
    meta: { title: '留存分析' },
  },
  {
    path: '/analysis/path',
    name: 'PathAnalysis',
    component: { ...placeholder('路径分析') },
    meta: { title: '路径分析' },
  },
  {
    path: '/analysis/bookmarks',
    name: 'BookmarkManagement',
    component: { ...placeholder('书签管理') },
    meta: { title: '书签管理' },
  },

  // ── 数据管理 ──
  {
    path: '/data/meta-events',
    name: 'MetaEvents',
    component: { ...placeholder('元事件') },
    meta: { title: '元事件' },
  },
  {
    path: '/data/meta-props',
    name: 'MetaProperties',
    component: { ...placeholder('元属性') },
    meta: { title: '元属性' },
  },
  {
    path: '/data/user-events',
    name: 'UserEvents',
    component: { ...placeholder('用户事件') },
    meta: { title: '用户事件' },
  },
  {
    path: '/data/user-props',
    name: 'UserProperties',
    component: { ...placeholder('用户属性') },
    meta: { title: '用户属性' },
  },
  {
    path: '/data/combo-events',
    name: 'ComboEvents',
    component: { ...placeholder('组合事件') },
    meta: { title: '组合事件' },
  },
  {
    path: '/data/combo-props',
    name: 'ComboProperties',
    component: { ...placeholder('组合属性') },
    meta: { title: '组合属性' },
  },

  // ── 用户管理 ──
  {
    path: '/user/query',
    name: 'UserQuery',
    component: { ...placeholder('用户查询') },
    meta: { title: '用户查询' },
  },
  {
    path: '/user/tags',
    name: 'UserTags',
    component: { ...placeholder('用户标签') },
    meta: { title: '用户标签' },
  },
  {
    path: '/user/segmentation',
    name: 'UserSegmentation',
    component: { ...placeholder('用户分群') },
    meta: { title: '用户分群' },
  },

  // ── 项目管理 ──
  {
    path: '/project/basic',
    name: 'ProjectBasic',
    component: { ...placeholder('基本信息') },
    meta: { title: '基本信息' },
  },
  {
    path: '/project/queue',
    name: 'ProjectQueue',
    component: { ...placeholder('查询队列明细') },
    meta: { title: '查询队列明细' },
  },
  {
    path: '/project/op-log',
    name: 'ProjectOpLog',
    component: { ...placeholder('操作日志') },
    meta: { title: '操作日志' },
  },
  {
    path: '/project/data-stats',
    name: 'ProjectDataStats',
    component: { ...placeholder('数据入库统计') },
    meta: { title: '数据入库统计' },
  },
  {
    path: '/project/error-report',
    name: 'ProjectErrorReport',
    component: { ...placeholder('错误上报明细') },
    meta: { title: '错误上报明细' },
  },

  // ── 系统管理 ──
  {
    path: '/system/db',
    name: 'SystemDb',
    component: { ...placeholder('数据库设置') },
    meta: { title: '数据库设置' },
  },
  {
    path: '/system/monitor',
    name: 'SystemMonitor',
    component: { ...placeholder('服务端监控') },
    meta: { title: '服务端监控' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
