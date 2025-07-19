<template>
  <div class="data-analysis-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><DataAnalysis /></el-icon>
            数据分析中心
          </h2>
          <p class="page-description">全院数据统计分析，护理质量监控和决策支持</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="exportReport" :icon="icons.Download">
            导出报告
          </el-button>
          <el-button type="success" @click="refreshData" :icon="icons.Refresh">
            刷新数据
          </el-button>
        </div>
      </div>
    </div>

    <!-- 核心指标仪表盘 -->
    <div class="dashboard-metrics">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="metric-card total-elderly">
            <div class="metric-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">在住老人</div>
              <div class="metric-value">{{ dashboardData.totalElderly }}</div>
              <div class="metric-trend positive">
                <el-icon><TrendCharts /></el-icon>
                <span>+{{ dashboardData.elderlyGrowth }}%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="metric-card health-score">
            <div class="metric-icon">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">健康评分</div>
              <div class="metric-value">{{ dashboardData.healthScore }}</div>
              <div class="metric-trend positive">
                <el-icon><TrendCharts /></el-icon>
                <span>+{{ dashboardData.healthTrend }}%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="metric-card care-quality">
            <div class="metric-icon">
              <el-icon><Medal /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">护理质量</div>
              <div class="metric-value">{{ dashboardData.careQuality }}%</div>
              <div class="metric-trend positive">
                <el-icon><TrendCharts /></el-icon>
                <span>+{{ dashboardData.qualityTrend }}%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="metric-card satisfaction">
            <div class="metric-icon">
              <el-icon><Star /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-title">满意度</div>
              <div class="metric-value">{{ dashboardData.satisfaction }}%</div>
              <div class="metric-trend positive">
                <el-icon><TrendCharts /></el-icon>
                <span>+{{ dashboardData.satisfactionTrend }}%</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 数据分析区域 -->
    <el-row :gutter="20" class="analysis-section">
      <!-- 健康趋势分析 -->
      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card class="analysis-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <span class="header-title">健康趋势分析</span>
              <el-select v-model="healthTrendPeriod" size="small" class="period-selector">
                <el-option label="近7天" value="7days" />
                <el-option label="近30天" value="30days" />
                <el-option label="近3个月" value="3months" />
              </el-select>
            </div>
          </template>
          <div class="trend-analysis">
            <div class="trend-summary">
              <div class="summary-item">
                <span class="summary-label">健康改善</span>
                <span class="summary-value positive">{{ healthTrend.improved }}人</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">状况稳定</span>
                <span class="summary-value stable">{{ healthTrend.stable }}人</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">需要关注</span>
                <span class="summary-value warning">{{ healthTrend.attention }}人</span>
              </div>
            </div>
            <div class="trend-chart">
              <div class="chart-placeholder">
                <el-icon class="chart-icon"><DataLine /></el-icon>
                <span>健康趋势图表</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 护工工作质量分析 -->
      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card class="analysis-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><UserFilled /></el-icon>
              <span class="header-title">护工工作质量</span>
            </div>
          </template>
          <div class="caregiver-performance">
            <div class="performance-list">
              <div 
                v-for="caregiver in caregiverPerformance" 
                :key="caregiver.id"
                class="performance-item"
              >
                <div class="caregiver-info">
                  <el-avatar :size="40" class="caregiver-avatar">
                    <el-icon><User /></el-icon>
                  </el-avatar>
                  <div class="caregiver-details">
                    <div class="caregiver-name">{{ caregiver.name }}</div>
                    <div class="caregiver-stats">负责{{ caregiver.elderlyCount }}人</div>
                  </div>
                </div>
                <div class="performance-metrics">
                  <div class="metric-item">
                    <span class="metric-label">记录完整度</span>
                    <el-progress 
                      :percentage="caregiver.recordCompleteness" 
                      :color="getPerformanceColor(caregiver.recordCompleteness)"
                      size="small"
                    />
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">及时性</span>
                    <el-progress 
                      :percentage="caregiver.timeliness" 
                      :color="getPerformanceColor(caregiver.timeliness)"
                      size="small"
                    />
                  </div>
                </div>
                <div class="performance-score">
                  <el-tag 
                    :type="getScoreTagType(caregiver.overallScore)"
                    size="large"
                  >
                    {{ caregiver.overallScore }}分
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 异常情况监控 -->
    <el-row :gutter="20" class="monitoring-section">
      <el-col :xs="24" :sm="24" :md="16" :lg="16">
        <el-card class="monitoring-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><WarningFilled /></el-icon>
              <span class="header-title">异常情况监控</span>
              <el-badge :value="abnormalSituations.length" class="alert-badge" />
            </div>
          </template>
          <div class="abnormal-list">
            <div 
              v-for="situation in abnormalSituations" 
              :key="situation.id"
              class="abnormal-item"
              :class="situation.level"
            >
              <div class="abnormal-icon">
                <el-icon v-if="situation.level === 'urgent'"><WarningFilled /></el-icon>
                <el-icon v-else-if="situation.level === 'warning'"><Warning /></el-icon>
                <el-icon v-else><InfoFilled /></el-icon>
              </div>
              <div class="abnormal-content">
                <div class="abnormal-title">{{ situation.title }}</div>
                <div class="abnormal-desc">{{ situation.description }}</div>
                <div class="abnormal-meta">
                  <span class="abnormal-elderly">{{ situation.elderlyName }}</span>
                  <span class="abnormal-time">{{ formatTime(situation.time) }}</span>
                  <span class="abnormal-caregiver">{{ situation.caregiverName }}</span>
                </div>
              </div>
              <div class="abnormal-actions">
                <el-button size="small" @click="handleSituation(situation)">
                  处理
                </el-button>
              </div>
            </div>
            <div v-if="abnormalSituations.length === 0" class="no-abnormal">
              <el-icon class="no-abnormal-icon"><CircleCheckFilled /></el-icon>
              <span>暂无异常情况</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 快速统计 -->
      <el-col :xs="24" :sm="24" :md="8" :lg="8">
        <el-card class="quick-stats-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Document /></el-icon>
              <span class="header-title">快速统计</span>
            </div>
          </template>
          <div class="quick-stats">
            <div class="stat-group">
              <div class="stat-group-title">今日数据</div>
              <div class="stat-item">
                <span class="stat-label">健康检测</span>
                <span class="stat-value">{{ quickStats.todayHealthChecks }}次</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">饮食记录</span>
                <span class="stat-value">{{ quickStats.todayMealRecords }}条</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">护理记录</span>
                <span class="stat-value">{{ quickStats.todayCareRecords }}条</span>
              </div>
            </div>
            
            <div class="stat-group">
              <div class="stat-group-title">本月汇总</div>
              <div class="stat-item">
                <span class="stat-label">新入住</span>
                <span class="stat-value">{{ quickStats.monthlyAdmissions }}人</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">退住</span>
                <span class="stat-value">{{ quickStats.monthlyDischarges }}人</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">收入</span>
                <span class="stat-value">¥{{ formatCurrency(quickStats.monthlyRevenue) }}</span>
              </div>
            </div>
            
            <div class="stat-group">
              <div class="stat-group-title">系统状态</div>
              <div class="stat-item">
                <span class="stat-label">在线护工</span>
                <span class="stat-value">{{ quickStats.onlineCaregivers }}/{{ quickStats.totalCaregivers }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">数据完整度</span>
                <span class="stat-value">{{ quickStats.dataCompleteness }}%</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">系统运行</span>
                <span class="stat-value status-good">正常</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  DataAnalysis,
  Download,
  Refresh,
  User,
  FirstAidKit,
  Medal,
  Star,
  TrendCharts,
  UserFilled,
  DataLine,
  WarningFilled,
  Warning,
  InfoFilled,
  CircleCheckFilled,
  Document
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  DataAnalysis: markRaw(DataAnalysis),
  Download: markRaw(Download),
  Refresh: markRaw(Refresh),
  User: markRaw(User),
  FirstAidKit: markRaw(FirstAidKit),
  Medal: markRaw(Medal),
  Star: markRaw(Star),
  TrendCharts: markRaw(TrendCharts),
  UserFilled: markRaw(UserFilled),
  DataLine: markRaw(DataLine),
  WarningFilled: markRaw(WarningFilled),
  Warning: markRaw(Warning),
  InfoFilled: markRaw(InfoFilled),
  CircleCheckFilled: markRaw(CircleCheckFilled),
  Document: markRaw(Document)
}

