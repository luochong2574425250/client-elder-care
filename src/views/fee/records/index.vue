<template>
  <div class="fee-records-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Wallet /></el-icon>
            收费记录
          </h2>
          <p class="page-description">查看所有收费记录，支持按时间、老人、金额等条件筛选</p>
        </div>
        <div class="header-right">
          <el-button type="success" @click="exportRecords" :icon="icons.Download">
            导出记录
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card today">
            <div class="stat-icon">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">¥{{ recordStats.todayAmount }}</div>
              <div class="stat-label">今日收费</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card month">
            <div class="stat-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">¥{{ recordStats.monthAmount }}</div>
              <div class="stat-label">本月收费</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card count">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ recordStats.totalCount }}</div>
              <div class="stat-label">总记录数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card average">
            <div class="stat-icon">
              <el-icon><PieChart /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">¥{{ recordStats.averageAmount }}</div>
              <div class="stat-label">平均金额</div>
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
            <el-form-item label="收费方式">
              <el-select 
                v-model="searchForm.paymentMethod" 
                placeholder="请选择方式" 
                clearable
                style="width: 100%"
              >
                <el-option label="现金" value="cash" />
                <el-option label="银行卡" value="card" />
                <el-option label="微信" value="wechat" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="转账" value="transfer" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="金额范围">
              <el-input
                v-model="searchForm.amountRange"
                placeholder="如：1000-5000"
                clearable
                :prefix-icon="icons.Money"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="收费时间">
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                @change="handleDateChange"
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
                导出
              </el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 收费记录列表 -->
    <el-card class="records-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><List /></el-icon>
            <span class="table-title">收费记录列表</span>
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
        
        <el-table-column label="收费单号" width="160" align="center">
          <template #default="scope">
            <div class="record-number">
              <el-tag type="primary" effect="plain">{{ scope.row.recordNumber }}</el-tag>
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
        
        <el-table-column label="收费项目" min-width="200">
          <template #default="scope">
            <div class="fee-items">
              <div class="fee-item" v-for="item in scope.row.feeItems" :key="item.type">
                <span class="item-name">{{ item.name }}:</span>
                <span class="item-amount">¥{{ item.amount }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="收费金额" width="120" align="center">
          <template #default="scope">
            <div class="total-amount">
              <span class="amount">¥{{ scope.row.totalAmount }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="收费方式" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getPaymentMethodType(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="收费人员" width="120" align="center">
          <template #default="scope">
            <div class="staff-info">
              <el-icon class="staff-icon"><UserFilled /></el-icon>
              <span>{{ scope.row.staffName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="收费时间" width="160" align="center">
          <template #default="scope">
            <div class="payment-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.paymentTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewRecordDetail(scope.row)"
                :icon="icons.View"
              >
                查看
              </el-button>
              <el-button 
                type="success" 
                size="small" 
                @click="printReceipt(scope.row)"
                :icon="icons.Printer"
              >
                打印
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
  Wallet,
  Calendar,
  TrendCharts,
  Document,
  PieChart,
  User,
  Money,
  Search,
  Refresh,
  Download,
  List,
  House,
  UserFilled,
  Clock,
  View,
  Printer
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Wallet: markRaw(Wallet),
  Calendar: markRaw(Calendar),
  TrendCharts: markRaw(TrendCharts),
  Document: markRaw(Document),
  PieChart: markRaw(PieChart),
  User: markRaw(User),
  Money: markRaw(Money),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Download: markRaw(Download),
  List: markRaw(List),
  House: markRaw(House),
  UserFilled: markRaw(UserFilled),
  Clock: markRaw(Clock),
  View: markRaw(View),
  Printer: markRaw(Printer)
}

// 页面状态
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dateRange = ref([])

// 统计数据
const recordStats = ref({
  todayAmount: 0,
  monthAmount: 0,
  totalCount: 0,
  averageAmount: 0
})

// 搜索表单
const searchForm = reactive({
  elderlyName: '',
  paymentMethod: '',
  amountRange: '',
  startDate: '',
  endDate: ''
})

// 模拟收费记录数据
const mockRecordsData = [
  {
    id: 1,
    recordNumber: 'SF202401150001',
    elderlyName: '张奶奶',
    roomNumber: '101',
    feeItems: [
      { type: 'accommodation', name: '住宿费', amount: 3000 },
      { type: 'dining', name: '餐饮费', amount: 800 }
    ],
    totalAmount: 3800,
    paymentMethod: 'card',
    staffName: '李收费员',
    paymentTime: '2024-01-15 14:30:00'
  },
  {
    id: 2,
    recordNumber: 'SF202401150002',
    elderlyName: '王爷爷',
    roomNumber: '102',
    feeItems: [
      { type: 'accommodation', name: '住宿费', amount: 2500 },
      { type: 'dining', name: '餐饮费', amount: 600 },
      { type: 'medical', name: '医疗费', amount: 150 }
    ],
    totalAmount: 3250,
    paymentMethod: 'wechat',
    staffName: '张收费员',
    paymentTime: '2024-01-15 16:20:00'
  }
]

const recordsList = ref([])

// 获取收费记录列表（使用模拟数据）
const getRecordsList = async () => {
  loading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 500))
  
  try {
    let filteredData = [...mockRecordsData]
    
    // 筛选逻辑...
    recordsList.value = filteredData.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
    total.value = filteredData.length
    
    updateStats()
  } catch (error) {
    console.error('获取收费记录失败:', error)
  } finally {
    loading.value = false
  }
}

// 更新统计数据
const updateStats = () => {
  recordStats.value = {
    todayAmount: 7050,
    monthAmount: 125000,
    totalCount: mockRecordsData.length,
    averageAmount: 3525
  }
}

// 获取支付方式类型
const getPaymentMethodType = (method) => {
  const typeMap = {
    'cash': 'success',
    'card': 'primary',
    'wechat': 'success',
    'alipay': 'warning',
    'transfer': 'info'
  }
  return typeMap[method] || ''
}

// 获取支付方式文本
const getPaymentMethodText = (method) => {
  const textMap = {
    'cash': '现金',
    'card': '银行卡',
    'wechat': '微信',
    'alipay': '支付宝',
    'transfer': '转账'
  }
  return textMap[method] || '未知'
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

// 处理日期变化
const handleDateChange = (dates) => {
  if (dates && dates.length === 2) {
    searchForm.startDate = dates[0]
    searchForm.endDate = dates[1]
  } else {
    searchForm.startDate = ''
    searchForm.endDate = ''
  }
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
  dateRange.value = []
  currentPage.value = 1
  getRecordsList()
}

// 导出记录
const exportRecords = () => {
  ElMessage.success('收费记录导出功能演示：已生成Excel文件')
}

// 查看记录详情
const viewRecordDetail = (row) => {
  ElMessage.info(`查看收费记录 ${row.recordNumber} 详情功能演示`)
}

// 打印收据
const printReceipt = (row) => {
  ElMessage.success(`收费记录 ${row.recordNumber} 收据已发送到打印机`)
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
