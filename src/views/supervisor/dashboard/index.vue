<template>
  <div class="supervisor-dashboard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>护理主管工作台</h1>
      <p>护理质量监督 · 方案制定 · 营养规划</p>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-cards">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card care-plans">
            <div class="card-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ metrics.carePlans }}</div>
              <div class="card-label">护理方案</div>
              <div class="card-trend positive">
                <el-icon><ArrowUp /></el-icon>
                <span>+5</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card nutrition-plans">
            <div class="card-icon">
              <el-icon><Food /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ metrics.nutritionPlans }}</div>
              <div class="card-label">营养方案</div>
              <div class="card-trend positive">
                <el-icon><ArrowUp /></el-icon>
                <span>+3</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card quality-score">
            <div class="card-icon">
              <el-icon><Trophy /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ metrics.qualityScore }}%</div>
              <div class="card-label">护理质量</div>
              <div class="card-trend positive">
                <el-icon><ArrowUp /></el-icon>
                <span>+2.5%</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="metric-card team-performance">
            <div class="card-icon">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ metrics.teamPerformance }}%</div>
              <div class="card-label">团队绩效</div>
              <div class="card-trend positive">
                <el-icon><ArrowUp /></el-icon>
                <span>+1.8%</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 主要功能区域 -->
    <div class="main-functions">
      <el-row :gutter="20">
        <!-- 护理方案管理 -->
        <el-col :xs="24" :sm="12" :md="12" :lg="8">
          <el-card class="function-card" @click="navigateTo('/dashboard/care-planning/create')">
            <div class="function-header">
              <div class="function-icon care-planning">
                <el-icon><Document /></el-icon>
              </div>
              <div class="function-title">
                <h3>护理方案制定</h3>
                <p>个性化护理计划</p>
              </div>
            </div>
            <div class="function-stats">
              <div class="stat-item">
                <span class="stat-label">待制定</span>
                <span class="stat-value">{{ carePlanningStats.pending }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">已完成</span>
                <span class="stat-value">{{ carePlanningStats.completed }}</span>
              </div>
            </div>
            <div class="function-action">
              <el-button type="primary" size="small">
                <el-icon><Plus /></el-icon>
                制定方案
              </el-button>
            </div>
          </el-card>
        </el-col>

        <!-- 营养规划管理 -->
        <el-col :xs="24" :sm="12" :md="12" :lg="8">
          <el-card class="function-card" @click="navigateTo('/dashboard/diet-planning/nutrition')">
            <div class="function-header">
              <div class="function-icon nutrition">
                <el-icon><Food /></el-icon>
              </div>
              <div class="function-title">
                <h3>营养规划</h3>
                <p>膳食营养管理</p>
              </div>
            </div>
            <div class="function-stats">
              <div class="stat-item">
                <span class="stat-label">本周菜单</span>
                <span class="stat-value">{{ nutritionStats.weeklyMenus }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">特殊饮食</span>
                <span class="stat-value">{{ nutritionStats.specialDiets }}</span>
              </div>
            </div>
            <div class="function-action">
              <el-button type="success" size="small">
                <el-icon><Plus /></el-icon>
                制定菜单
              </el-button>
            </div>
          </el-card>
        </el-col>

        <!-- 质量监督 -->
        <el-col :xs="24" :sm="12" :md="12" :lg="8">
          <el-card class="function-card" @click="navigateTo('/dashboard/admin/data-analysis')">
            <div class="function-header">
              <div class="function-icon quality">
                <el-icon><Monitor /></el-icon>
              </div>
              <div class="function-title">
                <h3>质量监督</h3>
                <p>护理质量评估</p>
              </div>
            </div>
            <div class="function-stats">
              <div class="stat-item">
                <span class="stat-label">优秀率</span>
                <span class="stat-value">{{ qualityStats.excellentRate }}%</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">改进项</span>
                <span class="stat-value">{{ qualityStats.improvements }}</span>
              </div>
            </div>
            <div class="function-action">
              <el-button type="warning" size="small">
                <el-icon><View /></el-icon>
                查看报告
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 今日工作概览 -->
    <div class="today-overview">
      <el-card>
        <template #header>
          <div class="card-header">
            <h3>今日工作概览</h3>
            <el-button type="text" @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </template>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <div class="overview-item">
              <div class="overview-icon pending">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-title">待处理事项</div>
                <div class="overview-value">{{ todayOverview.pendingTasks }}</div>
                <div class="overview-desc">需要您审核的护理方案</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <div class="overview-item">
              <div class="overview-icon completed">
                <el-icon><CircleCheckFilled /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-title">已完成任务</div>
                <div class="overview-value">{{ todayOverview.completedTasks }}</div>
                <div class="overview-desc">今日已处理的工作</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <div class="overview-item">
              <div class="overview-icon alert">
                <el-icon><WarningFilled /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-title">需要关注</div>
                <div class="overview-value">{{ todayOverview.alertItems }}</div>
                <div class="overview-desc">护理质量异常情况</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-card>
    </div>

    <!-- 快速操作 -->
    <div class="quick-actions">
      <el-card>
        <template #header>
          <h3>快速操作</h3>
        </template>
        
        <el-row :gutter="16">
          <el-col :xs="12" :sm="8" :md="6" :lg="4">
            <div class="action-item" @click="navigateTo('/dashboard/care-planning/create')">
              <div class="action-icon">
                <el-icon><Plus /></el-icon>
              </div>
              <div class="action-text">新建护理方案</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="8" :md="6" :lg="4">
            <div class="action-item" @click="navigateTo('/dashboard/diet-planning/menu')">
              <div class="action-icon">
                <el-icon><Food /></el-icon>
              </div>
              <div class="action-text">制定菜单</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="8" :md="6" :lg="4">
            <div class="action-item" @click="navigateTo('/dashboard/care-planning/templates')">
              <div class="action-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="action-text">方案模板</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="8" :md="6" :lg="4">
            <div class="action-item" @click="navigateTo('/dashboard/admin/data-analysis')">
              <div class="action-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="action-text">质量分析</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="8" :md="6" :lg="4">
            <div class="action-item" @click="navigateTo('/dashboard/elderly/manage')">
              <div class="action-icon">
                <el-icon><UserFilled /></el-icon>
              </div>
              <div class="action-text">老人管理</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="8" :md="6" :lg="4">
            <div class="action-item" @click="navigateTo('/dashboard/caregiver/list')">
              <div class="action-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="action-text">护工管理</div>
            </div>
          </el-col>
        </el-row>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Document,
  Food,
  Trophy,
  UserFilled,
  User,
  Plus,
  View,
  Refresh,
  Clock,
  CircleCheckFilled,
  WarningFilled,
  Monitor,
  TrendCharts,
  ArrowUp
} from '@element-plus/icons-vue'

const router = useRouter()

// 将图标组件标记为非响应式
const icons = {
  Document: markRaw(Document),
  Food: markRaw(Food),
  Trophy: markRaw(Trophy),
  UserFilled: markRaw(UserFilled),
  User: markRaw(User),
  Plus: markRaw(Plus),
  View: markRaw(View),
  Refresh: markRaw(Refresh),
  Clock: markRaw(Clock),
  CircleCheckFilled: markRaw(CircleCheckFilled),
  WarningFilled: markRaw(WarningFilled),
  Monitor: markRaw(Monitor),
  TrendCharts: markRaw(TrendCharts),
  ArrowUp: markRaw(ArrowUp)
}

// 核心指标数据
const metrics = ref({
  carePlans: 45,
  nutritionPlans: 28,
  qualityScore: 94.5,
  teamPerformance: 92.3
})

// 护理方案统计
const carePlanningStats = ref({
  pending: 8,
  completed: 37
})

// 营养规划统计
const nutritionStats = ref({
  weeklyMenus: 7,
  specialDiets: 12
})

// 质量监督统计
const qualityStats = ref({
  excellentRate: 94,
  improvements: 3
})

// 今日工作概览
const todayOverview = ref({
  pendingTasks: 5,
  completedTasks: 12,
  alertItems: 2
})

// 方法
const navigateTo = (path) => {
  router.push(path)
}

const refreshData = () => {
  ElMessage.success('数据已刷新')
  // 这里可以重新加载数据
}

onMounted(() => {
  // 页面加载时的初始化操作
  console.log('护理主管工作台已加载')
})
</script>

<style lang="scss" scoped>
.supervisor-dashboard {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
  
  .page-header {
    margin-bottom: 24px;
    
    h1 {
      font-size: 28px;
      color: #303133;
      margin-bottom: 8px;
    }
    
    p {
      font-size: 16px;
      color: #606266;
    }
  }
  
  .metrics-cards {
    margin-bottom: 24px;
    
    .metric-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
      }
      
      .card-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: white;
      }
      
      &.care-plans .card-icon {
        background: linear-gradient(135deg, #667eea, #764ba2);
      }
      
      &.nutrition-plans .card-icon {
        background: linear-gradient(135deg, #f093fb, #f5576c);
      }
      
      &.quality-score .card-icon {
        background: linear-gradient(135deg, #4facfe, #00f2fe);
      }
      
      &.team-performance .card-icon {
        background: linear-gradient(135deg, #43e97b, #38f9d7);
      }
      
      .card-content {
        flex: 1;
        
        .card-number {
          font-size: 24px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }
        
        .card-label {
          font-size: 14px;
          color: #909399;
          margin-bottom: 8px;
        }
        
        .card-trend {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          
          &.positive {
            color: #67c23a;
          }
        }
      }
    }
  }
  
  .main-functions {
    margin-bottom: 24px;
    
    .function-card {
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
      }
      
      .function-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 16px;
        
        .function-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: white;
          
          &.care-planning {
            background: linear-gradient(135deg, #667eea, #764ba2);
          }
          
          &.nutrition {
            background: linear-gradient(135deg, #f093fb, #f5576c);
          }
          
          &.quality {
            background: linear-gradient(135deg, #4facfe, #00f2fe);
          }
        }
        
        .function-title {
          h3 {
            margin: 0 0 4px 0;
            font-size: 18px;
            color: #303133;
          }
          
          p {
            margin: 0;
            font-size: 14px;
            color: #909399;
          }
        }
      }
      
      .function-stats {
        display: flex;
        gap: 24px;
        margin-bottom: 16px;
        
        .stat-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
          
          .stat-label {
            font-size: 12px;
            color: #909399;
          }
          
          .stat-value {
            font-size: 18px;
            font-weight: 600;
            color: #303133;
          }
        }
      }
      
      .function-action {
        text-align: right;
      }
    }
  }
  
  .today-overview {
    margin-bottom: 24px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      h3 {
        margin: 0;
        font-size: 18px;
        color: #303133;
      }
    }
    
    .overview-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      border-radius: 8px;
      background: #f8f9fa;
      
      .overview-icon {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        color: white;
        
        &.pending {
          background: #e6a23c;
        }
        
        &.completed {
          background: #67c23a;
        }
        
        &.alert {
          background: #f56c6c;
        }
      }
      
      .overview-content {
        .overview-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 4px;
        }
        
        .overview-value {
          font-size: 20px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }
        
        .overview-desc {
          font-size: 12px;
          color: #c0c4cc;
        }
      }
    }
  }
  
  .quick-actions {
    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px;
      border-radius: 8px;
      background: #f8f9fa;
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        background: #e9ecef;
        transform: translateY(-2px);
      }
      
      .action-icon {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        background: #409eff;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
      }
      
      .action-text {
        font-size: 12px;
        color: #606266;
        text-align: center;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .supervisor-dashboard {
    padding: 12px;
    
    .metrics-cards .metric-card {
      padding: 16px;
      
      .card-icon {
        width: 40px;
        height: 40px;
        font-size: 20px;
      }
      
      .card-content .card-number {
        font-size: 20px;
      }
    }
    
    .main-functions .function-card {
      margin-bottom: 16px;
      
      .function-header {
        .function-icon {
          width: 40px;
          height: 40px;
          font-size: 20px;
        }
        
        .function-title h3 {
          font-size: 16px;
        }
      }
    }
  }
}
</style>
