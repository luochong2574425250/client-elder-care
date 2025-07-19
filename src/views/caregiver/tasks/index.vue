<template>
  <div class="tasks-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><List /></el-icon>
            我的任务
          </h2>
          <p class="page-description">管理今日护理任务，确保按时完成各项护理工作</p>
        </div>
        <div class="header-right">
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </div>
      </div>
    </div>

    <!-- 任务统计 -->
    <div class="task-stats">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card total">
            <div class="stat-icon">
              <el-icon><List /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ taskStats.total }}</div>
              <div class="stat-label">总任务</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card completed">
            <div class="stat-icon">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ taskStats.completed }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card ongoing">
            <div class="stat-icon">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ taskStats.ongoing }}</div>
              <div class="stat-label">进行中</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="stat-card pending">
            <div class="stat-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ taskStats.pending }}</div>
              <div class="stat-label">待开始</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 时间轴任务视图 -->
    <el-card class="timeline-card" shadow="never">
      <template #header>
        <div class="timeline-header">
          <div class="header-left">
            <el-icon class="timeline-icon"><Clock /></el-icon>
            <span class="timeline-title">今日任务时间轴</span>
            <el-tag class="date-tag" type="primary">{{ formatDate(selectedDate) }}</el-tag>
          </div>
          <div class="header-right">
            <el-button-group class="view-toggle">
              <el-button 
                :type="viewMode === 'timeline' ? 'primary' : ''"
                @click="viewMode = 'timeline'"
                size="small"
              >
                <el-icon><Clock /></el-icon>
                时间轴
              </el-button>
              <el-button 
                :type="viewMode === 'list' ? 'primary' : ''"
                @click="viewMode = 'list'"
                size="small"
              >
                <el-icon><List /></el-icon>
                列表
              </el-button>
            </el-button-group>
          </div>
        </div>
      </template>

      <!-- 时间轴视图 -->
      <div v-show="viewMode === 'timeline'" class="timeline-view">
        <el-timeline>
          <el-timeline-item
            v-for="task in tasksList"
            :key="task.id"
            :timestamp="task.scheduledTime"
            placement="top"
            :type="getTimelineType(task.status)"
            :icon="getTimelineIcon(task.status)"
            size="large"
          >
            <div class="task-timeline-card" :class="getTaskCardClass(task.status)">
              <div class="task-header">
                <div class="task-title">{{ task.taskTitle }}</div>
                <div class="task-status">
                  <el-tag :type="getStatusTag(task.status)" size="small">
                    {{ getStatusText(task.status) }}
                  </el-tag>
                </div>
              </div>
              
              <div class="task-content">
                <div class="task-info">
                  <div class="info-item">
                    <el-icon class="info-icon"><User /></el-icon>
                    <span class="info-text">{{ task.elderlyName }} ({{ task.roomNumber }}号房)</span>
                  </div>
                  <div class="info-item">
                    <el-icon class="info-icon"><Timer /></el-icon>
                    <span class="info-text">预计{{ task.estimatedDuration }}分钟</span>
                  </div>
                  <div class="info-item">
                    <el-icon class="info-icon"><Flag /></el-icon>
                    <span class="info-text">{{ getPriorityText(task.priority) }}</span>
                  </div>
                </div>
                
                <div class="task-description">
                  {{ task.description }}
                </div>
              </div>
              
              <div class="task-actions">
                <el-button 
                  v-if="task.status === 'pending'"
                  type="primary" 
                  size="small" 
                  @click="startTask(task)"
                  :icon="icons.VideoPlay"
                >
                  开始任务
                </el-button>
                <el-button 
                  v-if="task.status === 'ongoing'"
                  type="success" 
                  size="small" 
                  @click="completeTask(task)"
                  :icon="icons.Check"
                >
                  完成任务
                </el-button>
                <el-button 
                  type="info" 
                  size="small" 
                  @click="viewTaskDetail(task)"
                  :icon="icons.View"
                >
                  查看详情
                </el-button>
                <el-button 
                  v-if="task.status !== 'completed'"
                  type="warning" 
                  size="small" 
                  @click="addNote(task)"
                  :icon="icons.EditPen"
                >
                  添加备注
                </el-button>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <!-- 列表视图 -->
      <div v-show="viewMode === 'list'" class="list-view">
        <el-table
          :data="tasksList"
          class="tasks-table"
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
          
          <el-table-column label="任务时间" width="120" align="center">
            <template #default="scope">
              <div class="task-time">
                <el-icon class="time-icon"><Clock /></el-icon>
                <span>{{ scope.row.scheduledTime }}</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="老人信息" min-width="150">
            <template #default="scope">
              <div class="elderly-info">
                <div class="elderly-name">{{ scope.row.elderlyName }}</div>
                <div class="room-info">{{ scope.row.roomNumber }}号房</div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="任务内容" min-width="200">
            <template #default="scope">
              <div class="task-content">
                <div class="task-title">{{ scope.row.taskTitle }}</div>
                <div class="task-desc">{{ scope.row.description }}</div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="预计时长" width="100" align="center">
            <template #default="scope">
              <div class="duration-info">
                <span class="duration">{{ scope.row.estimatedDuration }}</span>
                <span class="unit">分钟</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="优先级" width="100" align="center">
            <template #default="scope">
              <el-tag :type="getPriorityTag(scope.row.priority)" size="small">
                {{ getPriorityText(scope.row.priority) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag :type="getStatusTag(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="250" align="center" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button 
                  v-if="scope.row.status === 'pending'"
                  type="primary" 
                  size="small" 
                  @click="startTask(scope.row)"
                  :icon="icons.VideoPlay"
                >
                  开始
                </el-button>
                <el-button 
                  v-if="scope.row.status === 'ongoing'"
                  type="success" 
                  size="small" 
                  @click="completeTask(scope.row)"
                  :icon="icons.Check"
                >
                  完成
                </el-button>
                <el-button 
                  type="info" 
                  size="small" 
                  @click="viewTaskDetail(scope.row)"
                  :icon="icons.View"
                >
                  详情
                </el-button>
                <el-button 
                  v-if="scope.row.status !== 'completed'"
                  type="warning" 
                  size="small" 
                  @click="addNote(scope.row)"
                  :icon="icons.EditPen"
                >
                  备注
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 快速操作面板 -->
    <el-card class="quick-actions-card" shadow="never">
      <template #header>
        <div class="actions-header">
          <el-icon class="actions-icon"><Tools /></el-icon>
          <span class="actions-title">快速操作</span>
        </div>
      </template>

      <div class="quick-actions">
        <el-row :gutter="16">
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="action-item" @click="quickStartNext">
              <div class="action-icon">
                <el-icon><VideoPlay /></el-icon>
              </div>
              <div class="action-text">开始下一个任务</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="action-item" @click="markAllCompleted">
              <div class="action-icon">
                <el-icon><Check /></el-icon>
              </div>
              <div class="action-text">批量完成任务</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="action-item" @click="exportTasks">
              <div class="action-icon">
                <el-icon><Download /></el-icon>
              </div>
              <div class="action-text">导出任务清单</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6" :lg="6">
            <div class="action-item" @click="requestHelp">
              <div class="action-icon">
                <el-icon><QuestionFilled /></el-icon>
              </div>
              <div class="action-text">请求协助</div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  List,
  SuccessFilled,
  Loading,
  Clock,
  User,
  Timer,
  Flag,
  VideoPlay,
  Check,
  View,
  EditPen,
  Tools,
  Download,
  QuestionFilled
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  List: markRaw(List),
  SuccessFilled: markRaw(SuccessFilled),
  Loading: markRaw(Loading),
  Clock: markRaw(Clock),
  User: markRaw(User),
  Timer: markRaw(Timer),
  Flag: markRaw(Flag),
  VideoPlay: markRaw(VideoPlay),
  Check: markRaw(Check),
  View: markRaw(View),
  EditPen: markRaw(EditPen),
  Tools: markRaw(Tools),
  Download: markRaw(Download),
  QuestionFilled: markRaw(QuestionFilled)
}

// 页面状态
const selectedDate = ref('2024-01-15')
const viewMode = ref('timeline')

// 任务统计数据
const taskStats = ref({
  total: 12,
  completed: 6,
  ongoing: 2,
  pending: 4
})

// 模拟任务数据
const mockTasksData = [
  {
    id: 1,
    taskTitle: '晨间护理',
    description: '协助张奶奶洗漱、穿衣、测量体温血压',
    elderlyName: '张奶奶',
    roomNumber: '101',
    scheduledTime: '08:00',
    estimatedDuration: 30,
    priority: 'high',
    status: 'completed'
  },
  {
    id: 2,
    taskTitle: '用药提醒',
    description: '提醒王爷爷按时服药，监督用药过程',
    elderlyName: '王爷爷',
    roomNumber: '102',
    scheduledTime: '09:00',
    estimatedDuration: 15,
    priority: 'high',
    status: 'ongoing'
  },
  {
    id: 3,
    taskTitle: '康复训练',
    description: '协助刘奶奶进行肢体功能训练',
    elderlyName: '刘奶奶',
    roomNumber: '103',
    scheduledTime: '10:00',
    estimatedDuration: 45,
    priority: 'medium',
    status: 'pending'
  },
  {
    id: 4,
    taskTitle: '午餐协助',
    description: '协助李爷爷用餐，注意饮食安全',
    elderlyName: '李爷爷',
    roomNumber: '104',
    scheduledTime: '12:00',
    estimatedDuration: 30,
    priority: 'medium',
    status: 'pending'
  }
]

const tasksList = ref([])

// 获取任务列表
const getTasksList = async () => {
  try {
    // 模拟API调用
    tasksList.value = [...mockTasksData]
  } catch (error) {
    console.error('获取任务列表失败:', error)
    tasksList.value = []
  }
}

// 获取时间轴类型
const getTimelineType = (status) => {
  const typeMap = {
    'completed': 'success',
    'ongoing': 'warning',
    'pending': 'info'
  }
  return typeMap[status] || 'primary'
}

// 获取时间轴图标
const getTimelineIcon = (status) => {
  const iconMap = {
    'completed': icons.SuccessFilled,
    'ongoing': icons.Loading,
    'pending': icons.Clock
  }
  return iconMap[status] || icons.Clock
}

// 获取任务卡片样式类
const getTaskCardClass = (status) => {
  return `task-${status}`
}

// 获取状态标签类型
const getStatusTag = (status) => {
  const tagMap = {
    'completed': 'success',
    'ongoing': 'warning',
    'pending': 'info'
  }
  return tagMap[status] || 'primary'
}

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    'completed': '已完成',
    'ongoing': '进行中',
    'pending': '待开始'
  }
  return textMap[status] || '未知'
}

