<template>
  <div class="health-check-history-container">
    <!-- 顶部搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="searchForm.startTime"
            type="date"
            placeholder="选择开始日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
            v-model="searchForm.endTime"
            type="date"
            placeholder="选择结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 历史记录列表 -->
    <el-card class="list-card">
      <el-table :data="historyList" style="width: 100%">
        <el-table-column prop="checkTime" label="检测时间" width="180" />
        <el-table-column prop="bloodPressure" label="血压" width="120" />
        <el-table-column prop="heartRate" label="心率" width="100">
          <template #default="{ row }">
            {{ row.heartRate }} 次/分
          </template>
        </el-table-column>
        <el-table-column prop="temperature" label="体温" width="100">
          <template #default="{ row }">
            {{ row.temperature }} ℃
          </template>
        </el-table-column>
        <el-table-column prop="bloodSugar" label="血糖" width="100">
          <template #default="{ row }">
            {{ row.bloodSugar }} mmol/L
          </template>
        </el-table-column>
        <el-table-column prop="oxygenSaturation" label="血氧" width="100">
          <template #default="{ row }">
            {{ row.oxygenSaturation }}%
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'">
              {{ row.status === 0 ? '正常' : '异常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remarks" label="备注" show-overflow-tooltip />
        <el-table-column prop="operatorName" label="操作人" width="120" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getHealthCheckHistory } from '@/api/care'
import { ElMessage } from 'element-plus'

const route = useRoute()

// 搜索表单
const searchForm = reactive({
  startTime: '',
  endTime: ''
})

const loading = ref(false)
const error = ref(null)
const retryCount = ref(3)
const historyList = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

// 获取历史记录
const getHistoryList = async (retry = retryCount.value) => {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    const params = {
      elderlyId: route.query.elderlyId,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    
    if (!params.elderlyId) {
      throw new Error('缺少老人ID参数')
    }
    
    const res = await getHealthCheckHistory(params)
    if (res.code === 0) {
      historyList.value = res.data.items
      total.value = res.data.total
    } else {
      throw new Error(res.message || '获取历史记录失败')
    }
  } catch (error) {
    console.error('获取历史记录失败:', error)
    if (retry > 0) {
      ElMessage.warning(`获取数据失败，正在重试(${retry})...`)
      await new Promise(resolve => setTimeout(resolve, 1000))
      return getHistoryList(retry - 1)
    }
    error.value = error
    ElMessage.error(error.message || '获取历史记录失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  if (!route.query.elderlyId) {
    ElMessage.warning('缺少老人ID参数')
    return
  }
  pageNum.value = 1
  getHistoryList()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pageSize.value = val
  getHistoryList()
}

// 页码改变
const handleCurrentChange = (val) => {
  pageNum.value = val
  getHistoryList()
}

// 页面加载时获取数据
onMounted(() => {
  if (!route.query.elderlyId) {
    ElMessage.warning('缺少老人ID参数')
    return
  }
  getHistoryList()
})
</script>

<style scoped>
.health-check-history-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.list-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style> 