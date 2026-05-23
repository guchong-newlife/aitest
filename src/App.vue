<template>
  <n-config-provider :theme-overrides="blueTheme">
    <template v-if="$route.meta.layout === 'blank'">
      <router-view />
    </template>
    <template v-else>
      <TopNavbar
        :userInfo="userInfo"
        @logout="onLogout"
      />
      <router-view />
    </template>
  </n-config-provider>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NConfigProvider } from 'naive-ui'
import TopNavbar from './components/global/TopNavbar.vue'
import request from './request'

const blueTheme = {
  common: {
    primaryColor: '#1a73e8',
    primaryColorHover: '#4a9ff5',
    primaryColorPressed: '#1557b0',
    primaryColorSuppl: '#1a73e8',
  },
}

const router = useRouter()
const route = useRoute()

const userInfo = ref({
  id: '',
  name: '',
  email: '',
  avatar: '',
  role: '',
})

async function fetchUserInfo() {
  try {
    const res = await request.get('/api/user/info')
    if (res.data) {
      userInfo.value = res.data
    }
  } catch (e) {
    // 使用默认值
  }
}

onMounted(fetchUserInfo)

function onLogout() {
  localStorage.removeItem('token')
  localStorage.removeItem('currentProductId')
  router.push('/')
}
</script>
