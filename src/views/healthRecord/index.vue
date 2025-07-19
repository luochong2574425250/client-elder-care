<template>
  <div class="health-record-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><FirstAidKit /></el-icon>
            {{ userRole === 'admin' ? '健康记录管理' : '我负责老人的健康记录' }}
          </h2>
          <p class="page-description">
            {{ userRole === 'admin' ? '管理所有老人健康记录，监控体征数据和健康状况' : '查看和记录我负责老人的健康数据' }}
          </p>
        </div>
        <div class="header-right">
          <el-button
            v-if="userRole === 'caregiver'"
            type="primary"
            @click="handleQuickRecord"
            :icon="icons.Plus"
          >
            快速记录
          </el-button>
          <el-button
            v-if="userRole === 'admin'"
            type="primary"
            @click="handleAdd"
            :icon="icons.Plus"
          >
            新增记录
          </el-button>
          <el-button
            v-if="userRole === 'admin'"
            type="success"
            @click="exportData"
            :icon="icons.Download"
          >
            导出数据
          </el-button>
          <el-button
            v-if="userRole === 'admin'"
            type="warning"
            @click="showAnalysisModal"
            :icon="icons.TrendCharts"
          >
            健康分析
          </el-button>
        </div>
      </div>
    </div>

    <!-- 健康指标概览 -->
    <div class="health-overview">
      <el-row :gutter="20">
        <!-- 管理员视图 -->
        <template v-if="userRole === 'admin'">
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card normal">
              <div class="health-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">体征正常</div>
                <div class="health-value">{{ healthStats.normal }}</div>
                <div class="health-desc">全院老人</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card warning">
              <div class="health-icon">
                <el-icon><WarningFilled /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">需要关注</div>
                <div class="health-value">{{ healthStats.abnormal }}</div>
                <div class="health-desc">异常情况</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card today">
              <div class="health-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">今日检测</div>
                <div class="health-value">{{ healthStats.todayCheck }}</div>
                <div class="health-desc">全院完成</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card total">
              <div class="health-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">总记录数</div>
                <div class="health-value">{{ healthStats.total }}</div>
                <div class="health-desc">本月累计</div>
              </div>
            </div>
          </el-col>
        </template>

        <!-- 护工视图 -->
        <template v-if="userRole === 'caregiver'">
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card my-elderly">
              <div class="health-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">我负责的老人</div>
                <div class="health-value">{{ myElderlyStats.total }}</div>
                <div class="health-desc">总人数</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card normal">
              <div class="health-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">健康状况良好</div>
                <div class="health-value">{{ myElderlyStats.normal }}</div>
                <div class="health-desc">我负责的老人</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card warning">
              <div class="health-icon">
                <el-icon><WarningFilled /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">需要关注</div>
                <div class="health-value">{{ myElderlyStats.attention }}</div>
                <div class="health-desc">重点关注</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="health-card today">
              <div class="health-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="health-content">
                <div class="health-title">今日任务</div>
                <div class="health-value">{{ myElderlyStats.todayTasks }}</div>
                <div class="health-desc">待完成检测</div>
              </div>
            </div>
          </el-col>
        </template>
      </el-row>
    </div>

    <!-- 搜索和表格 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Search /></el-icon>
          <span class="header-title">健康记录查询</span>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <!-- 管理员可以搜索所有老人 -->
          <el-form-item v-if="userRole === 'admin'" label="老人姓名">
            <el-input
              v-model="searchForm.elderlyName"
              placeholder="请输入老人姓名（可搜索全院老人）"
              clearable
            />
          </el-form-item>

          <!-- 护工只能在自己负责的老人中搜索 -->
          <el-form-item v-if="userRole === 'caregiver'" label="老人姓名">
            <el-select
              v-model="searchForm.elderlyName"
              placeholder="选择我负责的老人"
              clearable
              filterable
            >
              <el-option
                v-for="elderly in myElderlyList"
                :key="elderly.id"
                :label="elderly.name"
                :value="elderly.name"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="健康状态">
            <el-select v-model="searchForm.status" placeholder="选择健康状态" clearable>
              <el-option label="正常" value="normal" />
              <el-option label="异常" value="abnormal" />
              <el-option label="需关注" value="attention" />
            </el-select>
          </el-form-item>

          <!-- 管理员额外的筛选条件 -->
          <el-form-item v-if="userRole === 'admin'" label="负责护工">
            <el-select v-model="searchForm.caregiverId" placeholder="选择护工" clearable>
              <el-option
                v-for="caregiver in caregiverList"
                :key="caregiver.id"
                :label="caregiver.name"
                :value="caregiver.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="日期">
            <el-date-picker v-model="searchForm.date" type="date" placeholder="选择日期" />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="fetchData" :icon="icons.Search">查询</el-button>
            <el-button @click="resetSearch" :icon="icons.Refresh">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        :data="healthRecords"
        style="width: 100%"
        v-loading="loading"
        class="modern-table"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="序号" width="70" align="center">
          <template #default="scope">
            <div class="index-cell">
              {{ (pagination.page - 1) * pagination.pageSize + scope.$index + 1 }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="elderlyName" label="老人姓名" width="120" align="center">
          <template #default="scope">
            <div class="elderly-name">
              <el-icon class="name-icon"><User /></el-icon>
              <span>{{ scope.row.elderlyName }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="checkTime" label="检测时间" width="160" align="center">
          <template #default="scope">
            <div class="time-info">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.checkTime) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="体征数据" min-width="300">
          <template #default="scope">
            <div class="vital-signs">
              <div class="vital-item">
                <span class="vital-label">血压:</span>
                <span class="vital-value" :class="getVitalStatus(scope.row.bloodPressure, 'bp')">
                  {{ scope.row.bloodPressure }}
                </span>
              </div>
              <div class="vital-item">
                <span class="vital-label">心率:</span>
                <span class="vital-value" :class="getVitalStatus(scope.row.heartRate, 'hr')">
                  {{ scope.row.heartRate }}次/分
                </span>
              </div>
              <div class="vital-item">
                <span class="vital-label">体温:</span>
                <span class="vital-value" :class="getVitalStatus(scope.row.temperature, 'temp')">
                  {{ scope.row.temperature }}°C
                </span>
              </div>
              <div class="vital-item">
                <span class="vital-label">血糖:</span>
                <span class="vital-value" :class="getVitalStatus(scope.row.bloodSugar, 'bs')">
                  {{ scope.row.bloodSugar }}mmol/L
                </span>
              </div>
              <div class="vital-item">
                <span class="vital-label">血氧:</span>
                <span class="vital-value" :class="getVitalStatus(scope.row.oxygenSaturation, 'os')">
                  {{ scope.row.oxygenSaturation }}%
                </span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="健康状态" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getHealthStatusTag(scope.row.status)" size="small">
              {{ getHealthStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="remarks" label="备注" min-width="150" show-overflow-tooltip />

        <el-table-column prop="operatorName" label="操作人" width="120" align="center">
          <template #default="scope">
            <div class="operator-info">
              <el-icon class="operator-icon"><UserFilled /></el-icon>
              <span>{{ scope.row.operatorName }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button type="primary" size="small" @click="viewDetail(scope.row)" :icon="icons.View">
                查看
              </el-button>
              <el-button type="warning" size="small" @click="editRecord(scope.row)" :icon="icons.Edit">
                编辑
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          background
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  FirstAidKit,
  Plus,
  Download,
  User,
  TrendCharts,
  WarningFilled,
  Calendar,
  Document,
  Search,
  Refresh,
  Clock,
  UserFilled,
  View,
  Edit
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  FirstAidKit: markRaw(FirstAidKit),
  Plus: markRaw(Plus),
  Download: markRaw(Download),
  User: markRaw(User),
  TrendCharts: markRaw(TrendCharts),
  WarningFilled: markRaw(WarningFilled),
  Calendar: markRaw(Calendar),
  Document: markRaw(Document),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Clock: markRaw(Clock),
  UserFilled: markRaw(UserFilled),
  View: markRaw(View),
  Edit: markRaw(Edit)
}

// 获取用户角色
const userRole = ref(localStorage.getItem('userRole') || 'admin')
const userId = ref(localStorage.getItem('userId') || '1')

// 搜索表单
const searchForm = reactive({
  elderlyName: '',
  status: '',
  caregiverId: '',
  date: ''
})

// 数据状态
const healthRecords = ref([])
const loading = ref(false)
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 管理员统计数据
const healthStats = ref({
  normal: 32,
  abnormal: 8,
  todayCheck: 25,
  total: 156
})

// 护工个人统计数据
const myElderlyStats = ref({
  total: 8,
  normal: 6,
  attention: 2,
  todayTasks: 5
})

// 护工负责的老人列表
const myElderlyList = ref([
  { id: 1, name: '张奶奶' },
  { id: 2, name: '王爷爷' },
  { id: 3, name: '刘奶奶' },
  { id: 4, name: '陈爷爷' },
  { id: 5, name: '李奶奶' },
  { id: 6, name: '赵爷爷' },
  { id: 7, name: '孙奶奶' },
  { id: 8, name: '周爷爷' }
])

// 护工列表（管理员用）
const caregiverList = ref([
  { id: 1, name: '李护工' },
  { id: 2, name: '张护工' },
  { id: 3, name: '王护工' },
  { id: 4, name: '刘护工' }
])

// 模拟数据
const mockAllData = [
  {
    id: 1,
    elderlyName: '张奶奶',
    checkTime: '2024-01-15 14:30:00',
    bloodPressure: '120/80',
    heartRate: '72',
    temperature: '36.5',
    bloodSugar: '5.8',
    oxygenSaturation: '98',
    status: 'normal',
    remarks: '各项指标正常',
    operatorName: '李护工',
    caregiverId: 1
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    checkTime: '2024-01-15 16:00:00',
    bloodPressure: '140/90',
    heartRate: '85',
    temperature: '36.8',
    bloodSugar: '7.2',
    oxygenSaturation: '96',
    status: 'attention',
    remarks: '血压偏高，需要关注',
    operatorName: '李护工',
    caregiverId: 1
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    checkTime: '2024-01-15 10:00:00',
    bloodPressure: '110/70',
    heartRate: '68',
    temperature: '36.3',
    bloodSugar: '5.2',
    oxygenSaturation: '99',
    status: 'normal',
    remarks: '健康状况良好',
    operatorName: '张护工',
    caregiverId: 2
  }
]

// 根据用户角色获取数据
const fetchData = async () => {
  loading.value = true

  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    let filteredData = [...mockAllData]

    // 护工只能看到自己负责的老人记录
    if (userRole.value === 'caregiver') {
      const myElderlyNames = myElderlyList.value.map(elderly => elderly.name)
      filteredData = filteredData.filter(record =>
        myElderlyNames.includes(record.elderlyName)
      )
    }

    // 按搜索条件筛选
    if (searchForm.elderlyName) {
      filteredData = filteredData.filter(record =>
        record.elderlyName.includes(searchForm.elderlyName)
      )
    }

    if (searchForm.status) {
      filteredData = filteredData.filter(record =>
        record.status === searchForm.status
      )
    }

    if (searchForm.caregiverId) {
      filteredData = filteredData.filter(record =>
        record.caregiverId === searchForm.caregiverId
      )
    }

    // 分页处理
    const startIndex = (pagination.page - 1) * pagination.pageSize
    const endIndex = startIndex + pagination.pageSize

    healthRecords.value = filteredData.slice(startIndex, endIndex)
    pagination.total = filteredData.length

  } catch (error) {
    console.error('获取健康记录失败:', error)
    healthRecords.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.elderlyName = ''
  searchForm.status = ''
  searchForm.caregiverId = ''
  searchForm.date = ''
  pagination.page = 1
  fetchData()
}

// 新增记录（管理员）
const handleAdd = () => {
  ElMessage.info('新增健康记录功能演示')
}

// 快速记录（护工）
const handleQuickRecord = () => {
  ElMessage.info('快速记录功能演示')
}

// 导出数据（管理员）
const exportData = () => {
  ElMessage.info('导出健康记录数据功能演示')
}

// 显示健康分析（管理员）
const showAnalysisModal = () => {
  ElMessage.info('显示健康趋势分析和异常预警功能演示')
}

// 查看详情
const viewDetail = (row) => {
  ElMessage.info(`查看 ${row.elderlyName} 的健康记录详情`)
}

// 编辑记录
const editRecord = (row) => {
  ElMessage.info(`编辑 ${row.elderlyName} 的健康记录`)
}

// 获取体征状态
const getVitalStatus = (value, type) => {
  // 简单的状态判断逻辑
  return 'normal'
}

// 获取健康状态标签类型
const getHealthStatusTag = (status) => {
  const tagMap = {
    'normal': 'success',
    'attention': 'warning',
    'abnormal': 'danger'
  }
  return tagMap[status] || 'info'
}

// 获取健康状态文本
const getHealthStatusText = (status) => {
  const textMap = {
    'normal': '正常',
    'attention': '需关注',
    'abnormal': '异常'
  }
  return textMap[status] || '未知'
}

// 格式化时间
const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchData()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.health-record-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

// 页面头部样式
.page-header {
  margin-bottom: 24px;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;

    .header-left {
      .page-title {
        display: flex;
        align-items: center;
        margin: 0 0 8px 0;
        font-size: 24px;
        font-weight: 600;
        color: #303133;

        .title-icon {
          margin-right: 12px;
          color: #67c23a;
        }
      }

      .page-description {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }

    .header-right {
      display: flex;
      gap: 12px;
    }
  }
}

// 健康概览样式
.health-overview {
  margin-bottom: 24px;

  .health-card {
    display: flex;
    align-items: center;
    padding: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    height: 100%;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .health-icon {
      margin-right: 16px;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
    }

    .health-content {
      .health-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 8px;
      }

      .health-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .health-desc {
        font-size: 12px;
        color: #c0c4cc;
      }
    }

    &.normal .health-icon {
      background: linear-gradient(135deg, #67c23a, #81c784);
      color: white;
    }

    &.warning .health-icon {
      background: linear-gradient(135deg, #e6a23c, #ffb74d);
      color: white;
    }

    &.today .health-icon {
      background: linear-gradient(135deg, #409eff, #64b5f6);
      color: white;
    }

    &.total .health-icon {
      background: linear-gradient(135deg, #f56c6c, #ff8a80);
      color: white;
    }

    &.my-elderly .health-icon {
      background: linear-gradient(135deg, #909399, #b0b3b8);
      color: white;
    }
  }
}

// 卡片头部样式
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;

  .header-icon {
    color: #409eff;
  }
}

// 表格卡片样式
.table-card {
  border-radius: 12px;
  overflow: hidden;

  .search-form {
    margin-bottom: 20px;

    .el-form-item {
      margin-bottom: 16px;
    }
  }

  .modern-table {
    .index-cell {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: #f0f9ff;
      color: #409eff;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 600;
    }

    .elderly-name {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: center;

      .name-icon {
        color: #67c23a;
      }
    }

    .time-info {
      display: flex;
      align-items: center;
      gap: 4px;
      justify-content: center;
      font-size: 12px;
      color: #606266;

      .time-icon {
        color: #409eff;
        font-size: 12px;
      }
    }

    .operator-info {
      display: flex;
      align-items: center;
      gap: 4px;
      justify-content: center;

      .operator-icon {
        color: #409eff;
        font-size: 14px;
      }
    }

    .vital-signs {
      .vital-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 4px;
        font-size: 12px;

        .vital-label {
          color: #909399;
        }

        .vital-value {
          font-weight: 500;

          &.normal {
            color: #67c23a;
          }

          &.warning {
            color: #e6a23c;
          }

          &.danger {
            color: #f56c6c;
          }
        }
      }
    }

    .action-buttons {
      display: flex;
      gap: 8px;
      justify-content: center;
    }
  }

  .pagination-container {
    margin-top: 24px;
    display: flex;
    justify-content: center;
    padding: 20px 0;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .health-record-page {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;

      .header-right {
        width: 100%;

        .el-button {
          flex: 1;
        }
      }
    }
  }

  .health-card {
    margin-bottom: 16px;

    .health-icon {
      width: 40px;
      height: 40px;
      font-size: 20px;
    }
  }
}
</style>