<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
    <el-breadcrumb-item v-for="(item, index) in breadcrumbs" 
      :key="index"
    >
      {{ item.meta?.title }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const breadcrumbs = ref([])

// 监听路由变化更新面包屑
watch(
  () => route.path,
  () => {
    breadcrumbs.value = route.matched.filter(item => item.meta && item.meta.title)
  },
  { immediate: true }
)
</script> 