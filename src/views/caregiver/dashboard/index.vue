<template>
  <div class="caregiver-dashboard-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><UserFilled /></el-icon>
            护工工作台
          </h2>
          <p class="page-description">欢迎回来，{{ caregiverInfo.name }}！今天是 {{ formatDate(new Date()) }}</p>
        </div>
        <div class="header-right">
          <div class="current-time">
            <el-icon class="time-icon"><Clock /></el-icon>
            <span class="time-text">{{ currentTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 工作概览 -->
    <div class="work-overview">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card tasks">
            <div class="card-icon">
              <el-icon><List /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ workStats.todayTasks }}</div>
              <div class="card-label">今日任务</div>
              <div class="card-progress">
                <el-progress 
                  :percentage="Math.round((workStats.completedTasks / workStats.todayTasks) * 100)" 
                  :show-text="false"
                  color="#67c23a"
                />
                <span class="progress-text">{{ workStats.completedTasks }}/{{ workStats.todayTasks }}</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card elderly">
            <div class="card-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ workStats.elderlyCount }}</div>
              <div class="card-label">我负责的老人</div>
              <div class="card-detail">
                <span class="detail-item">健康: {{ workStats.healthyCount }}人</span>
                <span class="detail-item">关注: {{ workStats.attentionCount }}人</span>
                <span class="detail-item">总计: {{ workStats.elderlyCount }}人</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card records">
            <div class="card-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ workStats.todayRecords }}</div>
              <div class="card-label">护理记录</div>
              <div class="card-trend">
                <el-icon class="trend-icon up"><ArrowUp /></el-icon>
                <span class="trend-text">较昨日 +{{ workStats.recordsIncrease }}</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card alerts">
            <div class="card-icon">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ workStats.alertsCount }}</div>
              <div class="card-label">待处理提醒</div>
              <div class="card-status">
                <el-tag v-if="workStats.alertsCount > 0" type="warning" size="small">
                  需要关注
                </el-tag>
                <el-tag v-else type="success" size="small">
                  一切正常
                </el-tag>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 今日任务和紧急提醒 -->
    <el-row :gutter="20">
      <!-- 今日任务 -->
      <el-col :xs="24" :sm="24" :md="14" :lg="14">
        <el-card class="today-tasks-card" shadow="never">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <el-icon class="card-icon"><List /></el-icon>
                <span class="card-title">今日任务</span>
                <el-tag class="status-tag" type="info">{{ pendingTasks.length }}个待完成</el-tag>
              </div>
              <div class="header-right">
                <el-button type="primary" size="small" @click="goToTasks">
                  查看全部
                </el-button>
              </div>
            </div>
          </template>

          <div class="tasks-list">
            <div 
              v-for="task in pendingTasks.slice(0, 5)" 
              :key="task.id"
              class="task-item"
              @click="startTask(task)"
            >
              <div class="task-time">
                <el-icon class="time-icon"><Clock /></el-icon>
                <span>{{ task.scheduledTime }}</span>
              </div>
              <div class="task-content">
                <div class="task-title">{{ task.taskTitle }}</div>
                <div class="task-elderly">{{ task.elderlyName }} - {{ task.roomNumber }}号房</div>
              </div>
              <div class="task-priority">
                <el-tag :type="getPriorityTag(task.priority)" size="small">
                  {{ getPriorityText(task.priority) }}
                </el-tag>
              </div>
              <div class="task-action">
                <el-button type="primary" size="small" :icon="icons.VideoPlay">
                  开始
                </el-button>
              </div>
            </div>
            
            <el-empty 
              v-if="pendingTasks.length === 0" 
              description="今日任务已全部完成！"
              :image-size="80"
            />
          </div>
        </el-card>
      </el-col>

      <!-- 紧急提醒 -->
      <el-col :xs="24" :sm="24" :md="10" :lg="10">
        <el-card class="alerts-card" shadow="never">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <el-icon class="card-icon"><Bell /></el-icon>
                <span class="card-title">紧急提醒</span>
                <el-tag class="status-tag" type="warning">{{ urgentAlerts.length }}条</el-tag>
              </div>
            </div>
          </template>

          <div class="alerts-list">
            <div 
              v-for="alert in urgentAlerts" 
              :key="alert.id"
              class="alert-item"
              :class="alert.type"
            >
              <div class="alert-icon">
                <el-icon><component :is="getAlertIcon(alert.type)" /></el-icon>
              </div>
              <div class="alert-content">
                <div class="alert-title">{{ alert.title }}</div>
                <div class="alert-desc">{{ alert.description }}</div>
                <div class="alert-time">{{ alert.time }}</div>
              </div>
              <div class="alert-action">
                <el-button type="primary" size="small" @click="handleAlert(alert)">
                  处理
                </el-button>
              </div>
            </div>
            
            <el-empty 
              v-if="urgentAlerts.length === 0" 
              description="暂无紧急提醒"
              :image-size="80"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快速操作 -->
    <el-card class="quick-actions-card" shadow="never">
      <template #header>
        <div class="actions-header">
          <el-icon class="actions-icon"><Tools /></el-icon>
          <span class="actions-title">快速操作</span>
        </div>
      </template>

      <div class="quick-actions">
        <el-row :gutter="16">
          <el-col :xs="12" :sm="6" :md="4" :lg="4">
            <div class="action-item" @click="goToCareRecords">
              <div class="action-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="action-text">护理记录</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="4" :lg="4">
            <div class="action-item" @click="goToTasks">
              <div class="action-icon">
                <el-icon><List /></el-icon>
              </div>
              <div class="action-text">我的任务</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="4" :lg="4">
            <div class="action-item" @click="goToHandover">
              <div class="action-icon">
                <el-icon><Switch /></el-icon>
              </div>
              <div class="action-text">交班记录</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="4" :lg="4">
            <div class="action-item" @click="emergencyCall">
              <div class="action-icon emergency">
                <el-icon><Phone /></el-icon>
              </div>
              <div class="action-text">紧急呼叫</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="4" :lg="4">
            <div class="action-item" @click="requestHelp">
              <div class="action-icon">
                <el-icon><QuestionFilled /></el-icon>
              </div>
              <div class="action-text">请求协助</div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="6" :md="4" :lg="4">
            <div class="action-item" @click="viewSchedule">
              <div class="action-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="action-text">查看排班</div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  UserFilled,
  Clock,
  List,
  User,
  Document,
  Bell,
  ArrowUp,
  VideoPlay,
  Setting as Tools,
  SwitchButton as Switch,
  Phone,
  QuestionFilled,
  Calendar,
  WarningFilled,
  InfoFilled,
  CircleCheckFilled
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  UserFilled: markRaw(UserFilled),
  Clock: markRaw(Clock),
  List: markRaw(List),
  User: markRaw(User),
  Document: markRaw(Document),
  Bell: markRaw(Bell),
  ArrowUp: markRaw(ArrowUp),
  VideoPlay: markRaw(VideoPlay),
  Tools: markRaw(Tools),
  Switch: markRaw(Switch),
  Phone: markRaw(Phone),
  QuestionFilled: markRaw(QuestionFilled),
  Calendar: markRaw(Calendar),
  WarningFilled: markRaw(WarningFilled),
  InfoFilled: markRaw(InfoFilled),
  CircleCheckFilled: markRaw(CircleCheckFilled)
}