// 获取优先级标签类型
const getPriorityTag = (priority) => {
  const tagMap = {
    'high': 'danger',
    'medium': 'warning',
    'low': 'info'
  }
  return tagMap[priority] || 'primary'
}

// 获取优先级文本
const getPriorityText = (priority) => {
  const textMap = {
    'high': '高优先级',
    'medium': '中优先级',
    'low': '低优先级'
  }
  return textMap[priority] || '普通'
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

// 处理日期变化
const handleDateChange = (date) => {
  ElMessage.info(`切换到 ${date} 的任务`)
  getTasksList()
}

// 开始任务
const startTask = (task) => {
  ElMessage.success(`开始执行任务：${task.taskTitle}`)
  task.status = 'ongoing'
  taskStats.value.pending--
  taskStats.value.ongoing++
}

// 完成任务
const completeTask = (task) => {
  ElMessage.success(`任务已完成：${task.taskTitle}`)
  task.status = 'completed'
  taskStats.value.ongoing--
  taskStats.value.completed++
}

// 查看任务详情
const viewTaskDetail = (task) => {
  ElMessage.info(`查看任务详情：${task.taskTitle}`)
}

// 添加备注
const addNote = (task) => {
  ElMessage.info(`为任务"${task.taskTitle}"添加备注功能演示`)
}

// 快速开始下一个任务
const quickStartNext = () => {
  const nextTask = tasksList.value.find(task => task.status === 'pending')
  if (nextTask) {
    startTask(nextTask)
  } else {
    ElMessage.info('没有待开始的任务')
  }
}

// 批量完成任务
const markAllCompleted = () => {
  ElMessage.info('批量完成任务功能演示')
}

// 导出任务
const exportTasks = () => {
  ElMessage.success('任务清单导出功能演示：已生成Excel文件')
}

// 请求协助
const requestHelp = () => {
  ElMessage.info('请求协助功能演示：已通知主管')
}

onMounted(() => {
  getTasksList()
})
</script>

<style lang="scss" scoped>
.tasks-container {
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

// 任务统计样式
.task-stats {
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

    &.completed {
      .stat-icon { color: #67c23a; }
      .stat-number { color: #67c23a; }
    }

    &.ongoing {
      .stat-icon { color: #e6a23c; }
      .stat-number { color: #e6a23c; }
    }

    &.pending {
      .stat-icon { color: #909399; }
      .stat-number { color: #909399; }
    }
  }
}
</style>