// 仪表盘数据
const dashboardData = ref({
  totalElderly: 45,
  elderlyGrowth: 8.5,
  healthScore: 8.7,
  healthTrend: 5.2,
  careQuality: 94,
  qualityTrend: 3.1,
  satisfaction: 96,
  satisfactionTrend: 2.8
})

// 健康趋势分析
const healthTrendPeriod = ref('30days')
const healthTrend = ref({
  improved: 12,
  stable: 28,
  attention: 5
})

// 护工工作质量数据
const caregiverPerformance = ref([
  {
    id: 1,
    name: '李小红',
    elderlyCount: 8,
    recordCompleteness: 95,
    timeliness: 92,
    overallScore: 94
  },
  {
    id: 2,
    name: '王美丽',
    elderlyCount: 7,
    recordCompleteness: 88,
    timeliness: 90,
    overallScore: 89
  },
  {
    id: 3,
    name: '张护士',
    elderlyCount: 6,
    recordCompleteness: 92,
    timeliness: 85,
    overallScore: 88
  }
])

// 异常情况监控
const abnormalSituations = ref([
  {
    id: 1,
    level: 'urgent',
    title: '血压异常',
    description: '收缩压超过160mmHg，需要立即关注',
    elderlyName: '张奶奶',
    caregiverName: '李小红',
    time: '2024-01-15 14:30:00'
  },
  {
    id: 2,
    level: 'warning',
    title: '用餐异常',
    description: '连续两餐食量明显减少',
    elderlyName: '王爷爷',
    caregiverName: '王美丽',
    time: '2024-01-15 12:00:00'
  }
])