const router = useRouter()

// 护工信息
const caregiverInfo = ref({
  name: '李护工',
  id: 'CG001',
  shift: '白班',
  department: '护理部'
})

// 当前时间
const currentTime = ref('')

// 工作统计 - 护工个人数据
const workStats = ref({
  todayTasks: 12,
  completedTasks: 8,
  elderlyCount: 8, // 我负责的老人总数
  healthyCount: 6, // 健康状况良好的老人
  attentionCount: 2, // 需要重点关注的老人
  todayRecords: 15, // 今日护理记录数
  recordsIncrease: 3, // 比昨日增加的记录数
  alertsCount: 2 // 待处理的重要提醒
})

// 待完成任务
const pendingTasks = ref([
  {
    id: 1,
    taskTitle: '康复训练',
    elderlyName: '刘奶奶',
    roomNumber: '103',
    scheduledTime: '10:00',
    priority: 'medium'
  },
  {
    id: 2,
    taskTitle: '午餐协助',
    elderlyName: '李爷爷',
    roomNumber: '104',
    scheduledTime: '12:00',
    priority: 'high'
  },
  {
    id: 3,
    taskTitle: '用药提醒',
    elderlyName: '张奶奶',
    roomNumber: '101',
    scheduledTime: '15:00',
    priority: 'high'
  }
])

// 紧急提醒
const urgentAlerts = ref([
  {
    id: 1,
    type: 'warning',
    title: '用药提醒',
    description: '张奶奶需要在15:00服用降压药',
    time: '14:45'
  },
  {
    id: 2,
    type: 'info',
    title: '体征异常',
    description: '王爷爷血压偏高，需要密切观察',
    time: '14:30'
  }
])

// 更新当前时间
const updateCurrentTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 定时器
let timeInterval = null

// 格式化日期
const formatDate = (date) => {
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long'
  })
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

// 获取提醒图标
const getAlertIcon = (type) => {
  const iconMap = {
    'warning': icons.WarningFilled,
    'info': icons.InfoFilled,
    'success': icons.CircleCheckFilled
  }
  return iconMap[type] || icons.InfoFilled
}

// 开始任务
const startTask = (task) => {
  ElMessage.success(`开始执行任务：${task.taskTitle}`)
  // 从待完成任务中移除
  const index = pendingTasks.value.findIndex(t => t.id === task.id)
  if (index > -1) {
    pendingTasks.value.splice(index, 1)
    workStats.value.completedTasks++
  }
}

// 处理提醒
const handleAlert = (alert) => {
  ElMessage.success(`正在处理：${alert.title}`)
  // 从紧急提醒中移除
  const index = urgentAlerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    urgentAlerts.value.splice(index, 1)
    workStats.value.alertsCount--
  }
}

// 导航到护理记录
const goToCareRecords = () => {
  router.push('/dashboard/caregiver/care-records')
}

// 导航到任务管理
const goToTasks = () => {
  router.push('/dashboard/caregiver/tasks')
}

// 导航到交班记录
const goToHandover = () => {
  router.push('/dashboard/caregiver/handover')
}

// 导航到快速记录
const goToQuickRecord = () => {
  router.push('/dashboard/caregiver/quick-record')
}

// 导航到用药记录
const goToMedication = () => {
  router.push('/dashboard/caregiver/medication')
}

// 导航到饮食记录
const goToDietRecords = () => {
  router.push('/dashboard/caregiver/diet-records')
}

// 紧急呼叫
const emergencyCall = () => {
  ElMessage.warning('紧急呼叫功能演示：已通知医护人员')
}

// 请求协助
const requestHelp = () => {
  ElMessage.info('请求协助功能演示：已通知主管')
}

// 查看排班
const viewSchedule = () => {
  ElMessage.info('查看排班功能演示')
}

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
