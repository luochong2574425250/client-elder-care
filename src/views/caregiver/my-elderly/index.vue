<template>
  <div class="my-elderly-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><UserFilled /></el-icon>
            我负责的老人
          </h2>
          <p class="page-description">查看和管理分配给我的老人信息</p>
        </div>
        <div class="header-right">
          <el-tag type="primary" size="large">
            共负责 {{ myElderlyList.length }} 位老人
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 快速统计 -->
    <div class="quick-stats">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card total">
            <div class="stat-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">负责老人</div>
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-desc">总人数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card normal">
            <div class="stat-icon">
              <el-icon><CircleCheckFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">健康状况</div>
              <div class="stat-value">{{ stats.healthy }}</div>
              <div class="stat-desc">状况良好</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card attention">
            <div class="stat-icon">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">需要关注</div>
              <div class="stat-value">{{ stats.needAttention }}</div>
              <div class="stat-desc">重点关注</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card tasks">
            <div class="stat-icon">
              <el-icon><List /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">今日任务</div>
              <div class="stat-value">{{ stats.todayTasks }}</div>
              <div class="stat-desc">待完成</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索筛选 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Search /></el-icon>
          <span class="header-title">筛选条件</span>
        </div>
      </template>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="姓名">
          <el-input v-model="searchForm.name" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input v-model="searchForm.roomNumber" placeholder="请输入房间号" clearable />
        </el-form-item>
        <el-form-item label="健康状况">
          <el-select v-model="searchForm.healthStatus" placeholder="选择健康状况" clearable>
            <el-option label="良好" value="good" />
            <el-option label="一般" value="normal" />
            <el-option label="需关注" value="attention" />
            <el-option label="较差" value="poor" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="icons.Search">搜索</el-button>
          <el-button @click="resetSearch" :icon="icons.Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 老人列表 -->
    <div class="elderly-grid">
      <el-row :gutter="20">
        <el-col 
          v-for="elderly in filteredElderlyList" 
          :key="elderly.id"
          :xs="24" 
          :sm="12" 
          :md="8" 
          :lg="6"
        >
          <el-card class="elderly-card" shadow="hover" @click="viewElderlyDetail(elderly)">
            <div class="elderly-info">
              <div class="elderly-avatar">
                <el-avatar :size="60" :src="elderly.avatar">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="health-indicator" :class="elderly.healthStatus"></div>
              </div>
              
              <div class="elderly-details">
                <h3 class="elderly-name">{{ elderly.name }}</h3>
                <div class="elderly-meta">
                  <div class="meta-item">
                    <el-icon class="meta-icon"><House /></el-icon>
                    <span>{{ elderly.roomNumber }}号房</span>
                  </div>
                  <div class="meta-item">
                    <el-icon class="meta-icon"><Calendar /></el-icon>
                    <span>{{ elderly.age }}岁</span>
                  </div>
                  <div class="meta-item">
                    <el-icon class="meta-icon"><FirstAidKit /></el-icon>
                    <span>{{ getHealthStatusText(elderly.healthStatus) }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="elderly-actions">
              <el-button-group>
                <el-button size="small" @click.stop="quickRecord(elderly)" :icon="icons.EditPen">
                  快速记录
                </el-button>
                <el-button size="small" @click.stop="viewRecords(elderly)" :icon="icons.Document">
                  查看记录
                </el-button>
              </el-button-group>
            </div>
            
            <!-- 最近记录摘要 -->
            <div class="recent-summary">
              <div class="summary-title">最近记录</div>
              <div class="summary-items">
                <div class="summary-item" v-if="elderly.lastCareRecord">
                  <el-icon class="summary-icon"><FirstAidKit /></el-icon>
                  <span class="summary-text">{{ elderly.lastCareRecord }}</span>
                  <span class="summary-time">{{ formatTime(elderly.lastCareTime) }}</span>
                </div>
                <div class="summary-item" v-if="elderly.lastMedication">
                  <el-icon class="summary-icon"><Medicine /></el-icon>
                  <span class="summary-text">{{ elderly.lastMedication }}</span>
                  <span class="summary-time">{{ formatTime(elderly.lastMedicationTime) }}</span>
                </div>
                <div class="no-records" v-if="!elderly.lastCareRecord && !elderly.lastMedication">
                  暂无最近记录
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredElderlyList.length === 0" class="empty-state">
      <el-empty description="暂无分配的老人">
        <el-button type="primary" @click="contactAdmin">联系管理员分配</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { getElderlyByCaregiverId, caregiverList } from '@/data/elderlyData.js'
import {
  UserFilled,
  User,
  CircleCheckFilled,
  WarningFilled,
  List,
  Search,
  Refresh,
  House,
  Calendar,
  FirstAidKit,
  EditPen,
  Document,
  FirstAidKit as Medicine
} from '@element-plus/icons-vue'

const router = useRouter()

// 将图标组件标记为非响应式
const icons = {
  UserFilled: markRaw(UserFilled),
  User: markRaw(User),
  CircleCheckFilled: markRaw(CircleCheckFilled),
  WarningFilled: markRaw(WarningFilled),
  List: markRaw(List),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  House: markRaw(House),
  Calendar: markRaw(Calendar),
  FirstAidKit: markRaw(FirstAidKit),
  EditPen: markRaw(EditPen),
  Document: markRaw(Document),
  Medicine: markRaw(Medicine)
}

// 搜索表单
const searchForm = reactive({
  name: '',
  roomNumber: '',
  healthStatus: ''
})

// 统计数据
const stats = ref({
  total: 8,
  healthy: 6,
  needAttention: 2,
  todayTasks: 12
})

// 模拟当前护工负责的老人数据
const myElderlyList = ref([
  {
    id: 1,
    name: '张奶奶',
    age: 78,
    roomNumber: '101',
    healthStatus: 'good',
    avatar: '',
    lastCareRecord: '日常护理完成',
    lastCareTime: '2024-01-15 14:30:00',
    lastMedication: '降压药已服用',
    lastMedicationTime: '2024-01-15 08:00:00'
  },
  {
    id: 2,
    name: '王爷爷',
    age: 82,
    roomNumber: '102',
    healthStatus: 'attention',
    avatar: '',
    lastCareRecord: '血压测量',
    lastCareTime: '2024-01-15 16:00:00',
    lastMedication: '心脏药物',
    lastMedicationTime: '2024-01-15 12:00:00'
  },
  {
    id: 3,
    name: '刘奶奶',
    age: 75,
    roomNumber: '103',
    healthStatus: 'good',
    avatar: '',
    lastCareRecord: '康复训练',
    lastCareTime: '2024-01-15 10:00:00',
    lastMedication: null,
    lastMedicationTime: null
  },
  {
    id: 4,
    name: '陈爷爷',
    age: 80,
    roomNumber: '104',
    healthStatus: 'normal',
    avatar: '',
    lastCareRecord: '饮食协助',
    lastCareTime: '2024-01-15 12:30:00',
    lastMedication: '维生素',
    lastMedicationTime: '2024-01-15 09:00:00'
  }
])

// 过滤后的老人列表
const filteredElderlyList = computed(() => {
  let filtered = [...myElderlyList.value]
  
  if (searchForm.name) {
    filtered = filtered.filter(elderly => 
      elderly.name.includes(searchForm.name)
    )
  }
  
  if (searchForm.roomNumber) {
    filtered = filtered.filter(elderly => 
      elderly.roomNumber.includes(searchForm.roomNumber)
    )
  }
  
  if (searchForm.healthStatus) {
    filtered = filtered.filter(elderly => 
      elderly.healthStatus === searchForm.healthStatus
    )
  }
  
  return filtered
})

// 获取健康状况文本
const getHealthStatusText = (status) => {
  const statusMap = {
    'good': '良好',
    'normal': '一般',
    'attention': '需关注',
    'poor': '较差'
  }
  return statusMap[status] || '未知'
}

// 格式化时间
const formatTime = (timeString) => {
  if (!timeString) return ''
  const date = new Date(timeString)
  const now = new Date()
  const diff = now - date
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (hours < 1) return '刚刚'
  if (hours < 24) return `${hours}小时前`
  return `${Math.floor(hours / 24)}天前`
}

// 搜索
const handleSearch = () => {
  // 搜索逻辑已通过computed实现
  ElMessage.success('搜索完成')
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.roomNumber = ''
  searchForm.healthStatus = ''
}

// 查看老人详情
const viewElderlyDetail = (elderly) => {
  router.push(`/dashboard/caregiver/elderly-detail/${elderly.id}`)
}

// 快速记录
const quickRecord = (elderly) => {
  router.push({
    path: '/dashboard/caregiver/quick-record',
    query: { elderlyId: elderly.id, elderlyName: elderly.name }
  })
}

// 查看记录
const viewRecords = (elderly) => {
  router.push({
    path: '/dashboard/caregiver/care-records',
    query: { elderlyId: elderly.id }
  })
}

// 联系管理员
const contactAdmin = () => {
  ElMessage.info('请联系管理员为您分配负责的老人')
}

onMounted(() => {
  // 获取当前护工负责的老人列表
  // 这里应该调用API获取数据
})
</script>

<style lang="scss" scoped>
.my-elderly-container {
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

// 快速统计样式
.quick-stats {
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

    &.total .stat-icon {
      background: linear-gradient(135deg, #409eff, #64b5f6);
      color: white;
    }

    &.normal .stat-icon {
      background: linear-gradient(135deg, #67c23a, #81c784);
      color: white;
    }

    &.attention .stat-icon {
      background: linear-gradient(135deg, #e6a23c, #ffb74d);
      color: white;
    }

    &.tasks .stat-icon {
      background: linear-gradient(135deg, #f56c6c, #ff8a80);
      color: white;
    }
  }
}

// 搜索卡片样式
.search-card {
  margin-bottom: 24px;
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
  }

  .search-form {
    .el-form-item {
      margin-bottom: 16px;
    }
  }
}

// 老人网格样式
.elderly-grid {
  .elderly-card {
    border-radius: 12px;
    transition: all 0.3s ease;
    cursor: pointer;
    margin-bottom: 20px;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .elderly-info {
      margin-bottom: 16px;

      .elderly-avatar {
        position: relative;
        text-align: center;
        margin-bottom: 12px;

        .health-indicator {
          position: absolute;
          bottom: 0;
          right: 50%;
          transform: translateX(50%);
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 2px solid white;

          &.good { background: #67c23a; }
          &.normal { background: #e6a23c; }
          &.attention { background: #f56c6c; }
          &.poor { background: #909399; }
        }
      }

      .elderly-details {
        text-align: center;

        .elderly-name {
          margin: 0 0 12px 0;
          font-size: 18px;
          font-weight: 600;
          color: #303133;
        }

        .elderly-meta {
          .meta-item {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            margin-bottom: 6px;
            font-size: 14px;
            color: #606266;

            .meta-icon {
              color: #409eff;
              font-size: 14px;
            }
          }
        }
      }
    }

    .elderly-actions {
      margin-bottom: 16px;
      text-align: center;

      .el-button-group {
        .el-button {
          border-radius: 6px;

          &:first-child {
            border-top-right-radius: 0;
            border-bottom-right-radius: 0;
          }

          &:last-child {
            border-top-left-radius: 0;
            border-bottom-left-radius: 0;
          }
        }
      }
    }

    .recent-summary {
      border-top: 1px solid #ebeef5;
      padding-top: 16px;

      .summary-title {
        font-size: 14px;
        font-weight: 600;
        color: #606266;
        margin-bottom: 12px;
      }

      .summary-items {
        .summary-item {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          font-size: 12px;

          .summary-icon {
            color: #409eff;
            font-size: 14px;
            flex-shrink: 0;
          }

          .summary-text {
            flex: 1;
            color: #606266;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .summary-time {
            color: #c0c4cc;
            flex-shrink: 0;
          }
        }

        .no-records {
          text-align: center;
          color: #c0c4cc;
          font-size: 12px;
          font-style: italic;
        }
      }
    }
  }
}

// 空状态样式
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

// 响应式设计
@media (max-width: 768px) {
  .my-elderly-container {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
      text-align: center;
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

  .elderly-card {
    margin-bottom: 16px;
  }
}
</style>
