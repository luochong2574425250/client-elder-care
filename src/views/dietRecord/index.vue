<template>
  <div class="diet-record-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Food /></el-icon>
            {{ userRole === 'admin' ? '饮食记录管理' : '我负责老人的饮食记录' }}
          </h2>
          <p class="page-description">
            {{ userRole === 'admin' ? '管理所有老人饮食记录，监控营养摄入和健康状况' : '记录我负责老人的饮食情况和用餐协助' }}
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
            @click="exportNutritionReport"
            :icon="icons.Document"
          >
            营养报告
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="stats-overview">
      <el-row :gutter="20">
        <!-- 管理员视图 -->
        <template v-if="userRole === 'admin'">
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon breakfast">
                <el-icon><Sunrise /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">今日早餐</div>
                <div class="stat-value">{{ stats.breakfast }}</div>
                <div class="stat-desc">全院记录人次</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon lunch">
                <el-icon><Sunny /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">今日午餐</div>
                <div class="stat-value">{{ stats.lunch }}</div>
                <div class="stat-desc">全院记录人次</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon dinner">
                <el-icon><Moon /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">今日晚餐</div>
                <div class="stat-value">{{ stats.dinner }}</div>
                <div class="stat-desc">全院记录人次</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon total">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">总记录数</div>
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-desc">本月累计</div>
              </div>
            </div>
          </el-col>
        </template>

        <!-- 护工视图 -->
        <template v-if="userRole === 'caregiver'">
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon my-elderly">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">我负责的老人</div>
                <div class="stat-value">{{ myDietStats.elderlyCount }}</div>
                <div class="stat-desc">总人数</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon breakfast">
                <el-icon><Sunrise /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">今日早餐</div>
                <div class="stat-value">{{ myDietStats.breakfast }}</div>
                <div class="stat-desc">我记录的人次</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon lunch">
                <el-icon><Sunny /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">今日午餐</div>
                <div class="stat-value">{{ myDietStats.lunch }}</div>
                <div class="stat-desc">我记录的人次</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="stat-card">
              <div class="stat-icon dinner">
                <el-icon><Moon /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-title">今日晚餐</div>
                <div class="stat-value">{{ myDietStats.dinner }}</div>
                <div class="stat-desc">我记录的人次</div>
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
          <span class="header-title">饮食记录查询</span>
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

          <el-form-item label="餐次">
            <el-select v-model="searchForm.mealType" placeholder="选择餐次" clearable>
              <el-option label="早餐" value="breakfast" />
              <el-option label="午餐" value="lunch" />
              <el-option label="晚餐" value="dinner" />
              <el-option label="加餐" value="snack" />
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
        :data="dietRecords"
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

        <el-table-column prop="mealType" label="餐次" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getMealTypeTag(scope.row.mealType)" size="small">
              {{ getMealTypeText(scope.row.mealType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="mealTime" label="用餐时间" width="160" align="center">
          <template #default="scope">
            <div class="time-info">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.mealTime) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="foodItems" label="食物清单" min-width="200">
          <template #default="scope">
            <div class="food-items">
              {{ scope.row.foodItems }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="appetite" label="食欲" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getAppetiteTag(scope.row.appetite)" size="small">
              {{ getAppetiteText(scope.row.appetite) }}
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
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Food,
  Plus,
  Sunrise,
  Sunny,
  Moon,
  Document,
  Search,
  Refresh,
  User,
  Clock,
  UserFilled,
  View,
  Edit
} from '@element-plus/icons-vue'

// 获取用户角色
const userRole = ref(localStorage.getItem('userRole') || 'admin')
const userId = ref(localStorage.getItem('userId') || '1')

// 将图标组件标记为非响应式
const icons = {
  Food: markRaw(Food),
  Plus: markRaw(Plus),
  Sunrise: markRaw(Sunrise),
  Sunny: markRaw(Sunny),
  Moon: markRaw(Moon),
  Document: markRaw(Document),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  User: markRaw(User),
  Clock: markRaw(Clock),
  UserFilled: markRaw(UserFilled),
  View: markRaw(View),
  Edit: markRaw(Edit)
}

const searchForm = reactive({
  elderlyName: '',
  mealType: '',
  date: ''
})

const dietRecords = ref([])
const loading = ref(false)
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 管理员统计数据
const stats = ref({
  breakfast: 25,
  lunch: 23,
  dinner: 24,
  total: 156
})

// 护工个人统计数据
const myDietStats = ref({
  elderlyCount: 8,
  breakfast: 8,
  lunch: 7,
  dinner: 6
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
const mockData = [
  {
    id: 1,
    elderlyName: '张奶奶',
    mealType: 'breakfast',
    mealTime: '2024-01-15 08:00:00',
    foodItems: '小米粥、煮鸡蛋、咸菜、牛奶',
    appetite: 'good',
    remarks: '食欲良好，进食正常',
    operatorName: '李护工'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    mealType: 'lunch',
    mealTime: '2024-01-15 12:00:00',
    foodItems: '米饭、红烧肉、青菜汤、水果',
    appetite: 'normal',
    remarks: '需要协助进食',
    operatorName: '张护工'
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    mealType: 'dinner',
    mealTime: '2024-01-15 18:00:00',
    foodItems: '面条、西红柿鸡蛋、凉菜',
    appetite: 'poor',
    remarks: '食欲不佳，需要关注',
    operatorName: '王护工'
  }
]

// 获取餐次标签类型
const getMealTypeTag = (type) => {
  const tagMap = {
    'breakfast': 'danger',
    'lunch': 'warning',
    'dinner': 'primary',
    'snack': 'info'
  }
  return tagMap[type] || 'info'
}

// 获取餐次文本
const getMealTypeText = (type) => {
  const textMap = {
    'breakfast': '早餐',
    'lunch': '午餐',
    'dinner': '晚餐',
    'snack': '加餐'
  }
  return textMap[type] || '未知'
}

// 获取食欲标签类型
const getAppetiteTag = (appetite) => {
  const tagMap = {
    'good': 'success',
    'normal': 'warning',
    'poor': 'danger'
  }
  return tagMap[appetite] || 'info'
}

// 获取食欲文本
const getAppetiteText = (appetite) => {
  const textMap = {
    'good': '良好',
    'normal': '一般',
    'poor': '较差'
  }
  return textMap[appetite] || '未知'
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

const fetchData = async () => {
  loading.value = true

  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    let filteredData = [...mockData]

    // 护工只能看到自己负责的老人记录
    if (userRole.value === 'caregiver') {
      const myElderlyNames = myElderlyList.value.map(elderly => elderly.name)
      filteredData = filteredData.filter(record =>
        myElderlyNames.includes(record.elderlyName)
      )
    }

    // 按条件筛选
    if (searchForm.elderlyName) {
      filteredData = filteredData.filter(item =>
        item.elderlyName.includes(searchForm.elderlyName)
      )
    }

    if (searchForm.mealType) {
      filteredData = filteredData.filter(item =>
        item.mealType === searchForm.mealType
      )
    }

    if (searchForm.caregiverId && userRole.value === 'admin') {
      filteredData = filteredData.filter(record =>
        record.caregiverId === searchForm.caregiverId
      )
    }

    // 分页处理
    const startIndex = (pagination.page - 1) * pagination.pageSize
    const endIndex = startIndex + pagination.pageSize

    dietRecords.value = filteredData.slice(startIndex, endIndex)
    pagination.total = filteredData.length

  } catch (error) {
    console.error('获取饮食记录失败:', error)
    dietRecords.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.elderlyName = ''
  searchForm.mealType = ''
  searchForm.date = ''
  pagination.page = 1
  fetchData()
}

// 新增记录（管理员）
const handleAdd = () => {
  ElMessage.info('新增饮食记录功能演示')
}

// 快速记录（护工）
const handleQuickRecord = () => {
  ElMessage.info('快速记录功能演示')
}

// 导出营养报告（管理员）
const exportNutritionReport = () => {
  ElMessage.info('导出营养报告功能演示')
}

// 查看详情
const viewDetail = (row) => {
  ElMessage.info(`查看 ${row.elderlyName} 的饮食记录详情`)
}

// 编辑记录
const editRecord = (row) => {
  ElMessage.info(`编辑 ${row.elderlyName} 的饮食记录`)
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
.diet-record-page {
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
  }
}

// 统计概览样式
.stats-overview {
  margin-bottom: 24px;

  .stat-card {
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

    .stat-icon {
      margin-right: 16px;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;

      &.breakfast { background: linear-gradient(135deg, #f56c6c, #ff8a80); color: white; }
      &.lunch { background: linear-gradient(135deg, #e6a23c, #ffb74d); color: white; }
      &.dinner { background: linear-gradient(135deg, #409eff, #64b5f6); color: white; }
      &.total { background: linear-gradient(135deg, #67c23a, #81c784); color: white; }
    }

    .stat-content {
      .stat-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .stat-desc {
        font-size: 12px;
        color: #c0c4cc;
      }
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

    .food-items {
      color: #606266;
      line-height: 1.5;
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
  .diet-record-page {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;

      .header-right {
        width: 100%;

        .el-button {
          width: 100%;
        }
      }
    }
  }

  .stat-card {
    margin-bottom: 16px;

    .stat-icon {
      width: 40px;
      height: 40px;
      font-size: 20px;
    }
  }
}
</style>