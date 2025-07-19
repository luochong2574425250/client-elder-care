<template>
  <div class="admin-dashboard">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><DataLine /></el-icon>
            管理员工作台
          </h2>
          <p class="page-description">全局数据总览，系统运营监控</p>
        </div>
        <div class="header-right">
          <div class="time-display">
            <el-icon class="time-icon"><Clock /></el-icon>
            <span class="current-time">{{ currentTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 核心指标概览 -->
    <div class="core-metrics">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card elderly">
            <div class="metric-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">在住老人</div>
              <div class="metric-value">{{ coreStats.totalElderly }}</div>
              <div class="metric-detail">
                <span class="detail-item">入住率: {{ Math.round((coreStats.totalElderly / coreStats.totalBeds) * 100) }}%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card caregivers">
            <div class="metric-icon">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">在职护工</div>
              <div class="metric-value">{{ coreStats.totalCaregivers }}</div>
              <div class="metric-detail">
                <span class="detail-item">在线: {{ coreStats.onlineCaregivers }}人</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card rooms">
            <div class="metric-icon">
              <el-icon><House /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">房间管理</div>
              <div class="metric-value">{{ coreStats.totalRooms }}</div>
              <div class="metric-detail">
                <span class="detail-item">空闲: {{ coreStats.availableRooms }}间</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card revenue">
            <div class="metric-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">本月收入</div>
              <div class="metric-value">{{ formatCurrency(coreStats.monthlyRevenue) }}</div>
              <div class="metric-detail">
                <span class="detail-item">较上月: +{{ coreStats.revenueGrowth }}%</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 运营数据概览 -->
    <el-row :gutter="20" class="data-section">
      <el-col :xs="24" :sm="12" :md="12" :lg="12">
        <el-card class="data-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <span class="header-title">入住趋势</span>
            </div>
          </template>
          <div class="trend-data">
            <div class="trend-item">
              <span class="trend-month">本月</span>
              <span class="trend-value">45人</span>
              <span class="trend-change positive">+5</span>
            </div>
            <div class="trend-item">
              <span class="trend-month">上月</span>
              <span class="trend-value">40人</span>
              <span class="trend-change positive">+3</span>
            </div>
            <div class="trend-item">
              <span class="trend-month">前月</span>
              <span class="trend-value">37人</span>
              <span class="trend-change positive">+2</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="12" :lg="12">
        <el-card class="data-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><PieChart /></el-icon>
              <span class="header-title">护理等级分布</span>
            </div>
          </template>
          <div class="level-distribution">
            <div class="level-item">
              <div class="level-info">
                <span class="level-name">一级护理</span>
                <span class="level-count">18人</span>
              </div>
              <div class="level-bar">
                <div class="level-progress" style="width: 60%; background: #67c23a;"></div>
              </div>
            </div>
            <div class="level-item">
              <div class="level-info">
                <span class="level-name">二级护理</span>
                <span class="level-count">15人</span>
              </div>
              <div class="level-bar">
                <div class="level-progress" style="width: 50%; background: #e6a23c;"></div>
              </div>
            </div>
            <div class="level-item">
              <div class="level-info">
                <span class="level-name">三级护理</span>
                <span class="level-count">12人</span>
              </div>
              <div class="level-bar">
                <div class="level-progress" style="width: 40%; background: #f56c6c;"></div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 实时监控 -->
    <el-row :gutter="20" class="monitoring-section">
      <el-col :xs="24" :sm="8" :md="8" :lg="8">
        <el-card class="monitoring-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Bell /></el-icon>
              <span class="header-title">系统提醒</span>
              <el-badge :value="systemAlerts.length" class="alert-badge" />
            </div>
          </template>
          <div class="alerts-list">
            <div 
              v-for="alert in systemAlerts.slice(0, 5)" 
              :key="alert.id"
              class="alert-item"
              :class="alert.level"
            >
              <div class="alert-icon">
                <el-icon v-if="alert.level === 'urgent'"><WarningFilled /></el-icon>
                <el-icon v-else-if="alert.level === 'warning'"><Warning /></el-icon>
                <el-icon v-else><InfoFilled /></el-icon>
              </div>
              <div class="alert-content">
                <div class="alert-title">{{ alert.title }}</div>
                <div class="alert-time">{{ formatTime(alert.time) }}</div>
              </div>
            </div>
            <div v-if="systemAlerts.length === 0" class="no-alerts">
              <el-icon><CircleCheckFilled /></el-icon>
              <span>暂无系统提醒</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="8" :md="8" :lg="8">
        <el-card class="monitoring-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Monitor /></el-icon>
              <span class="header-title">今日工作概况</span>
            </div>
          </template>
          <div class="work-summary">
            <div class="summary-item">
              <div class="summary-label">新入住</div>
              <div class="summary-value">{{ todayWork.newAdmissions }}人</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">退住办理</div>
              <div class="summary-value">{{ todayWork.checkouts }}人</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">护理记录</div>
              <div class="summary-value">{{ todayWork.careRecords }}条</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">费用收取</div>
              <div class="summary-value">{{ formatCurrency(todayWork.feeCollection) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="8" :md="8" :lg="8">
        <el-card class="monitoring-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Setting /></el-icon>
              <span class="header-title">快速操作</span>
            </div>
          </template>
          <div class="quick-actions">
            <el-button-group class="action-group">
              <el-button @click="goToElderlyManage" :icon="icons.User">
                老人管理
              </el-button>
              <el-button @click="goToCaregiverManage" :icon="icons.UserFilled">
                护工管理
              </el-button>
            </el-button-group>
            <el-button-group class="action-group">
              <el-button @click="goToRoomManage" :icon="icons.House">
                房间管理
              </el-button>
              <el-button @click="goToFeeManage" :icon="icons.Money">
                费用管理
              </el-button>
            </el-button-group>
            <el-button-group class="action-group">
              <el-button @click="goToReports" :icon="icons.Document">
                统计报表
              </el-button>
              <el-button @click="goToSettings" :icon="icons.Setting">
                系统设置
              </el-button>
            </el-button-group>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  DataLine,
  Clock,
  User,
  UserFilled,
  House,
  Money,
  TrendCharts,
  PieChart,
  Bell,
  WarningFilled,
  Warning,
  InfoFilled,
  CircleCheckFilled,
  Monitor,
  Setting,
  Document
} from '@element-plus/icons-vue'

const router = useRouter()

// 将图标组件标记为非响应式
const icons = {
  DataLine: markRaw(DataLine),
  Clock: markRaw(Clock),
  User: markRaw(User),
  UserFilled: markRaw(UserFilled),
  House: markRaw(House),
  Money: markRaw(Money),
  TrendCharts: markRaw(TrendCharts),
  PieChart: markRaw(PieChart),
  Bell: markRaw(Bell),
  WarningFilled: markRaw(WarningFilled),
  Warning: markRaw(Warning),
  InfoFilled: markRaw(InfoFilled),
  CircleCheckFilled: markRaw(CircleCheckFilled),
  Monitor: markRaw(Monitor),
  Setting: markRaw(Setting),
  Document: markRaw(Document)
}

// 当前时间
const currentTime = ref('')

// 核心统计数据
const coreStats = ref({
  totalElderly: 45,
  totalBeds: 60,
  totalCaregivers: 18,
  onlineCaregivers: 15,
  totalRooms: 30,
  availableRooms: 8,
  monthlyRevenue: 285000,
  revenueGrowth: 12.5
})

// 系统提醒
const systemAlerts = ref([
  {
    id: 1,
    level: 'urgent',
    title: '101房间张奶奶体温异常',
    time: '2024-01-15 14:30:00'
  },
  {
    id: 2,
    level: 'warning',
    title: '护工李小明今日未打卡',
    time: '2024-01-15 09:00:00'
  },
  {
    id: 3,
    level: 'info',
    title: '本月费用收缴率达98%',
    time: '2024-01-15 08:00:00'
  }
])

// 今日工作概况
const todayWork = ref({
  newAdmissions: 2,
  checkouts: 1,
  careRecords: 156,
  feeCollection: 28500
})

// 移除图表引用，使用简单数据展示

// 格式化货币
const formatCurrency = (amount) => {
  return `¥${(amount / 1000).toFixed(1)}k`
}

// 格式化时间
const formatTime = (timeString) => {
  const date = new Date(timeString)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 更新当前时间
const updateCurrentTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'long'
  })
}

// 移除图表初始化，使用简单数据展示

// 快速操作导航
const goToElderlyManage = () => router.push('/dashboard/elderly/manage')
const goToCaregiverManage = () => router.push('/dashboard/caregiver/info')
const goToRoomManage = () => router.push('/dashboard/room/list')
const goToFeeManage = () => router.push('/dashboard/fee/bills')
const goToReports = () => router.push('/dashboard/reports')
const goToSettings = () => router.push('/dashboard/settings')

let timeInterval = null

onMounted(() => {
  updateCurrentTime()
  timeInterval = setInterval(updateCurrentTime, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style lang="scss" scoped>
.admin-dashboard {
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

    .header-right {
      .time-display {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        .time-icon {
          color: #409eff;
        }

        .current-time {
          font-size: 14px;
          font-weight: 500;
          color: #303133;
        }
      }
    }
  }
}

// 核心指标样式
.core-metrics {
  margin-bottom: 24px;

  .metric-card {
    display: flex;
    align-items: center;
    padding: 24px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    height: 100%;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .metric-icon {
      margin-right: 20px;
      width: 56px;
      height: 56px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
    }

    .metric-content {
      flex: 1;

      .metric-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 8px;
      }

      .metric-value {
        font-size: 28px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 6px;
      }

      .metric-detail {
        font-size: 12px;
        color: #c0c4cc;

        .detail-item {
          margin-right: 12px;
        }
      }
    }

    &.elderly .metric-icon {
      background: linear-gradient(135deg, #67c23a, #81c784);
      color: white;
    }

    &.caregivers .metric-icon {
      background: linear-gradient(135deg, #409eff, #64b5f6);
      color: white;
    }

    &.rooms .metric-icon {
      background: linear-gradient(135deg, #e6a23c, #ffb74d);
      color: white;
    }

    &.revenue .metric-icon {
      background: linear-gradient(135deg, #f56c6c, #ff8a80);
      color: white;
    }
  }
}

// 数据展示区域样式
.data-section {
  margin-bottom: 24px;

  .data-card {
    border-radius: 12px;
    overflow: hidden;
    height: 300px;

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

    .trend-data {
      padding: 20px 0;

      .trend-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .trend-month {
          font-size: 14px;
          color: #606266;
        }

        .trend-value {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
        }

        .trend-change {
          font-size: 14px;

          &.positive {
            color: #67c23a;
          }

          &.negative {
            color: #f56c6c;
          }
        }
      }
    }

    .level-distribution {
      padding: 20px 0;

      .level-item {
        margin-bottom: 20px;

        &:last-child {
          margin-bottom: 0;
        }

        .level-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;

          .level-name {
            font-size: 14px;
            color: #606266;
          }

          .level-count {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
          }
        }

        .level-bar {
          height: 8px;
          background: #f0f0f0;
          border-radius: 4px;
          overflow: hidden;

          .level-progress {
            height: 100%;
            border-radius: 4px;
            transition: width 0.3s ease;
          }
        }
      }
    }
  }
}

// 监控区域样式
.monitoring-section {
  .monitoring-card {
    border-radius: 12px;
    overflow: hidden;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #303133;

      .header-icon {
        color: #409eff;
      }

      .alert-badge {
        margin-left: auto;
      }
    }
  }
}

// 提醒列表样式
.alerts-list {
  .alert-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .alert-icon {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
    }

    .alert-content {
      flex: 1;

      .alert-title {
        font-size: 14px;
        color: #303133;
        margin-bottom: 4px;
      }

      .alert-time {
        font-size: 12px;
        color: #c0c4cc;
      }
    }

    &.urgent .alert-icon {
      background: #fef0f0;
      color: #f56c6c;
    }

    &.warning .alert-icon {
      background: #fdf6ec;
      color: #e6a23c;
    }

    &.info .alert-icon {
      background: #f0f9ff;
      color: #409eff;
    }
  }

  .no-alerts {
    text-align: center;
    padding: 40px 20px;
    color: #c0c4cc;

    .el-icon {
      font-size: 32px;
      margin-bottom: 8px;
      color: #67c23a;
    }
  }
}

// 工作概况样式
.work-summary {
  .summary-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .summary-label {
      font-size: 14px;
      color: #606266;
    }

    .summary-value {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }
  }
}

// 快速操作样式
.quick-actions {
  .action-group {
    display: flex;
    width: 100%;
    margin-bottom: 12px;

    &:last-child {
      margin-bottom: 0;
    }

    .el-button {
      flex: 1;
      border-radius: 8px;

      &:first-child {
        margin-right: 8px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .admin-dashboard {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
      text-align: center;
    }
  }

  .metric-card {
    margin-bottom: 16px;

    .metric-icon {
      width: 48px;
      height: 48px;
      font-size: 24px;
    }

    .metric-value {
      font-size: 24px;
    }
  }

  .charts-section {
    .chart-card {
      margin-bottom: 16px;
      height: 300px;

      .chart-container {
        height: 230px;
      }
    }
  }

  .monitoring-card {
    margin-bottom: 16px;
  }
}
</style>
