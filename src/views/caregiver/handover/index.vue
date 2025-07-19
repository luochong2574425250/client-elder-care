<template>
  <div class="handover-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Switch /></el-icon>
            交班记录
          </h2>
          <p class="page-description">记录和查看护工交班信息，确保护理工作的连续性</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showCreateHandover" :icon="icons.Plus">
            创建交班记录
          </el-button>
        </div>
      </div>
    </div>

    <!-- 当前班次信息 -->
    <div class="current-shift">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" :lg="8">
          <div class="shift-card current">
            <div class="shift-header">
              <div class="shift-icon">
                <el-icon><Sunny /></el-icon>
              </div>
              <div class="shift-info">
                <h4>当前班次</h4>
                <span>{{ currentShift.shiftName }}</span>
              </div>
              <div class="shift-status">
                <el-tag type="success">进行中</el-tag>
              </div>
            </div>
            <div class="shift-content">
              <div class="shift-detail">
                <span class="detail-label">班次时间:</span>
                <span class="detail-value">{{ currentShift.startTime }} - {{ currentShift.endTime }}</span>
              </div>
              <div class="shift-detail">
                <span class="detail-label">负责护工:</span>
                <span class="detail-value">{{ currentShift.caregiverName }}</span>
              </div>
              <div class="shift-detail">
                <span class="detail-label">负责老人:</span>
                <span class="detail-value">{{ currentShift.elderlyCount }}人</span>
              </div>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="8" :lg="8">
          <div class="shift-card next">
            <div class="shift-header">
              <div class="shift-icon">
                <el-icon><Moon /></el-icon>
              </div>
              <div class="shift-info">
                <h4>下一班次</h4>
                <span>{{ nextShift.shiftName }}</span>
              </div>
              <div class="shift-status">
                <el-tag type="info">待接班</el-tag>
              </div>
            </div>
            <div class="shift-content">
              <div class="shift-detail">
                <span class="detail-label">班次时间:</span>
                <span class="detail-value">{{ nextShift.startTime }} - {{ nextShift.endTime }}</span>
              </div>
              <div class="shift-detail">
                <span class="detail-label">接班护工:</span>
                <span class="detail-value">{{ nextShift.caregiverName }}</span>
              </div>
              <div class="shift-detail">
                <span class="detail-label">剩余时间:</span>
                <span class="detail-value countdown">{{ nextShift.remainingTime }}</span>
              </div>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="8" :lg="8">
          <div class="shift-card summary">
            <div class="shift-header">
              <div class="shift-icon">
                <el-icon><DataAnalysis /></el-icon>
              </div>
              <div class="shift-info">
                <h4>今日概况</h4>
                <span>工作总结</span>
              </div>
            </div>
            <div class="shift-content">
              <div class="shift-detail">
                <span class="detail-label">完成任务:</span>
                <span class="detail-value">{{ todaySummary.completedTasks }}项</span>
              </div>
              <div class="shift-detail">
                <span class="detail-label">异常情况:</span>
                <span class="detail-value">{{ todaySummary.abnormalCases }}起</span>
              </div>
              <div class="shift-detail">
                <span class="detail-label">交班记录:</span>
                <span class="detail-value">{{ todaySummary.handoverRecords }}条</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 重要事项提醒 -->
    <el-card class="important-notes-card" shadow="never">
      <template #header>
        <div class="notes-header">
          <el-icon class="notes-icon"><Bell /></el-icon>
          <span class="notes-title">重要事项提醒</span>
        </div>
      </template>

      <div class="important-notes">
        <el-row :gutter="16">
          <el-col 
            v-for="note in importantNotes" 
            :key="note.id"
            :xs="24" 
            :sm="12" 
            :md="8" 
            :lg="8"
          >
            <div class="note-item" :class="note.type">
              <div class="note-header">
                <el-icon class="note-icon">
                  <component :is="getNoteIcon(note.type)" />
                </el-icon>
                <span class="note-title">{{ note.title }}</span>
                <el-tag :type="getNoteTag(note.type)" size="small">
                  {{ getNoteTypeText(note.type) }}
                </el-tag>
              </div>
              <div class="note-content">
                {{ note.content }}
              </div>
              <div class="note-footer">
                <span class="note-time">{{ note.time }}</span>
                <span class="note-elderly">{{ note.elderlyName }}</span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 交班记录列表 -->
    <el-card class="handover-records-card" shadow="never">
      <template #header>
        <div class="records-header">
          <div class="header-left">
            <el-icon class="records-icon"><Document /></el-icon>
            <span class="records-title">交班记录</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
          </div>
          <div class="header-right">
            <el-date-picker
              v-model="selectedDate"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              @change="handleDateChange"
              style="margin-right: 12px;"
            />
            <el-button type="success" @click="exportHandovers" :icon="icons.Download">
              导出记录
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="handoversList"
        class="handovers-table"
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
        
        <el-table-column label="交班时间" width="160" align="center">
          <template #default="scope">
            <div class="handover-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.handoverTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="交班护工" width="120" align="center">
          <template #default="scope">
            <div class="caregiver-info">
              <el-avatar :size="32" class="caregiver-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="caregiver-name">{{ scope.row.fromCaregiver }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="接班护工" width="120" align="center">
          <template #default="scope">
            <div class="caregiver-info">
              <el-avatar :size="32" class="caregiver-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="caregiver-name">{{ scope.row.toCaregiver }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="班次信息" width="150" align="center">
          <template #default="scope">
            <div class="shift-info">
              <div class="shift-name">{{ scope.row.shiftName }}</div>
              <div class="shift-time">{{ scope.row.shiftTime }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="交班内容" min-width="300">
          <template #default="scope">
            <div class="handover-content">
              <div class="content-summary">{{ scope.row.summary }}</div>
              <div class="content-details">
                <el-tag 
                  v-for="item in scope.row.keyPoints" 
                  :key="item"
                  size="small"
                  class="detail-tag"
                >
                  {{ item }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getHandoverStatusTag(scope.row.status)">
              {{ getHandoverStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewHandover(scope.row)"
                :icon="icons.View"
              >
                查看
              </el-button>
              <el-button 
                v-if="scope.row.status === 'pending'"
                type="success" 
                size="small" 
                @click="confirmHandover(scope.row)"
                :icon="icons.Check"
              >
                确认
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
  Switch,
  Plus,
  Sunny,
  Moon,
  DataAnalysis,
  Bell,
  Document,
  Clock,
  User,
  Download,
  View,
  Check,
  WarningFilled,
  InfoFilled,
  CircleCheckFilled
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Switch: markRaw(Switch),
  Plus: markRaw(Plus),
  Sunny: markRaw(Sunny),
  Moon: markRaw(Moon),
  DataAnalysis: markRaw(DataAnalysis),
  Bell: markRaw(Bell),
  Document: markRaw(Document),
  Clock: markRaw(Clock),
  User: markRaw(User),
  Download: markRaw(Download),
  View: markRaw(View),
  Check: markRaw(Check),
  WarningFilled: markRaw(WarningFilled),
  InfoFilled: markRaw(InfoFilled),
  CircleCheckFilled: markRaw(CircleCheckFilled)
}

// 页面状态
const loading = ref(false)
const selectedDate = ref('2024-01-15')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 当前班次信息
const currentShift = ref({
  shiftName: '白班',
  startTime: '08:00',
  endTime: '16:00',
  caregiverName: '李护工',
  elderlyCount: 8
})

// 下一班次信息
const nextShift = ref({
  shiftName: '晚班',
  startTime: '16:00',
  endTime: '00:00',
  caregiverName: '张护工',
  remainingTime: '2小时30分钟'
})

// 今日概况
const todaySummary = ref({
  completedTasks: 24,
  abnormalCases: 2,
  handoverRecords: 3
})

// 重要事项提醒
const importantNotes = ref([
  {
    id: 1,
    type: 'warning',
    title: '用药提醒',
    content: '张奶奶需要在下午3点服用降压药，请密切关注血压变化',
    time: '15:00',
    elderlyName: '张奶奶'
  },
  {
    id: 2,
    type: 'info',
    title: '康复训练',
    content: '王爷爷今日康复训练表现良好，可适当增加训练强度',
    time: '14:30',
    elderlyName: '王爷爷'
  },
  {
    id: 3,
    type: 'success',
    title: '健康改善',
    content: '刘奶奶食欲恢复正常，精神状态良好',
    time: '13:00',
    elderlyName: '刘奶奶'
  }
])

// 模拟交班记录数据
const mockHandoversData = [
  {
    id: 1,
    handoverTime: '2024-01-15 16:00:00',
    fromCaregiver: '李护工',
    toCaregiver: '张护工',
    shiftName: '白班 → 晚班',
    shiftTime: '16:00-00:00',
    summary: '今日护理工作正常，所有老人状态稳定',
    keyPoints: ['张奶奶血压正常', '王爷爷康复训练完成', '刘奶奶用餐良好'],
    status: 'completed'
  },
  {
    id: 2,
    handoverTime: '2024-01-15 08:00:00',
    fromCaregiver: '王护工',
    toCaregiver: '李护工',
    shiftName: '夜班 → 白班',
    shiftTime: '08:00-16:00',
    summary: '夜间巡视正常，无异常情况发生',
    keyPoints: ['夜间睡眠良好', '无紧急情况', '晨间护理准备就绪'],
    status: 'completed'
  }
]

const handoversList = ref([])

// 获取交班记录列表
const getHandoversList = async () => {
  loading.value = true

  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    handoversList.value = [...mockHandoversData]
    total.value = mockHandoversData.length
  } catch (error) {
    console.error('获取交班记录失败:', error)
    handoversList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取提醒事项图标
const getNoteIcon = (type) => {
  const iconMap = {
    'warning': icons.WarningFilled,
    'info': icons.InfoFilled,
    'success': icons.CircleCheckFilled
  }
  return iconMap[type] || icons.InfoFilled
}

// 获取提醒事项标签类型
const getNoteTag = (type) => {
  const tagMap = {
    'warning': 'warning',
    'info': 'info',
    'success': 'success'
  }
  return tagMap[type] || 'info'
}

// 获取提醒事项类型文本
const getNoteTypeText = (type) => {
  const textMap = {
    'warning': '重要',
    'info': '提醒',
    'success': '良好'
  }
  return textMap[type] || '提醒'
}

// 获取交班状态标签类型
const getHandoverStatusTag = (status) => {
  const tagMap = {
    'completed': 'success',
    'pending': 'warning',
    'cancelled': 'danger'
  }
  return tagMap[status] || 'info'
}

// 获取交班状态文本
const getHandoverStatusText = (status) => {
  const textMap = {
    'completed': '已完成',
    'pending': '待确认',
    'cancelled': '已取消'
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

// 显示创建交班记录对话框
const showCreateHandover = () => {
  ElMessage.info('创建交班记录功能演示')
}

// 处理日期变化
const handleDateChange = (date) => {
  ElMessage.info(`切换到 ${date} 的交班记录`)
  getHandoversList()
}

// 导出交班记录
const exportHandovers = () => {
  ElMessage.success('交班记录导出功能演示：已生成Excel文件')
}

// 查看交班记录详情
const viewHandover = (row) => {
  ElMessage.info(`查看交班记录详情：${row.fromCaregiver} → ${row.toCaregiver}`)
}

// 确认交班
const confirmHandover = (row) => {
  ElMessage.success(`交班记录已确认：${row.fromCaregiver} → ${row.toCaregiver}`)
  row.status = 'completed'
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getHandoversList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getHandoversList()
}

onMounted(() => {
  getHandoversList()
})
</script>

<style lang="scss" scoped>
.handover-container {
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

// 当前班次样式
.current-shift {
  margin-bottom: 24px;

  .shift-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    height: 100%;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .shift-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;

      .shift-icon {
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

      .shift-info {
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

    .shift-content {
      .shift-detail {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        font-size: 13px;

        .detail-label {
          color: #909399;
        }

        .detail-value {
          color: #303133;
          font-weight: 600;

          &.countdown {
            color: #e6a23c;
          }
        }
      }
    }

    &.current {
      .shift-icon {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      }
    }

    &.next {
      .shift-icon {
        background: linear-gradient(135deg, #409eff 0%, #66b3ff 100%);
      }
    }

    &.summary {
      .shift-icon {
        background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
      }
    }
  }
}

// 重要事项样式
.important-notes {
  .note-item {
    background: white;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 16px;
    border-left: 4px solid #ddd;
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .note-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;

      .note-icon {
        margin-right: 8px;
        font-size: 16px;
      }

      .note-title {
        flex: 1;
        font-weight: 600;
        color: #303133;
      }
    }

    .note-content {
      color: #606266;
      font-size: 14px;
      line-height: 1.5;
      margin-bottom: 8px;
    }

    .note-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #909399;
    }

    &.warning {
      border-left-color: #e6a23c;
      .note-icon { color: #e6a23c; }
    }

    &.info {
      border-left-color: #409eff;
      .note-icon { color: #409eff; }
    }

    &.success {
      border-left-color: #67c23a;
      .note-icon { color: #67c23a; }
    }
  }
}
</style>
