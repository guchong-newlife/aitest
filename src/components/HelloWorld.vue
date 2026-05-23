<!--
  欢迎组件 —— 展示传入的 msg 提示，纯展示无逻辑。
  被 HomeView 引用。
-->
<template>
  <div class="hello-world">
    <p class="message">{{ msg }}</p>
    <p class="hint">
      Edit <code>src/App.vue</code> to get started
    </p>
  </div>
</template>

<script setup>
defineProps({
  msg: {
    type: String,
    required: true,
  },
})
</script>
