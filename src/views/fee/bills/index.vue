<template>
  <div class="bills-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Document /></el-icon>
            账单管理
          </h2>
          <p class="page-description">管理老人的月度账单，查看费用明细和缴费状态</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="generateBills" :icon="icons.Plus">
            生成月度账单
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card total">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ billStats.total }}</div>
              <div class="stat-label">总账单数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card paid">
            <div class="stat-icon">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ billStats.paid }}</div>
              <div class="stat-label">已缴费</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card unpaid">
            <div class="stat-icon">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ billStats.unpaid }}</div>
              <div class="stat-label">待缴费</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card overdue">
            <div class="stat-icon">
              <el-icon><CircleCloseFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ billStats.overdue }}</div>
              <div class="stat-label">逾期未缴</div>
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
            <el-form-item label="房间号">
              <el-input
                v-model="searchForm.roomNumber"
                placeholder="请输入房间号"
                clearable
                :prefix-icon="icons.House"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="缴费状态">
              <el-select 
                v-model="searchForm.paymentStatus" 
                placeholder="请选择状态" 
                clearable
                style="width: 100%"
              >
                <el-option label="已缴费" value="paid">
                  <el-tag type="success" size="small">已缴费</el-tag>
                </el-option>
                <el-option label="待缴费" value="unpaid">
                  <el-tag type="warning" size="small">待缴费</el-tag>
                </el-option>
                <el-option label="逾期未缴" value="overdue">
                  <el-tag type="danger" size="small">逾期未缴</el-tag>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="账单月份">
              <el-date-picker
                v-model="searchForm.billMonth"
                type="month"
                placeholder="选择月份"
                value-format="YYYY-MM"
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
              <el-button type="success" @click="exportBills">
                <el-icon><component :is="icons.Download" /></el-icon>
                导出账单
              </el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 账单列表 -->
    <el-card class="bills-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><List /></el-icon>
            <span class="table-title">账单列表</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="billsList"
        class="bills-table"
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
        
        <el-table-column label="账单月份" width="120" align="center">
          <template #default="scope">
            <div class="bill-month">
              <el-icon class="month-icon"><Calendar /></el-icon>
              <span>{{ scope.row.billMonth }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="费用明细" min-width="200">
          <template #default="scope">
            <div class="fee-details">
              <div class="fee-item">
                <span class="fee-label">住宿费:</span>
                <span class="fee-value">¥{{ scope.row.accommodationFee }}</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">餐饮费:</span>
                <span class="fee-value">¥{{ scope.row.diningFee }}</span>
              </div>
              <div class="fee-item" v-if="scope.row.medicalFee > 0">
                <span class="fee-label">医疗费:</span>
                <span class="fee-value">¥{{ scope.row.medicalFee }}</span>
              </div>
              <div class="fee-item" v-if="scope.row.serviceFee > 0">
                <span class="fee-label">服务费:</span>
                <span class="fee-value">¥{{ scope.row.serviceFee }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="总金额" width="120" align="center">
          <template #default="scope">
            <div class="total-amount">
              <span class="amount">¥{{ scope.row.totalAmount }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="缴费状态" width="120" align="center">
          <template #default="scope">
            <el-tag 
              :type="getPaymentStatusType(scope.row.paymentStatus)"
              effect="dark"
            >
              {{ getPaymentStatusText(scope.row.paymentStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="生成时间" width="160" align="center">
          <template #default="scope">
            <div class="create-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.createTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewBillDetail(scope.row)"
                :icon="icons.View"
              >
                查看
              </el-button>
              <el-button 
                type="success" 
                size="small" 
                @click="printBill(scope.row)"
                :icon="icons.Printer"
              >
                打印
              </el-button>
              <el-button 
                v-if="scope.row.paymentStatus === 'unpaid'"
                type="warning" 
                size="small" 
                @click="markAsPaid(scope.row)"
                :icon="icons.Money"
              >
                收费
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
  WarningFilled,
  CircleCloseFilled,
  User,
  House,
  Search,
  Refresh,
  Download,
  List,
  Calendar,
  Clock,
  View,
  Printer,
  Money
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Document: markRaw(Document),
  Plus: markRaw(Plus),
  SuccessFilled: markRaw(SuccessFilled),
  WarningFilled: markRaw(WarningFilled),
  CircleCloseFilled: markRaw(CircleCloseFilled),
  User: markRaw(User),
  House: markRaw(House),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Download: markRaw(Download),
  List: markRaw(List),
  Calendar: markRaw(Calendar),
  Clock: markRaw(Clock),
  View: markRaw(View),
  Printer: markRaw(Printer),
  Money: markRaw(Money)
}

// 页面状态
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 统计数据
const billStats = ref({
  total: 0,
  paid: 0,
  unpaid: 0,
  overdue: 0
})

// 搜索表单
const searchForm = reactive({
  elderlyName: '',
  roomNumber: '',
  paymentStatus: '',
  billMonth: ''
})

// 模拟账单数据
const mockBillsData = [
  {
    id: 1,
    elderlyName: '张奶奶',
    roomNumber: '101',
    billMonth: '2024-01',
    accommodationFee: 3000,
    diningFee: 800,
    medicalFee: 200,
    serviceFee: 50,
    totalAmount: 4050,
    paymentStatus: 'paid',
    createTime: '2024-01-01 10:00:00',
    paymentTime: '2024-01-05 14:30:00'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    roomNumber: '102',
    billMonth: '2024-01',
    accommodationFee: 2500,
    diningFee: 600,
    medicalFee: 150,
    serviceFee: 30,
    totalAmount: 3280,
    paymentStatus: 'unpaid',
    createTime: '2024-01-01 10:00:00'
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    roomNumber: '103',
    billMonth: '2024-01',
    accommodationFee: 2500,
    diningFee: 1200,
    medicalFee: 300,
    serviceFee: 80,
    totalAmount: 4080,
    paymentStatus: 'overdue',
    createTime: '2024-01-01 10:00:00'
  }
]

const billsList = ref([])

// 获取账单列表
const getBillsList = async () => {
  loading.value = true

  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    // 模拟数据筛选
    let filteredData = [...mockBillsData]

    // 按老人姓名筛选
    if (searchForm.elderlyName) {
      filteredData = filteredData.filter(item =>
        item.elderlyName.includes(searchForm.elderlyName)
      )
    }

    // 按房间号筛选
    if (searchForm.roomNumber) {
      filteredData = filteredData.filter(item =>
        item.roomNumber.includes(searchForm.roomNumber)
      )
    }

    // 按缴费状态筛选
    if (searchForm.paymentStatus) {
      filteredData = filteredData.filter(item =>
        item.paymentStatus === searchForm.paymentStatus
      )
    }

    // 按账单月份筛选
    if (searchForm.billMonth) {
      filteredData = filteredData.filter(item =>
        item.billMonth === searchForm.billMonth
      )
    }

    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    billsList.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length

    // 更新统计数据
    updateStats()

  } catch (error) {
    console.error('获取账单列表失败:', error)
    billsList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 更新统计数据
const updateStats = () => {
  const allData = mockBillsData
  billStats.value = {
    total: allData.length,
    paid: allData.filter(item => item.paymentStatus === 'paid').length,
    unpaid: allData.filter(item => item.paymentStatus === 'unpaid').length,
    overdue: allData.filter(item => item.paymentStatus === 'overdue').length
  }
}

// 获取缴费状态类型
const getPaymentStatusType = (status) => {
  const typeMap = {
    'paid': 'success',
    'unpaid': 'warning',
    'overdue': 'danger'
  }
  return typeMap[status] || 'info'
}

// 获取缴费状态文本
const getPaymentStatusText = (status) => {
  const textMap = {
    'paid': '已缴费',
    'unpaid': '待缴费',
    'overdue': '逾期未缴'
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

// 生成月度账单
const generateBills = () => {
  ElMessage.success('月度账单生成功能演示：已为所有在住老人生成账单')
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getBillsList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  currentPage.value = 1
  getBillsList()
}

// 导出账单
const exportBills = () => {
  ElMessage.success('账单导出功能演示：已生成Excel文件')
}

// 查看账单详情
const viewBillDetail = (row) => {
  ElMessage.info(`查看 ${row.elderlyName} ${row.billMonth} 账单详情功能演示`)
}

// 打印账单
const printBill = (row) => {
  ElMessage.success(`${row.elderlyName} ${row.billMonth} 账单已发送到打印机`)
}

// 标记为已缴费
const markAsPaid = (row) => {
  ElMessage.success(`${row.elderlyName} ${row.billMonth} 账单已标记为已缴费`)
  row.paymentStatus = 'paid'
  row.paymentTime = new Date().toISOString()
  updateStats()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getBillsList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getBillsList()
}

onMounted(() => {
  getBillsList()
})
</script>

<style lang="scss" scoped>
.bills-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

// 页面头部样式
.page-header {
  margin-bottom: 20px;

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

// 统计卡片样式
.stats-cards {
  margin-bottom: 20px;

  .stat-card {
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

    .stat-icon {
      margin-right: 16px;
      font-size: 32px;
    }

    .stat-content {
      .stat-number {
        font-size: 24px;
        font-weight: 600;
        line-height: 1;
        margin-bottom: 4px;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
      }
    }

    &.total {
      .stat-icon { color: #409eff; }
      .stat-number { color: #409eff; }
    }

    &.paid {
      .stat-icon { color: #67c23a; }
      .stat-number { color: #67c23a; }
    }

    &.unpaid {
      .stat-icon { color: #e6a23c; }
      .stat-number { color: #e6a23c; }
    }

    &.overdue {
      .stat-icon { color: #f56c6c; }
      .stat-number { color: #f56c6c; }
    }
  }
}

// 搜索卡片样式
.search-card {
  margin-bottom: 20px;
  border: none;

  .search-form {
    .search-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-start;
    }
  }
}

// 表格卡片样式
.bills-table-card {
  border: none;

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .table-icon {
        color: #409eff;
        font-size: 18px;
      }

      .table-title {
        font-weight: 600;
        color: #303133;
      }

      .total-tag {
        font-size: 12px;
      }
    }
  }
}

// 表格样式
.bills-table {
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

  .elderly-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .elderly-avatar {
      background: #f0f9ff;
      color: #409eff;
    }

    .elderly-details {
      .elderly-name {
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .room-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #909399;

        .room-icon {
          font-size: 12px;
        }
      }
    }
  }

  .bill-month {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 14px;
    color: #606266;

    .month-icon {
      color: #409eff;
      font-size: 14px;
    }
  }

  .fee-details {
    .fee-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
      font-size: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .fee-label {
        color: #909399;
        min-width: 50px;
      }

      .fee-value {
        color: #303133;
        font-weight: 600;
      }
    }
  }

  .total-amount {
    text-align: center;

    .amount {
      font-size: 18px;
      font-weight: 600;
      color: #f56c6c;
    }
  }

  .create-time {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 12px;
    color: #606266;

    .time-icon {
      color: #909399;
      font-size: 12px;
    }
  }

  .action-buttons {
    display: flex;
    gap: 8px;
    justify-content: center;
  }
}

// 分页样式
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding: 20px 0;
}

// 响应式设计
@media (max-width: 768px) {
  .bills-container {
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

  .search-form {
    .el-row {
      .el-col {
        margin-bottom: 12px;
      }
    }

    .search-actions {
      justify-content: center;
      flex-wrap: wrap;
    }
  }

  .stat-card {
    margin-bottom: 12px;
    padding: 16px;

    .stat-icon {
      font-size: 24px;
      margin-right: 12px;
    }

    .stat-content {
      .stat-number {
        font-size: 20px;
      }
    }
  }
}
</style>
