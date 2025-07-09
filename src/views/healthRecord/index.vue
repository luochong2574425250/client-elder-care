<template>
  <div class="health-record-page">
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
      <el-table :data="healthRecords" style="width: 100%" v-loading="loading">
        <el-table-column prop="elderlyName" label="老人姓名" width="120" />
        <el-table-column prop="checkTime" label="检测时间" width="140" />
        <el-table-column prop="bloodPressure" label="血压" width="100" />
        <el-table-column prop="heartRate" label="心率" width="80" />
        <el-table-column prop="temperature" label="体温" width="80" />
        <el-table-column prop="bloodSugar" label="血糖" width="80" />
        <el-table-column prop="oxygenSaturation" label="血氧" width="80" />
        <el-table-column prop="status" label="状态" width="80" />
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
const healthRecords = ref([])
const loading = ref(false)
const pagination = ref({ page: 1, pageSize: 10, total: 0 })

function fetchData() {
  loading.value = true
  // TODO: 调用API获取健康记录数据
  setTimeout(() => {
    loading.value = false
    // 示例数据
    healthRecords.value = [
      { elderlyName: '王老太', checkTime: '2025-05-14 08:30', bloodPressure: '120/80', heartRate: 75, temperature: 36.5, bloodSugar: 5.6, oxygenSaturation: 98, status: '正常', remarks: '无', operatorName: '管理员' }
    ]
    pagination.value.total = 1
  }, 500)
}
fetchData()
</script>

<style scoped>
.health-record-page { padding: 24px; }
.header { margin-bottom: 16px; }
</style> 