<template>
  <div class="diet-record-page">
    <el-card>
      <div class="header">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="老人姓名">
            <el-input v-model="searchForm.elderlyName" placeholder="请输入老人姓名" />
          </el-form-item>
          <el-form-item label="日期">
            <el-date-picker v-model="searchForm.date" type="date" placeholder="选择日期" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="fetchData">查询</el-button>
          </el-form-item>
        </el-form>
      </div>
      <el-table :data="dietRecords" style="width: 100%" v-loading="loading">
        <el-table-column prop="elderlyName" label="老人姓名" width="120" />
        <el-table-column prop="mealType" label="餐次" width="100" />
        <el-table-column prop="mealTime" label="用餐时间" width="120" />
        <el-table-column prop="foodItems" label="食物清单" />
        <el-table-column prop="appetite" label="食欲" width="80" />
        <el-table-column prop="remarks" label="备注" />
        <el-table-column prop="operatorName" label="操作人" width="100" />
      </el-table>
      <el-pagination
        v-model:current-page="pagination.page"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        layout="total, prev, pager, next"
        @current-change="fetchData"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const searchForm = ref({ elderlyName: '', date: '' })
const dietRecords = ref([])
const loading = ref(false)
const pagination = ref({ page: 1, pageSize: 10, total: 0 })

function fetchData() {
  loading.value = true
  // TODO: 调用API获取饮食记录数据
  setTimeout(() => {
    loading.value = false
    // 示例数据
    dietRecords.value = [
      { elderlyName: '王老太', mealType: '早餐', mealTime: '08:00', foodItems: '粥,鸡蛋,牛奶', appetite: '好', remarks: '无', operatorName: '管理员' }
    ]
    pagination.value.total = 1
  }, 500)
}
fetchData()
</script>

<style scoped>
.diet-record-page { padding: 24px; }
.header { margin-bottom: 16px; }
</style> 