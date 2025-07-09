<template>
  <div class="care-daily">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="queryParams" ref="queryForm">
        <el-form-item label="老人姓名">
          <el-input
            v-model="queryParams.elderlyName"
            placeholder="请输入老人姓名"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="护理状态">
          <el-select v-model="queryParams.status" placeholder="请选择护理状态" clearable>
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>日常护理任务</span>
          <el-tag type="info">{{ currentTime }}</el-tag>
          </div>
      </template>

      <el-table
        v-loading="loading"
        :data="taskList"
        border
        stripe
      >
        <el-table-column type="index" label="序号" width="60" align="center">
          <template #default="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="elderInfo.name" label="老人姓名" min-width="100">
          <template #default="scope">
            <el-tooltip
              v-if="!scope.row.elderInfo"
              content="该老人信息已不存在，建议删除或更新任务"
              effect="dark"
              placement="top"
            >
              <span class="deleted-info">已删除</span>
            </el-tooltip>
            <span v-else>{{ scope.row.elderInfo.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="elderInfo.room" label="房间号" width="100" align="center">
          <template #default="scope">
            {{ scope.row.elderInfo?.room || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="elderInfo.careLevel" label="护理等级" width="100" align="center">
          <template #default="scope">
            <el-tag 
              v-if="scope.row.elderInfo" 
              :type="getCareLevelType(scope.row.elderInfo.careLevel)"
            >
              {{ getCareLevelLabel(scope.row.elderInfo.careLevel) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="scheduledTime" label="计划时间" width="160" align="center">
          <template #default="scope">
            {{ formatDateTime(scope.row.scheduledTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="requiredActions" label="所需操作" min-width="150">
          <template #default="scope">
            <el-tag
              v-for="action in getRequiredActions(scope.row.requiredActions)"
              :key="action"
              size="small"
              class="mx-1"
            >
              {{ action }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link
              :disabled="!scope.row.elderInfo || scope.row.status === 2"
              @click="handleCare(scope.row)"
            >
              记录护理
            </el-button>
            <el-button 
              type="primary" 
              link
              :disabled="!scope.row.elderInfo"
              @click="viewHistory(scope.row)"
            >
              历史记录
            </el-button>
            <el-button 
              v-if="!scope.row.elderInfo"
              type="danger" 
              link
              @click="handleInvalidTask(scope.row)"
            >
              删除任务
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
          </div>
    </el-card>

    <!-- 护理记录弹窗 -->
    <el-dialog
      v-model="careDialogVisible"
      title="护理记录"
      width="500px"
    >
      <el-form
        ref="careFormRef"
        :model="careForm"
        :rules="careRules"
        label-width="100px"
      >
        <el-form-item label="血压" prop="bloodPressure">
          <el-input v-model="careForm.bloodPressure" placeholder="请输入血压值" />
        </el-form-item>
        <el-form-item label="用药情况" prop="medication">
          <el-input
            v-model="careForm.medication"
            type="textarea"
            :rows="2"
            placeholder="请输入用药情况"
          />
            </el-form-item>
        <el-form-item label="护理内容" prop="careContent">
              <el-input
            v-model="careForm.careContent"
                type="textarea"
            :rows="3"
            placeholder="请输入护理内容"
          />
            </el-form-item>
          </el-form>
      <template #footer>
        <el-button @click="careDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCareForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 历史记录弹窗 -->
    <el-dialog
      v-model="historyDialogVisible"
      title="护理历史记录"
      width="800px"
    >
          <el-timeline>
            <el-timeline-item
          v-for="(history, index) in historyList"
          :key="index"
          :timestamp="history.careTime"
          :type="history.type"
        >
          <h4>{{ history.careContent }}</h4>
          <p v-if="history.bloodPressure">血压: {{ history.bloodPressure }} mmHg</p>
          <p v-if="history.temperature">体温: {{ history.temperature }} ℃</p>
          <p v-if="history.remarks">备注: {{ history.remarks }}</p>
            </el-timeline-item>
          </el-timeline>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDailyCareList, updateCareStatus, getCareHistory, deleteCareTask } from '@/api/care'

const loading = ref(false)
const error = ref(null)
const retryCount = ref(3)
const taskList = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const currentTime = ref(new Date().toLocaleDateString())

// 查询参数
const queryParams = ref({
  page: 1,
  size: 10,
  status: '',
  elderlyName: ''
})

// 护理表单
const careForm = reactive({
  elderlyId: '',
  bloodPressure: '',
  temperature: '',
  careContent: '',
  remarks: ''
})

// 表单验证规则
const careRules = {
  bloodPressure: [
    { required: true, message: '请输入血压值' },
    { pattern: /^\d{2,3}\/\d{2,3}$/, message: '请输入正确的血压格式，如: 120/80' }
  ],
  temperature: [
    { required: true, message: '请输入体温值' },
    { pattern: /^[3][5-9](\.\d)?$|^[4][0-2](\.\d)?$/, message: '请输入正确的体温范围(35-42℃)' }
  ],
  careContent: [
    { required: true, message: '请输入护理内容' }
  ]
}

// 弹窗控制
const careDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const careFormRef = ref(null)
const historyList = ref([])

// 获取列表数据
const getList = async (retry = retryCount.value) => {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    const res = await getDailyCareList(queryParams.value)
    if (res.code === 0) {
      taskList.value = res.data.items
      total.value = res.data.total
    } else {
      throw new Error(res.message || '获取任务列表失败')
    }
  } catch (error) {
    console.error('获取任务列表失败:', error)
    if (retry > 0) {
      ElMessage.warning(`获取数据失败，正在重试(${retry})...`)
      await new Promise(resolve => setTimeout(resolve, 1000))
      return getList(retry - 1)
    }
    error.value = error
    ElMessage.error(error.message || '获取任务列表失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 获取护理等级标签
const getCareLevelLabel = (level) => {
  const levelMap = {
    1: '一级护理',
    2: '二级护理',
    3: '三级护理'
  }
  return levelMap[level] || '未知等级'
}

// 获取护理等级类型
const getCareLevelType = (level) => {
  const typeMap = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  }
  return typeMap[level] || 'info'
}

// 获取状态标签
const getStatusLabel = (status) => {
  const statusMap = {
    0: '未开始',
    1: '进行中',
    2: '已完成'
  }
  return statusMap[status] || '未知状态'
}

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    0: 'info',
    1: 'warning',
    2: 'success'
  }
  return typeMap[status] || 'info'
}

// 格式化日期时间
const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  const date = new Date(datetime)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 获取所需操作
const getRequiredActions = (actions) => {
  return actions || []
}

// 查询
const handleQuery = () => {
  currentPage.value = 1
  getList()
}

// 重置查询
const resetQuery = () => {
  queryParams.value = {
    page: 1,
    size: 10,
    status: '',
    elderlyName: ''
  }
  handleQuery()
}

// 处理分页大小变化
const handleSizeChange = (val) => {
  pageSize.value = val
  queryParams.value.size = val
  getList()
}

// 处理页码变化
const handleCurrentChange = (val) => {
  currentPage.value = val
  queryParams.value.page = val
  getList()
}

// 处理护理记录
const handleCare = (row) => {
  careForm.elderlyId = row.elderInfo.id
  careDialogVisible.value = true
}

// 查看历史记录
const viewHistory = async (row) => {
  if (!row.elderInfo?.id) {
    ElMessage.warning('无法获取老人信息')
    return
  }
  
  loading.value = true
  error.value = null
  try {
    const res = await getCareHistory(row.elderInfo.id)
    if (res.code === 0) {
      historyList.value = res.data
      historyDialogVisible.value = true
    } else {
      throw new Error(res.message || '获取历史记录失败')
    }
  } catch (error) {
    console.error('获取历史记录失败:', error)
    ElMessage.error(error.message || '获取历史记录失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 处理无效任务
const handleInvalidTask = (row) => {
  if (!row.taskId) {
    ElMessage.warning('无法获取任务信息')
    return
  }

  ElMessageBox.confirm(
    '确定要删除该任务吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    loading.value = true
    error.value = null
    try {
      const res = await deleteCareTask(row.taskId)
      if (res.code === 0) {
        ElMessage.success('删除成功')
        getList()
      } else {
        throw new Error(res.message || '删除失败')
      }
    } catch (error) {
      console.error('删除任务失败:', error)
      ElMessage.error(error.message || '删除失败，请稍后重试')
    } finally {
      loading.value = false
    }
  }).catch(() => {
    // 用户取消删除操作
  })
}

// 提交护理表单
const submitCareForm = async () => {
  if (!careFormRef.value) return
  
  try {
    await careFormRef.value.validate()
    loading.value = true
    error.value = null
    
    const res = await updateCareStatus({
      elderlyId: careForm.elderlyId,
      ...careForm
    })
    
    if (res.code === 0) {
      ElMessage.success('记录成功')
      careDialogVisible.value = false
      getList()
    } else {
      throw new Error(res.message || '记录失败')
    }
  } catch (error) {
    console.error('提交护理记录失败:', error)
    if (error.message) {
      ElMessage.error(error.message)
    } else {
      ElMessage.error('提交失败，请检查表单数据是否正确')
    }
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.care-daily {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .deleted-info {
    color: #f56c6c;
    cursor: help;
  }
  
  .mx-1 {
    margin: 0 4px;
  }
}
</style> 