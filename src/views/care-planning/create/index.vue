<template>
  <div class="care-planning-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Notebook /></el-icon>
            护理方案制定
          </h2>
          <p class="page-description">为不同护理等级的老人制定标准化护理方案和个性化调整</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showCreateDialog" :icon="icons.Plus">
            新建护理方案
          </el-button>
        </div>
      </div>
    </div>

    <!-- 护理等级概览 -->
    <div class="care-levels-overview">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="8" :md="8" :lg="8">
          <div class="level-card light-care">
            <div class="card-header">
              <div class="level-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="level-info">
                <h4>轻度护理</h4>
                <span>基础生活照料</span>
              </div>
              <div class="level-badge">
                <el-tag type="success">{{ careStats.lightCare }}人</el-tag>
              </div>
            </div>
            <div class="card-content">
              <div class="care-item">
                <span class="item-label">检查频次:</span>
                <span class="item-value">每日2次</span>
              </div>
              <div class="care-item">
                <span class="item-label">护理时长:</span>
                <span class="item-value">30分钟/次</span>
              </div>
              <div class="care-item">
                <span class="item-label">主要内容:</span>
                <span class="item-value">生活协助、健康监测</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="success" size="small" @click="editCareLevel('light')">
                编辑方案
              </el-button>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="8" :md="8" :lg="8">
          <div class="level-card medium-care">
            <div class="card-header">
              <div class="level-icon">
                <el-icon><FirstAidKit /></el-icon>
              </div>
              <div class="level-info">
                <h4>中度护理</h4>
                <span>专业护理服务</span>
              </div>
              <div class="level-badge">
                <el-tag type="warning">{{ careStats.mediumCare }}人</el-tag>
              </div>
            </div>
            <div class="card-content">
              <div class="care-item">
                <span class="item-label">检查频次:</span>
                <span class="item-value">每日4次</span>
              </div>
              <div class="care-item">
                <span class="item-label">护理时长:</span>
                <span class="item-value">45分钟/次</span>
              </div>
              <div class="care-item">
                <span class="item-label">主要内容:</span>
                <span class="item-value">医疗护理、康复训练</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="warning" size="small" @click="editCareLevel('medium')">
                编辑方案
              </el-button>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="8" :md="8" :lg="8">
          <div class="level-card intensive-care">
            <div class="card-header">
              <div class="level-icon">
                <el-icon><Monitor /></el-icon>
              </div>
              <div class="level-info">
                <h4>重度护理</h4>
                <span>24小时专业护理</span>
              </div>
              <div class="level-badge">
                <el-tag type="danger">{{ careStats.intensiveCare }}人</el-tag>
              </div>
            </div>
            <div class="card-content">
              <div class="care-item">
                <span class="item-label">检查频次:</span>
                <span class="item-value">每30分钟</span>
              </div>
              <div class="care-item">
                <span class="item-label">护理时长:</span>
                <span class="item-value">60分钟/次</span>
              </div>
              <div class="care-item">
                <span class="item-label">主要内容:</span>
                <span class="item-value">全面护理、紧急处理</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="danger" size="small" @click="editCareLevel('intensive')">
                编辑方案
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 护理方案列表 -->
    <el-card class="care-plans-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="card-icon"><List /></el-icon>
            <span class="card-title">护理方案列表</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 个方案</el-tag>
          </div>
          <div class="header-right">
            <el-button-group class="view-toggle">
              <el-button 
                :type="viewMode === 'table' ? 'primary' : ''"
                @click="viewMode = 'table'"
                size="small"
              >
                <el-icon><List /></el-icon>
                列表
              </el-button>
              <el-button 
                :type="viewMode === 'card' ? 'primary' : ''"
                @click="viewMode = 'card'"
                size="small"
              >
                <el-icon><Grid /></el-icon>
                卡片
              </el-button>
            </el-button-group>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <div v-show="viewMode === 'table'">
        <el-table
          v-loading="loading"
          :data="carePlansList"
          class="care-plans-table"
          style="width: 100%"
          :header-cell-style="{ background: '#fafafa', color: '#606266' }"
        >
          <el-table-column label="序号" width="70" align="center">
            <template #default="scope">
              <div class="index-cell">
                {{ scope.$index + 1 }}
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="方案名称" min-width="200">
            <template #default="scope">
              <div class="plan-name">
                <div class="name-text">{{ scope.row.planName }}</div>
                <div class="name-desc">{{ scope.row.description }}</div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="护理等级" width="120" align="center">
            <template #default="scope">
              <el-tag :type="getCareTypeTag(scope.row.careLevel)">
                {{ getCareTypeText(scope.row.careLevel) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="护理频次" width="120" align="center">
            <template #default="scope">
              <div class="frequency-info">
                <el-icon class="freq-icon"><Clock /></el-icon>
                <span>{{ scope.row.frequency }}</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="适用人数" width="100" align="center">
            <template #default="scope">
              <div class="count-info">
                <span class="count-number">{{ scope.row.applicableCount }}</span>
                <span class="count-unit">人</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="状态" width="100" align="center">
            <template #default="scope">
              <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="0"
                @change="togglePlanStatus(scope.row)"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="创建时间" width="160" align="center">
            <template #default="scope">
              <div class="create-time">
                <el-icon class="time-icon"><Calendar /></el-icon>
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
                  @click="viewPlanDetail(scope.row)"
                  :icon="icons.View"
                >
                  查看
                </el-button>
                <el-button 
                  type="warning" 
                  size="small" 
                  @click="editPlan(scope.row)"
                  :icon="icons.EditPen"
                >
                  编辑
                </el-button>
                <el-button 
                  type="success" 
                  size="small" 
                  @click="copyPlan(scope.row)"
                  :icon="icons.CopyDocument"
                >
                  复制
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-show="viewMode === 'card'" class="card-view" v-loading="loading">
        <el-row :gutter="20">
          <el-col 
            v-for="plan in carePlansList" 
            :key="plan.id" 
            :xs="24" 
            :sm="12" 
            :md="8" 
            :lg="6"
            class="plan-card-col"
          >
            <div class="plan-card" @click="viewPlanDetail(plan)">
              <div class="plan-card-header">
                <div class="plan-level">
                  <el-tag :type="getCareTypeTag(plan.careLevel)" size="large">
                    {{ getCareTypeText(plan.careLevel) }}
                  </el-tag>
                </div>
                <div class="plan-status">
                  <el-switch
                    v-model="plan.status"
                    :active-value="1"
                    :inactive-value="0"
                    @click.stop
                    @change="togglePlanStatus(plan)"
                    size="small"
                  />
                </div>
              </div>
              
              <div class="plan-card-content">
                <h4 class="plan-title">{{ plan.planName }}</h4>
                <p class="plan-description">{{ plan.description }}</p>
                
                <div class="plan-details">
                  <div class="detail-item">
                    <el-icon class="detail-icon"><Clock /></el-icon>
                    <span class="detail-text">{{ plan.frequency }}</span>
                  </div>
                  <div class="detail-item">
                    <el-icon class="detail-icon"><User /></el-icon>
                    <span class="detail-text">{{ plan.applicableCount }}人适用</span>
                  </div>
                  <div class="detail-item">
                    <el-icon class="detail-icon"><Calendar /></el-icon>
                    <span class="detail-text">{{ formatDate(plan.createTime) }}</span>
                  </div>
                </div>
              </div>
              
              <div class="plan-card-footer">
                <div class="footer-actions">
                  <el-button 
                    type="primary" 
                    size="small" 
                    @click.stop="editPlan(plan)"
                    circle
                    :icon="icons.EditPen"
                  />
                  <el-button 
                    type="success" 
                    size="small" 
                    @click.stop="copyPlan(plan)"
                    circle
                    :icon="icons.CopyDocument"
                  />
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
        
        <!-- 空状态 -->
        <el-empty 
          v-if="!loading && carePlansList.length === 0" 
          description="暂无护理方案"
          :image-size="120"
        >
          <el-button type="primary" @click="showCreateDialog">创建方案</el-button>
        </el-empty>
      </div>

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
  Notebook,
  Plus,
  User,
  FirstAidKit,
  Monitor,
  List,
  Grid,
  Clock,
  Calendar,
  View,
  EditPen,
  CopyDocument
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Notebook: markRaw(Notebook),
  Plus: markRaw(Plus),
  User: markRaw(User),
  FirstAidKit: markRaw(FirstAidKit),
  Monitor: markRaw(Monitor),
  List: markRaw(List),
  Grid: markRaw(Grid),
  Clock: markRaw(Clock),
  Calendar: markRaw(Calendar),
  View: markRaw(View),
  EditPen: markRaw(EditPen),
  CopyDocument: markRaw(CopyDocument)
}

// 页面状态
const loading = ref(false)
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 护理统计数据
const careStats = ref({
  lightCare: 12,
  mediumCare: 8,
  intensiveCare: 5
})

// 模拟护理方案数据
const mockCarePlansData = [
  {
    id: 1,
    planName: '轻度护理标准方案',
    description: '适用于生活基本自理的老人，提供基础生活照料和健康监测',
    careLevel: 'light',
    frequency: '每日2次',
    applicableCount: 12,
    status: 1,
    createTime: '2024-01-10 09:00:00',
    tasks: [
      { name: '生命体征检测', time: '08:00', duration: 15 },
      { name: '用药提醒', time: '09:00', duration: 5 },
      { name: '生活协助', time: '18:00', duration: 30 },
      { name: '晚间巡视', time: '21:00', duration: 10 }
    ]
  },
  {
    id: 2,
    planName: '中度护理标准方案',
    description: '适用于部分生活需要协助的老人，提供专业护理服务',
    careLevel: 'medium',
    frequency: '每日4次',
    applicableCount: 8,
    status: 1,
    createTime: '2024-01-10 09:30:00',
    tasks: [
      { name: '晨间护理', time: '07:00', duration: 30 },
      { name: '医疗护理', time: '10:00', duration: 45 },
      { name: '康复训练', time: '15:00', duration: 60 },
      { name: '晚间护理', time: '20:00', duration: 30 }
    ]
  },
  {
    id: 3,
    planName: '重度护理标准方案',
    description: '适用于完全需要护理的老人，提供24小时专业护理',
    careLevel: 'intensive',
    frequency: '每30分钟',
    applicableCount: 5,
    status: 1,
    createTime: '2024-01-10 10:00:00',
    tasks: [
      { name: '生命体征监测', time: '每30分钟', duration: 10 },
      { name: '翻身护理', time: '每2小时', duration: 15 },
      { name: '管道护理', time: '每4小时', duration: 20 },
      { name: '专业医疗护理', time: '每日6次', duration: 45 }
    ]
  }
]

const carePlansList = ref([])

// 获取护理方案列表
const getCarePlansList = async () => {
  loading.value = true

  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    carePlansList.value = mockCarePlansData.slice(startIndex, endIndex)
    total.value = mockCarePlansData.length

  } catch (error) {
    console.error('获取护理方案失败:', error)
    carePlansList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取护理等级标签类型
const getCareTypeTag = (level) => {
  const tagMap = {
    'light': 'success',
    'medium': 'warning',
    'intensive': 'danger'
  }
  return tagMap[level] || 'info'
}

// 获取护理等级文本
const getCareTypeText = (level) => {
  const textMap = {
    'light': '轻度护理',
    'medium': '中度护理',
    'intensive': '重度护理'
  }
  return textMap[level] || '未知'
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

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 显示创建对话框
const showCreateDialog = () => {
  ElMessage.info('创建护理方案功能演示')
}

// 编辑护理等级
const editCareLevel = (level) => {
  const levelText = getCareTypeText(level)
  ElMessage.info(`编辑${levelText}标准方案功能演示`)
}

// 切换方案状态
const togglePlanStatus = (plan) => {
  ElMessage.success(`${plan.planName} 状态已${plan.status ? '启用' : '禁用'}`)
}

// 查看方案详情
const viewPlanDetail = (plan) => {
  ElMessage.info(`查看 ${plan.planName} 详情功能演示`)
}

// 编辑方案
const editPlan = (plan) => {
  ElMessage.info(`编辑 ${plan.planName} 功能演示`)
}

// 复制方案
const copyPlan = (plan) => {
  ElMessage.success(`${plan.planName} 已复制，可以基于此方案创建新方案`)
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getCarePlansList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getCarePlansList()
}

onMounted(() => {
  getCarePlansList()
})
</script>

<style lang="scss" scoped>
.care-planning-container {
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

// 护理等级概览样式
.care-levels-overview {
  margin-bottom: 24px;

  .level-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    height: 100%;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;

      .level-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        color: white;
        margin-right: 12px;
      }

      .level-info {
        flex: 1;

        h4 {
          margin: 0 0 4px 0;
          font-size: 16px;
          font-weight: 600;
          color: #303133;
        }

        span {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .card-content {
      margin-bottom: 16px;

      .care-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        font-size: 13px;

        .item-label {
          color: #909399;
        }

        .item-value {
          color: #303133;
          font-weight: 600;
        }
      }
    }

    .card-actions {
      text-align: center;
    }

    // 不同护理等级的主题色
    &.light-care {
      .level-icon {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      }
    }

    &.medium-care {
      .level-icon {
        background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
      }
    }

    &.intensive-care {
      .level-icon {
        background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
      }
    }
  }
}

// 护理方案卡片样式
.care-plans-card {
  border: none;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .card-icon {
        color: #409eff;
        font-size: 18px;
      }

      .card-title {
        font-weight: 600;
        color: #303133;
      }

      .total-tag {
        font-size: 12px;
      }
    }

    .view-toggle {
      .el-button {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }
  }
}

// 表格样式
.care-plans-table {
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

  .plan-name {
    .name-text {
      font-weight: 600;
      color: #303133;
      margin-bottom: 4px;
    }

    .name-desc {
      font-size: 12px;
      color: #909399;
      line-height: 1.4;
    }
  }

  .frequency-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 13px;
    color: #606266;

    .freq-icon {
      color: #409eff;
      font-size: 14px;
    }
  }

  .count-info {
    text-align: center;

    .count-number {
      font-size: 16px;
      font-weight: 600;
      color: #409eff;
    }

    .count-unit {
      font-size: 12px;
      color: #909399;
      margin-left: 2px;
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
</style>
