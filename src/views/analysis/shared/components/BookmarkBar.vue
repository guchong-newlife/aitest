<template>
  <div class="bookmark-bar">
    <div class="page-title">{{ title }}</div>
    <div class="bookmark-area">
      <n-select
        v-model:value="selectedBookmark"
        :options="bookmarkOptions"
        placeholder="— 选择已保存书签 —"
        clearable
        size="small"
        style="min-width: 200px"
        @update:value="onSelectBookmark"
      />
      <n-button size="small" @click="showSaveModal = true">保存</n-button>
    </div>

    <!-- 保存书签 Modal -->
    <n-modal v-model:show="showSaveModal" title="保存书签">
      <div style="padding: 20px; width: 400px">
        <n-input
          v-model:value="bookmarkName"
          placeholder="请输入书签名称"
          style="margin-bottom: 12px"
        />
        <n-space justify="end">
          <n-button @click="showSaveModal = false">取消</n-button>
          <n-button
            type="primary"
            :disabled="!bookmarkName.trim()"
            @click="onSave"
          >确认</n-button>
        </n-space>
      </div>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { NSelect, NButton, NModal, NInput, NSpace } from 'naive-ui'
import { fetchBookmarks, saveBookmark } from '../../event/api/eventAnalysis.js'

const props = defineProps({
  moduleName: { type: String, required: true },
  title: { type: String, default: '事件分析' },
  currentConfig: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['load'])

const bookmarkList = ref([])
const selectedBookmark = ref(null)
const bookmarkName = ref('')
const showSaveModal = ref(false)

const bookmarkOptions = ref([])

async function loadBookmarks() {
  try {
    const res = await fetchBookmarks(props.moduleName)
    bookmarkList.value = res.data || []
    bookmarkOptions.value = bookmarkList.value.map(b => ({
      label: b.label,
      value: b.value,
    }))
  } catch (e) { /* 静默 */ }
}

function onProjectSwitched() {
  selectedBookmark.value = null
  loadBookmarks()
}

onMounted(() => {
  loadBookmarks()
  window.addEventListener('project-switched', onProjectSwitched)
})

onUnmounted(() => {
  window.removeEventListener('project-switched', onProjectSwitched)
})

function onSelectBookmark(value) {
  if (!value) return
  const bm = bookmarkList.value.find(b => b.value === value)
  if (bm && bm.query) {
    emit('load', bm.query)
    window.$message.success('书签加载成功')
  }
}

async function onSave() {
  if (!bookmarkName.value.trim()) {
    window.$message.warning('请输入书签名称')
    return
  }
  try {
    const query = JSON.parse(JSON.stringify(props.currentConfig))
    const res = await saveBookmark(bookmarkName.value.trim(), query)
    const saved = res.data
    bookmarkList.value.push(saved)
    bookmarkOptions.value.push({ label: saved.label, value: saved.value })
    window.$message.success('书签保存成功')
    showSaveModal.value = false
    bookmarkName.value = ''
  } catch (e) {
    window.$message.error('保存失败: ' + (e.message || '未知错误'))
  }
}
</script>

<style scoped>
.bookmark-bar {
  display: flex;
  align-items: center;
  gap: 16px;
}
.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #171C26;
  flex: 1;
}
.bookmark-area {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