// 快速统计数据
const quickStats = ref({
  todayHealthChecks: 45,
  todayMealRecords: 135,
  todayCareRecords: 89,
  monthlyAdmissions: 8,
  monthlyDischarges: 3,
  monthlyRevenue: 285000,
  onlineCaregivers: 15,
  totalCaregivers: 18,
  dataCompleteness: 94
})

// 方法
const getPerformanceColor = (percentage) => {
  if (percentage >= 90) return '#67c23a'
  if (percentage >= 80) return '#e6a23c'
  return '#f56c6c'
}

const getScoreTagType = (score) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'warning'
  return 'danger'
}

const formatTime = (timeString) => {
  const date = new Date(timeString)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatCurrency = (amount) => {
  return (amount / 1000).toFixed(1) + 'k'
}

const exportReport = () => {
  ElMessage.success('正在导出数据分析报告...')
}

const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const handleSituation = (situation) => {
  ElMessage.info(`处理异常情况：${situation.title}`)
}

onMounted(() => {
  // 初始化数据
})
</script>

<style lang="scss" scoped>
.data-analysis-page {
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
      display: flex;
      gap: 12px;
    }
  }
}

// 核心指标仪表盘
.dashboard-metrics {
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
        margin-bottom: 8px;
      }

      .metric-trend {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;

        &.positive {
          color: #67c23a;
        }

        &.negative {
          color: #f56c6c;
        }
      }
    }

    &.total-elderly .metric-icon {
      background: linear-gradient(135deg, #67c23a, #81c784);
      color: white;
    }

    &.health-score .metric-icon {
      background: linear-gradient(135deg, #409eff, #64b5f6);
      color: white;
    }

    &.care-quality .metric-icon {
      background: linear-gradient(135deg, #e6a23c, #ffb74d);
      color: white;
    }

    &.satisfaction .metric-icon {
      background: linear-gradient(135deg, #f56c6c, #ff8a80);
      color: white;
    }
  }
}

// 分析区域样式
.analysis-section {
  margin-bottom: 24px;

  .analysis-card {
    border-radius: 12px;
    overflow: hidden;
    height: 400px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;

      .header-icon {
        color: #409eff;
      }

      .header-title {
        font-weight: 600;
        color: #303133;
        flex: 1;
      }

      .period-selector {
        width: 100px;
      }
    }

    .trend-analysis {
      .trend-summary {
        display: flex;
        gap: 20px;
        margin-bottom: 20px;

        .summary-item {
          text-align: center;

          .summary-label {
            display: block;
            font-size: 12px;
            color: #909399;
            margin-bottom: 4px;
          }

          .summary-value {
            font-size: 18px;
            font-weight: 600;

            &.positive {
              color: #67c23a;
            }

            &.stable {
              color: #409eff;
            }

            &.warning {
              color: #e6a23c;
            }
          }
        }
      }

      .trend-chart {
        .chart-placeholder {
          height: 200px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border-radius: 8px;
          color: #909399;

          .chart-icon {
            font-size: 48px;
            margin-bottom: 8px;
          }
        }
      }
    }

    .caregiver-performance {
      .performance-list {
        .performance-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 0;
          border-bottom: 1px solid #f0f0f0;

          &:last-child {
            border-bottom: none;
          }

          .caregiver-info {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 120px;

            .caregiver-avatar {
              background: linear-gradient(135deg, #409eff, #64b5f6);
            }

            .caregiver-details {
              .caregiver-name {
                font-size: 14px;
                font-weight: 500;
                color: #303133;
                margin-bottom: 2px;
              }

              .caregiver-stats {
                font-size: 12px;
                color: #909399;
              }
            }
          }

          .performance-metrics {
            flex: 1;

            .metric-item {
              margin-bottom: 8px;

              .metric-label {
                font-size: 12px;
                color: #606266;
                margin-bottom: 4px;
                display: block;
              }
            }
          }

          .performance-score {
            min-width: 60px;
            text-align: center;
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

      .header-icon {
        color: #f56c6c;
      }

      .header-title {
        font-weight: 600;
        color: #303133;
        flex: 1;
      }

      .alert-badge {
        margin-left: auto;
      }
    }

    .abnormal-list {
      max-height: 400px;
      overflow-y: auto;

      .abnormal-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 16px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .abnormal-icon {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        }

        .abnormal-content {
          flex: 1;

          .abnormal-title {
            font-size: 14px;
            font-weight: 500;
            color: #303133;
            margin-bottom: 4px;
          }

          .abnormal-desc {
            font-size: 12px;
            color: #606266;
            margin-bottom: 8px;
          }

          .abnormal-meta {
            display: flex;
            gap: 12px;
            font-size: 12px;
            color: #909399;
          }
        }

        .abnormal-actions {
          flex-shrink: 0;
        }

        &.urgent .abnormal-icon {
          background: #fef0f0;
          color: #f56c6c;
        }

        &.warning .abnormal-icon {
          background: #fdf6ec;
          color: #e6a23c;
        }

        &.info .abnormal-icon {
          background: #f0f9ff;
          color: #409eff;
        }
      }

      .no-abnormal {
        text-align: center;
        padding: 40px 20px;
        color: #c0c4cc;

        .no-abnormal-icon {
          font-size: 32px;
          margin-bottom: 8px;
          color: #67c23a;
        }
      }
    }
  }

  .quick-stats-card {
    border-radius: 12px;
    overflow: hidden;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;

      .header-icon {
        color: #409eff;
      }

      .header-title {
        font-weight: 600;
        color: #303133;
      }
    }

    .quick-stats {
      .stat-group {
        margin-bottom: 20px;

        &:last-child {
          margin-bottom: 0;
        }

        .stat-group-title {
          font-size: 14px;
          font-weight: 600;
          color: #606266;
          margin-bottom: 12px;
          padding-bottom: 6px;
          border-bottom: 1px solid #ebeef5;
        }

        .stat-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;

          .stat-label {
            font-size: 12px;
            color: #909399;
          }

          .stat-value {
            font-size: 14px;
            font-weight: 500;
            color: #303133;

            &.status-good {
              color: #67c23a;
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .data-analysis-page {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
    }
  }

  .metric-card {
    margin-bottom: 16px;

    .metric-icon {
      width: 48px;
      height: 48px;
      font-size: 24px;
    }
  }

  .analysis-card {
    height: auto;
    margin-bottom: 16px;
  }

  .monitoring-card,
  .quick-stats-card {
    margin-bottom: 16px;
  }
}
</style>
