<template>
  <div class="fee-statistics-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><PieChart /></el-icon>
            费用统计
          </h2>
          <p class="page-description">查看收入统计、费用分析和趋势图表</p>
        </div>
        <div class="header-right">
          <el-date-picker
            v-model="selectedMonth"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            @change="handleMonthChange"
          />
        </div>
      </div>
    </div>

    <!-- 收入概览卡片 -->
    <div class="revenue-overview">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card total-revenue">
            <div class="card-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">¥{{ revenueStats.totalRevenue }}</div>
              <div class="card-label">总收入</div>
              <div class="card-trend">
                <el-icon class="trend-icon up"><ArrowUp /></el-icon>
                <span class="trend-text">较上月 +12.5%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card accommodation-revenue">
            <div class="card-icon">
              <el-icon><House /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">¥{{ revenueStats.accommodationRevenue }}</div>
              <div class="card-label">住宿费收入</div>
              <div class="card-trend">
                <el-icon class="trend-icon up"><ArrowUp /></el-icon>
                <span class="trend-text">较上月 +8.3%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card dining-revenue">
            <div class="card-icon">
              <el-icon><Food /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">¥{{ revenueStats.diningRevenue }}</div>
              <div class="card-label">餐饮费收入</div>
              <div class="card-trend">
                <el-icon class="trend-icon up"><ArrowUp /></el-icon>
                <span class="trend-text">较上月 +15.2%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card service-revenue">
            <div class="card-icon">
              <el-icon><Service /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">¥{{ revenueStats.serviceRevenue }}</div>
              <div class="card-label">服务费收入</div>
              <div class="card-trend">
                <el-icon class="trend-icon down"><ArrowDown /></el-icon>
                <span class="trend-text">较上月 -3.1%</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 收入趋势图 -->
        <el-col :xs="24" :sm="24" :md="16" :lg="16">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <div class="header-left">
                  <el-icon class="chart-icon"><TrendCharts /></el-icon>
                  <span class="chart-title">收入趋势</span>
                </div>
                <div class="header-right">
                  <el-radio-group v-model="trendPeriod" size="small">
                    <el-radio-button label="week">近7天</el-radio-button>
                    <el-radio-button label="month">近30天</el-radio-button>
                    <el-radio-button label="quarter">近3个月</el-radio-button>
                  </el-radio-group>
                </div>
              </div>
            </template>
            <div class="chart-container">
              <div class="chart-placeholder">
                <el-icon class="placeholder-icon"><TrendCharts /></el-icon>
                <p>收入趋势图表</p>
                <p class="placeholder-desc">显示{{ trendPeriod === 'week' ? '近7天' : trendPeriod === 'month' ? '近30天' : '近3个月' }}的收入变化趋势</p>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 费用构成饼图 -->
        <el-col :xs="24" :sm="24" :md="8" :lg="8">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <div class="header-left">
                  <el-icon class="chart-icon"><PieChart /></el-icon>
                  <span class="chart-title">费用构成</span>
                </div>
              </div>
            </template>
            <div class="chart-container">
              <div class="pie-chart-placeholder">
                <div class="pie-legend">
                  <div class="legend-item">
                    <div class="legend-color accommodation"></div>
                    <span class="legend-text">住宿费 65%</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color dining"></div>
                    <span class="legend-text">餐饮费 25%</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color medical"></div>
                    <span class="legend-text">医疗费 7%</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color service"></div>
                    <span class="legend-text">服务费 3%</span>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细统计表格 -->
    <el-card class="statistics-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><DataAnalysis /></el-icon>
            <span class="table-title">详细统计</span>
          </div>
          <div class="header-right">
            <el-button type="success" @click="exportStatistics" :icon="icons.Download">
              导出统计
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="statisticsData"
        class="statistics-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
        show-summary
        :summary-method="getSummaries"
      >
        <el-table-column label="费用类别" width="120">
          <template #default="scope">
            <div class="category-cell">
              <div :class="['category-icon', scope.row.category]">
                <el-icon><component :is="getCategoryIcon(scope.row.category)" /></el-icon>
              </div>
              <span>{{ scope.row.categoryName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="收费人数" width="100" align="center">
          <template #default="scope">
            <span class="count-text">{{ scope.row.count }}人</span>
          </template>
        </el-table-column>
        
        <el-table-column label="收入金额" width="150" align="center">
          <template #default="scope">
            <div class="amount-cell">
              <span class="amount">¥{{ scope.row.amount }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="占比" width="100" align="center">
          <template #default="scope">
            <el-progress 
              :percentage="scope.row.percentage" 
              :color="getProgressColor(scope.row.category)"
              :show-text="false"
            />
            <span class="percentage-text">{{ scope.row.percentage }}%</span>
          </template>
        </el-table-column>
        
        <el-table-column label="环比变化" width="120" align="center">
          <template #default="scope">
            <div class="change-cell">
              <el-icon :class="['change-icon', scope.row.change > 0 ? 'up' : 'down']">
                <component :is="scope.row.change > 0 ? icons.ArrowUp : icons.ArrowDown" />
              </el-icon>
              <span :class="['change-text', scope.row.change > 0 ? 'up' : 'down']">
                {{ Math.abs(scope.row.change) }}%
              </span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="平均金额" width="120" align="center">
          <template #default="scope">
            <span class="average-text">¥{{ scope.row.average }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="备注" min-width="200">
          <template #default="scope">
            <span class="remark-text">{{ scope.row.remark }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  PieChart,
  TrendCharts,
  House,
  Food,
  Service,
  ArrowUp,
  ArrowDown,
  DataAnalysis,
  Download,
  FirstAidKit
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  PieChart: markRaw(PieChart),
  TrendCharts: markRaw(TrendCharts),
  House: markRaw(House),
  Food: markRaw(Food),
  Service: markRaw(Service),
  ArrowUp: markRaw(ArrowUp),
  ArrowDown: markRaw(ArrowDown),
  DataAnalysis: markRaw(DataAnalysis),
  Download: markRaw(Download),
  FirstAidKit: markRaw(FirstAidKit)
}

// 页面状态
const selectedMonth = ref('2024-01')
const trendPeriod = ref('month')

// 收入统计数据
const revenueStats = ref({
  totalRevenue: 125000,
  accommodationRevenue: 81250,
  diningRevenue: 31250,
  serviceRevenue: 12500
})

// 详细统计数据
const statisticsData = ref([
  {
    category: 'accommodation',
    categoryName: '住宿费',
    count: 25,
    amount: 81250,
    percentage: 65,
    change: 8.3,
    average: 3250,
    remark: '主要收入来源，入住率稳定'
  },
  {
    category: 'dining',
    categoryName: '餐饮费',
    count: 25,
    amount: 31250,
    percentage: 25,
    change: 15.2,
    average: 1250,
    remark: '营养餐需求增长明显'
  },
  {
    category: 'medical',
    categoryName: '医疗费',
    count: 18,
    amount: 8750,
    percentage: 7,
    change: 5.1,
    average: 486,
    remark: '季节性疾病增多'
  },
  {
    category: 'service',
    categoryName: '增值服务',
    count: 12,
    amount: 3750,
    percentage: 3,
    change: -3.1,
    average: 313,
    remark: '服务项目需要优化'
  }
])

// 获取类别图标
const getCategoryIcon = (category) => {
  const iconMap = {
    'accommodation': icons.House,
    'dining': icons.Food,
    'medical': icons.FirstAidKit,
    'service': icons.Service
  }
  return iconMap[category] || icons.Service
}

// 获取进度条颜色
const getProgressColor = (category) => {
  const colorMap = {
    'accommodation': '#409eff',
    'dining': '#67c23a',
    'medical': '#e6a23c',
    'service': '#909399'
  }
  return colorMap[category] || '#909399'
}

// 处理月份变化
const handleMonthChange = (month) => {
  ElMessage.info(`切换到 ${month} 月份统计数据`)
  // 这里可以重新加载数据
}

// 导出统计
const exportStatistics = () => {
  ElMessage.success('费用统计导出功能演示：已生成统计报表')
}

// 计算合计行
const getSummaries = (param) => {
  const { columns, data } = param
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (index === 1) {
      sums[index] = data.reduce((sum, row) => sum + row.count, 0) + '人'
      return
    }
    if (index === 2) {
      sums[index] = '¥' + data.reduce((sum, row) => sum + row.amount, 0)
      return
    }
    if (index === 3) {
      sums[index] = '100%'
      return
    }
    if (index === 5) {
      const total = data.reduce((sum, row) => sum + row.amount, 0)
      const count = data.reduce((sum, row) => sum + row.count, 0)
      sums[index] = '¥' + Math.round(total / count)
      return
    }
    sums[index] = ''
  })
  return sums
}

onMounted(() => {
  // 初始化数据
})
</script>
