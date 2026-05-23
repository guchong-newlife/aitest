<!--
  登录页面 —— 参考神策/火山引擎的左右分栏布局。

  ── 交互流程 ──
  1. 用户输入邮箱 + 密码
  2. 点击「登录」→ handleLogin() 校验非空 → 弹出图案验证对话框
  3. 用户在 PatternLock 弹窗中拖拽绘制 → emit('match')
  4. onCaptchaMatch() → 关闭弹窗 → doLogin()
  5. doLogin() → request.post('/api/login', ...) → 成功存 token 跳 /home
                                            → 失败显示红色错误信息

  状态: email, password, loading, errorMsg, showCaptcha
-->
<template>
  <div class="login-page">
    <!-- Left: Form Panel -->
    <div class="login-left">
      <div class="form-wrapper">
        <div class="form-header">
          <h1 class="app-title">数据平台</h1>
          <p class="app-subtitle">登录您的账号以继续</p>
        </div>

        <form class="login-form" @submit.prevent="handleLogin">
          <div class="field">
            <label for="email">邮箱</label>
            <input
              id="email"
              v-model.trim="email"
              type="email"
              placeholder="请输入邮箱地址"
              autocomplete="username"
              :disabled="loading"
            />
          </div>

          <div class="field">
            <label for="password">密码</label>
            <input
              id="password"
              v-model="password"
              type="password"
              placeholder="请输入密码"
              autocomplete="current-password"
              :disabled="loading"
            />
          </div>

          <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>

          <button type="submit" class="btn-login" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            <span>{{ loading ? '登录中...' : '登 录' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Right: Brand Panel -->
    <div class="login-right">
      <div class="brand-content">
        <div class="brand-icon">
          <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="80" height="80" rx="16" fill="rgba(255,255,255,0.15)"/>
            <path d="M40 20 L56 32 L40 44 L24 32Z" fill="rgba(255,255,255,0.9)"/>
            <path d="M24 36 L40 48 L56 36 V52 L40 64 L24 52Z" fill="rgba(255,255,255,0.6)"/>
          </svg>
        </div>
        <h2 class="brand-title">统一数据分析平台</h2>
        <p class="brand-desc">一站式数据采集、分析与可视化，让数据驱动业务增长</p>
        <ul class="brand-features">
          <li>实时数据采集与埋点管理</li>
          <li>多维度交叉分析与用户画像</li>
          <li>智能看板与可视化报表</li>
        </ul>
      </div>
    </div>

    <!--
      Pattern Lock Modal —— Teleport 到 body 避免 overflow hidden 裁剪。
      点击遮罩层 (.modal-overlay @click.self) 可关闭。
    -->
    <Teleport to="body">
      <div v-if="showCaptcha" class="modal-overlay" @click.self="cancelCaptcha">
        <div class="modal-card">
          <h3 class="modal-title">安全验证</h3>
          <p class="modal-sub">请按序号顺序绘制图案，以确认您不是机器人</p>
          <PatternLock
            ref="patternLock"
            @match="onCaptchaMatch"
            @fail="onCaptchaFail"
          />
          <button class="modal-close" @click="cancelCaptcha">取消</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
/**
 * LoginView —— 登录页逻辑。
 *
 * ── 函数调用链 ──
 * handleLogin()         表单校验 → 弹窗
 *   cancelCaptcha()     关闭弹窗
 *   onCaptchaMatch()    PatternLock 验证通过 → 关闭弹窗 → doLogin()
 *   onCaptchaFail()     PatternLock 验证失败（组件内自动刷新路径）
 *   doLogin()           调用 request.post('/api/login') → setToken → router.push('/home')
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import request, { setToken } from '../request'
import PatternLock from '../components/PatternLock.vue'

const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')
const showCaptcha = ref(false)
const patternLock = ref(null)

/** 表单提交入口 —— 校验后弹出图案验证弹窗 */
function handleLogin() {
  errorMsg.value = ''

  if (!email.value) {
    errorMsg.value = '请输入邮箱地址'
    return
  }
  if (!password.value) {
    errorMsg.value = '请输入密码'
    return
  }

  showCaptcha.value = true
}

/** 关闭验证弹窗（用户主动取消） */
function cancelCaptcha() {
  showCaptcha.value = false
}

/** 图案验证通过 —— 关闭弹窗，执行实际登录请求 */
function onCaptchaMatch() {
  showCaptcha.value = false
  doLogin()
}

/** 图案验证失败 —— PatternLock 内部已自动刷新路径，此处为钩子占位 */
function onCaptchaFail() {
  // pattern regenerates automatically in the component
}

/** 执行登录 API 请求 */
async function doLogin() {
  loading.value = true
  try {
    const data = await request.post('/api/login', {
      email: email.value,
      password: password.value,
    })
    if (data.code === 200) {
      setToken(data.data.token)
      router.push('/home')
    }
  } catch (err) {
    errorMsg.value = err.message || '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  min-height: 100vh;
}

/* ===== Left Panel ===== */
.login-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  padding: 2rem;
}

.form-wrapper {
  width: 100%;
  max-width: 400px;
}

.form-header {
  margin-bottom: 2rem;
}

.app-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
}

.app-subtitle {
  font-size: 0.95rem;
  color: #888;
}

/* Fields */
.field {
  margin-bottom: 1.25rem;
}

.field label {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 0.4rem;
}

.field input {
  width: 100%;
  height: 44px;
  padding: 0 0.75rem;
  font-size: 0.95rem;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  outline: none;
  transition: border-color 0.2s;
}

.field input:focus {
  border-color: #4f6ef7;
  box-shadow: 0 0 0 2px rgba(79, 110, 247, 0.1);
}

.field input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

/* Error message */
.error-msg {
  color: #e74c3c;
  font-size: 0.85rem;
  margin-bottom: 1rem;
}

/* Login button */
.btn-login {
  width: 100%;
  height: 44px;
  margin-top: 0.5rem;
  font-size: 1rem;
  font-weight: 500;
  color: #fff;
  background: #4f6ef7;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background 0.2s;
}

.btn-login:hover:not(:disabled) {
  background: #3b56e0;
}

.btn-login:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ===== Modal ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background: #fff;
  border-radius: 12px;
  padding: 2rem 2rem 1.5rem;
  width: 360px;
  text-align: center;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.modal-title {
  font-size: 1.15rem;
  color: #1a1a2e;
  margin-bottom: 0.25rem;
}

.modal-sub {
  font-size: 0.8rem;
  color: #999;
  margin-bottom: 1.25rem;
}

.modal-close {
  margin-top: 0.75rem;
  background: none;
  border: none;
  color: #999;
  font-size: 0.85rem;
  cursor: pointer;
}

.modal-close:hover {
  color: #666;
}

/* ===== Right Panel ===== */
.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2d3b7a 0%, #4f6ef7 50%, #6c8cff 100%);
  padding: 3rem;
  position: relative;
  overflow: hidden;
}

.login-right::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -30%;
  width: 600px;
  height: 600px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 50%;
  pointer-events: none;
}

.brand-content {
  position: relative;
  max-width: 420px;
  text-align: center;
  color: #fff;
}

.brand-icon {
  margin-bottom: 2rem;
}

.brand-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.brand-desc {
  font-size: 0.95rem;
  opacity: 0.8;
  line-height: 1.6;
  margin-bottom: 2.5rem;
}

.brand-features {
  list-style: none;
  text-align: left;
  display: inline-block;
}

.brand-features li {
  font-size: 0.9rem;
  opacity: 0.75;
  line-height: 2;
  padding-left: 1.5rem;
  position: relative;
}

.brand-features li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .login-right {
    display: none;
  }

  .login-left {
    padding: 1.5rem;
  }

  .modal-card {
    width: 90vw;
    padding: 1.5rem;
  }
}
</style>
