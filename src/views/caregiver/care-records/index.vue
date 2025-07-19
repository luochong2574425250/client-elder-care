<template>
  <div class="care-records-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Document /></el-icon>
            护理记录
          </h2>
          <p class="page-description">记录老人的日常护理情况，确保护理质量和连续性</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showAddRecord" :icon="icons.Plus">
            新增护理记录
          </el-button>
        </div>
      </div>
    </div>

    <!-- 今日护理概览 -->
    <div class="today-overview">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card total">
            <div class="card-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ todayStats.totalRecords }}</div>
              <div class="card-label">今日记录</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card completed">
            <div class="card-icon">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ todayStats.completedCare }}</div>
              <div class="card-label">已完成护理</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card pending">
            <div class="card-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ todayStats.pendingCare }}</div>
              <div class="card-label">待护理</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card abnormal">
            <div class="card-icon">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ todayStats.abnormalCases }}</div>
              <div class="card-label">异常情况</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选搜索 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="老人姓名">
              <el-input
                v-model="searchForm.elderlyName"
                placeholder="请输入老人姓名"
                clearable
                :prefix-icon="icons.User"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="护理类型">
              <el-select 
                v-model="searchForm.careType" 
                placeholder="请选择类型" 
                clearable
                style="width: 100%"
              >
                <el-option label="日常护理" value="daily" />
                <el-option label="医疗护理" value="medical" />
                <el-option label="康复护理" value="rehabilitation" />
                <el-option label="特殊护理" value="special" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="护理状态">
              <el-select 
                v-model="searchForm.status" 
                placeholder="请选择状态" 
                clearable
                style="width: 100%"
              >
                <el-option label="已完成" value="completed">
                  <el-tag type="success" size="small">已完成</el-tag>
                </el-option>
                <el-option label="进行中" value="ongoing">
                  <el-tag type="warning" size="small">进行中</el-tag>
                </el-option>
                <el-option label="待开始" value="pending">
                  <el-tag type="info" size="small">待开始</el-tag>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="记录日期">
              <el-date-picker
                v-model="searchForm.recordDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row>
          <el-col :span="24">
            <div class="search-actions">
              <el-button type="primary" @click="handleSearch" :loading="loading">
                <el-icon><component :is="icons.Search" /></el-icon>
                查询
              </el-button>
              <el-button @click="resetSearch">
                <el-icon><component :is="icons.Refresh" /></el-icon>
                重置
              </el-button>
              <el-button type="success" @click="exportRecords">
                <el-icon><component :is="icons.Download" /></el-icon>
                导出记录
              </el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 护理记录列表 -->
    <el-card class="records-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><List /></el-icon>
            <span class="table-title">护理记录列表</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="recordsList"
        class="records-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="序号" width="70" align="center">
          <template #default="scope">
            <div class="index-cell">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="老人信息" min-width="180">
          <template #default="scope">
            <div class="elderly-info">
              <el-avatar :size="40" class="elderly-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="elderly-details">
                <div class="elderly-name">{{ scope.row.elderlyName }}</div>
                <div class="room-info">
                  <el-icon class="room-icon"><House /></el-icon>
                  <span>{{ scope.row.roomNumber }}号房</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="护理类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getCareTypeTag(scope.row.careType)">
              {{ getCareTypeText(scope.row.careType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="护理内容" min-width="200">
          <template #default="scope">
            <div class="care-content">
              <div class="content-title">{{ scope.row.careTitle }}</div>
              <div class="content-desc">{{ scope.row.careDescription }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="护理时间" width="160" align="center">
          <template #default="scope">
            <div class="care-time">
              <div class="time-start">
                <el-icon class="time-icon"><Clock /></el-icon>
                <span>{{ scope.row.startTime }}</span>
              </div>
              <div class="time-duration">
                <span class="duration">{{ scope.row.duration }}分钟</span>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="护理状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="护工" width="100" align="center">
          <template #default="scope">
            <div class="caregiver-info">
              <span>{{ scope.row.caregiverName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="记录时间" width="160" align="center">
          <template #default="scope">
            <div class="record-time">
              <el-icon class="time-icon"><Calendar /></el-icon>
              <span>{{ formatDateTime(scope.row.recordTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewRecord(scope.row)"
                :icon="icons.View"
              >
                查看
              </el-button>
              <el-button 
                v-if="scope.row.status !== 'completed'"
                type="warning" 
                size="small" 
                @click="editRecord(scope.row)"
                :icon="icons.EditPen"
              >
                编辑
              </el-button>
              <el-button 
                v-if="scope.row.status === 'pending'"
                type="success" 
                size="small" 
                @click="startCare(scope.row)"
                :icon="icons.VideoPlay"
              >
                开始
              </el-button>
              <el-button 
                v-if="scope.row.status === 'ongoing'"
                type="info" 
                size="small" 
                @click="completeCare(scope.row)"
                :icon="icons.Check"
              >
                完成
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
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
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Document,
  Plus,
  SuccessFilled,
  Clock,
  WarningFilled,
  User,
  Search,
  Refresh,
  Download,
  List,
  House,
  Calendar,
  View,
  EditPen,
  VideoPlay,
  Check
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Document: markRaw(Document),
  Plus: markRaw(Plus),
  SuccessFilled: markRaw(SuccessFilled),
  Clock: markRaw(Clock),
  WarningFilled: markRaw(WarningFilled),
  User: markRaw(User),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Download: markRaw(Download),
  List: markRaw(List),
  House: markRaw(House),
  Calendar: markRaw(Calendar),
  View: markRaw(View),
  EditPen: markRaw(EditPen),
  VideoPlay: markRaw(VideoPlay),
  Check: markRaw(Check)
}

// 页面状态
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 今日统计数据
const todayStats = ref({
  totalRecords: 24,
  completedCare: 18,
  pendingCare: 4,
  abnormalCases: 2
})

// 搜索表单
const searchForm = reactive({
  elderlyName: '',
  careType: '',
  status: '',
  recordDate: ''
})

// 模拟护理记录数据
const mockRecordsData = [
  {
    id: 1,
    elderlyName: '张奶奶',
    roomNumber: '101',
    careType: 'daily',
    careTitle: '晨间护理',
    careDescription: '协助洗漱、穿衣、测量体温血压',
    startTime: '08:00',
    duration: 30,
    status: 'completed',
    caregiverName: '李护工',
    recordTime: '2024-01-15 08:30:00'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    roomNumber: '102',
    careType: 'medical',
    careTitle: '用药护理',
    careDescription: '监督服药，观察用药反应',
    startTime: '09:00',
    duration: 15,
    status: 'ongoing',
    caregiverName: '张护工',
    recordTime: '2024-01-15 09:00:00'
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    roomNumber: '103',
    careType: 'rehabilitation',
    careTitle: '康复训练',
    careDescription: '协助进行肢体功能训练',
    startTime: '10:00',
    duration: 45,
    status: 'pending',
    caregiverName: '王护工',
    recordTime: '2024-01-15 09:45:00'
  }
]

const recordsList = ref([])

// 获取护理记录列表
const getRecordsList = async () => {
  loading.value = true

  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    // 模拟数据筛选
    let filteredData = [...mockRecordsData]

    // 按老人姓名筛选
    if (searchForm.elderlyName) {
      filteredData = filteredData.filter(item =>
        item.elderlyName.includes(searchForm.elderlyName)
      )
    }

    // 按护理类型筛选
    if (searchForm.careType) {
      filteredData = filteredData.filter(item =>
        item.careType === searchForm.careType
      )
    }

    // 按状态筛选
    if (searchForm.status) {
      filteredData = filteredData.filter(item =>
        item.status === searchForm.status
      )
    }

    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    recordsList.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length

  } catch (error) {
    console.error('获取护理记录失败:', error)
    recordsList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取护理类型标签
const getCareTypeTag = (type) => {
  const tagMap = {
    'daily': 'success',
    'medical': 'warning',
    'rehabilitation': 'info',
    'special': 'danger'
  }
  return tagMap[type] || 'primary'
}

// 获取护理类型文本
const getCareTypeText = (type) => {
  const textMap = {
    'daily': '日常护理',
    'medical': '医疗护理',
    'rehabilitation': '康复护理',
    'special': '特殊护理'
  }
  return textMap[type] || '未知'
}

// 获取状态标签
const getStatusTag = (status) => {
  const tagMap = {
    'completed': 'success',
    'ongoing': 'warning',
    'pending': 'info'
  }
  return tagMap[status] || 'primary'
}

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    'completed': '已完成',
    'ongoing': '进行中',
    'pending': '待开始'
  }
  return textMap[status] || '未知'
}

// 格式化日期时间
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

// 显示添加记录对话框
const showAddRecord = () => {
  ElMessage.info('新增护理记录功能演示')
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getRecordsList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  currentPage.value = 1
  getRecordsList()
}

// 导出记录
const exportRecords = () => {
  ElMessage.success('护理记录导出功能演示：已生成Excel文件')
}

// 查看记录详情
const viewRecord = (row) => {
  ElMessage.info(`查看 ${row.elderlyName} 的${row.careTitle}记录详情功能演示`)
}

// 编辑记录
const editRecord = (row) => {
  ElMessage.info(`编辑 ${row.elderlyName} 的${row.careTitle}记录功能演示`)
}

// 开始护理
const startCare = (row) => {
  ElMessage.success(`开始为 ${row.elderlyName} 进行${row.careTitle}`)
  row.status = 'ongoing'
  todayStats.value.pendingCare--
  todayStats.value.completedCare++
}

// 完成护理
const completeCare = (row) => {
  ElMessage.success(`${row.elderlyName} 的${row.careTitle}已完成`)
  row.status = 'completed'
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getRecordsList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getRecordsList()
}

onMounted(() => {
  getRecordsList()
})
</script>

<style lang="scss" scoped>
.care-records-container {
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
          color: #409eff;
        }
      }

      .page-description {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }
  }
}

// 今日概览样式
.today-overview {
  margin-bottom: 20px;

  .overview-card {
    display: flex;
    align-items: center;
    padding: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .card-icon {
      margin-right: 16px;
      font-size: 32px;
    }

    .card-content {
      .card-number {
        font-size: 24px;
        font-weight: 600;
        line-height: 1;
        margin-bottom: 4px;
      }

      .card-label {
        font-size: 14px;
        color: #909399;
      }
    }

    &.total {
      .card-icon { color: #409eff; }
      .card-number { color: #409eff; }
    }

    &.completed {
      .card-icon { color: #67c23a; }
      .card-number { color: #67c23a; }
    }

    &.pending {
      .card-icon { color: #e6a23c; }
      .card-number { color: #e6a23c; }
    }

    &.abnormal {
      .card-icon { color: #f56c6c; }
      .card-number { color: #f56c6c; }
    }
  }
}
</style>
