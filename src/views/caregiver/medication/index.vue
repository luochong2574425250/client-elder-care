<template>
  <div class="medication-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><FirstAidKit /></el-icon>
            用药记录
          </h2>
          <p class="page-description">管理老人的用药情况，确保用药安全和按时服药</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showAddMedication" :icon="icons.Plus">
            新增用药记录
          </el-button>
        </div>
      </div>
    </div>

    <!-- 用药提醒 -->
    <div class="medication-alerts">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="alert-card due-now">
            <div class="alert-icon">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="alert-content">
              <div class="alert-number">{{ medicationStats.dueNow }}</div>
              <div class="alert-label">现在需要用药</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="alert-card due-soon">
            <div class="alert-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="alert-content">
              <div class="alert-number">{{ medicationStats.dueSoon }}</div>
              <div class="alert-label">1小时内用药</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="alert-card completed">
            <div class="alert-icon">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="alert-content">
              <div class="alert-number">{{ medicationStats.completed }}</div>
              <div class="alert-label">今日已完成</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="alert-card missed">
            <div class="alert-icon">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="alert-content">
              <div class="alert-number">{{ medicationStats.missed }}</div>
              <div class="alert-label">漏服药物</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 今日用药计划 -->
    <el-card class="today-plan-card" shadow="never">
      <template #header>
        <div class="plan-header">
          <div class="header-left">
            <el-icon class="plan-icon"><Calendar /></el-icon>
            <span class="plan-title">今日用药计划</span>
            <el-tag class="date-tag" type="primary">{{ formatDate(new Date()) }}</el-tag>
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
            v-for="medication in todayMedications"
            :key="medication.id"
            :timestamp="medication.scheduledTime"
            placement="top"
            :type="getMedicationTimelineType(medication.status)"
            :icon="getMedicationTimelineIcon(medication.status)"
            size="large"
          >
            <div class="medication-timeline-card" :class="getMedicationCardClass(medication.status)">
              <div class="medication-header">
                <div class="medication-name">{{ medication.medicationName }}</div>
                <div class="medication-status">
                  <el-tag :type="getMedicationStatusTag(medication.status)" size="small">
                    {{ getMedicationStatusText(medication.status) }}
                  </el-tag>
                </div>
              </div>
              
              <div class="medication-content">
                <div class="medication-info">
                  <div class="info-item">
                    <el-icon class="info-icon"><User /></el-icon>
                    <span class="info-text">{{ medication.elderlyName }} ({{ medication.roomNumber }}号房)</span>
                  </div>
                  <div class="info-item">
                    <el-icon class="info-icon"><MedicineIcon /></el-icon>
                    <span class="info-text">{{ medication.dosage }} {{ medication.unit }}</span>
                  </div>
                  <div class="info-item">
                    <el-icon class="info-icon"><Operation /></el-icon>
                    <span class="info-text">{{ getMedicationMethodText(medication.method) }}</span>
                  </div>
                </div>
                
                <div class="medication-notes" v-if="medication.notes">
                  <el-icon class="notes-icon"><InfoFilled /></el-icon>
                  <span>{{ medication.notes }}</span>
                </div>
              </div>
              
              <div class="medication-actions">
                <el-button 
                  v-if="medication.status === 'pending'"
                  type="primary" 
                  size="small" 
                  @click="confirmMedication(medication)"
                  :icon="icons.Check"
                >
                  确认用药
                </el-button>
                <el-button 
                  v-if="medication.status === 'pending'"
                  type="warning" 
                  size="small" 
                  @click="delayMedication(medication)"
                  :icon="icons.Clock"
                >
                  延迟用药
                </el-button>
                <el-button 
                  type="info" 
                  size="small" 
                  @click="viewMedicationDetail(medication)"
                  :icon="icons.View"
                >
                  查看详情
                </el-button>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <!-- 列表视图 -->
      <div v-show="viewMode === 'list'" class="list-view">
        <el-table
          :data="todayMedications"
          class="medications-table"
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
          
          <el-table-column label="用药时间" width="120" align="center">
            <template #default="scope">
              <div class="medication-time">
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
          
          <el-table-column label="药品信息" min-width="200">
            <template #default="scope">
              <div class="medication-info">
                <div class="medication-name">{{ scope.row.medicationName }}</div>
                <div class="medication-spec">{{ scope.row.dosage }} {{ scope.row.unit }} - {{ getMedicationMethodText(scope.row.method) }}</div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag :type="getMedicationStatusTag(scope.row.status)">
                {{ getMedicationStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="备注" min-width="150">
            <template #default="scope">
              <span class="medication-notes">{{ scope.row.notes || '-' }}</span>
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button 
                  v-if="scope.row.status === 'pending'"
                  type="primary" 
                  size="small" 
                  @click="confirmMedication(scope.row)"
                  :icon="icons.Check"
                >
                  确认
                </el-button>
                <el-button 
                  v-if="scope.row.status === 'pending'"
                  type="warning" 
                  size="small" 
                  @click="delayMedication(scope.row)"
                  :icon="icons.Clock"
                >
                  延迟
                </el-button>
                <el-button 
                  type="info" 
                  size="small" 
                  @click="viewMedicationDetail(scope.row)"
                  :icon="icons.View"
                >
                  详情
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 用药历史记录 -->
    <el-card class="history-records-card" shadow="never">
      <template #header>
        <div class="history-header">
          <div class="header-left">
            <el-icon class="history-icon"><Document /></el-icon>
            <span class="history-title">用药历史记录</span>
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
            <el-button type="success" @click="exportMedications" :icon="icons.Download">
              导出记录
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="medicationHistory"
        class="history-table"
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
        
        <el-table-column label="用药时间" width="160" align="center">
          <template #default="scope">
            <div class="medication-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.actualTime) }}</span>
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
        
        <el-table-column label="药品信息" min-width="200">
          <template #default="scope">
            <div class="medication-info">
              <div class="medication-name">{{ scope.row.medicationName }}</div>
              <div class="medication-spec">{{ scope.row.dosage }} {{ scope.row.unit }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="执行护工" width="120" align="center">
          <template #default="scope">
            <div class="caregiver-info">
              <span>{{ scope.row.caregiverName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getMedicationStatusTag(scope.row.status)">
              {{ getMedicationStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="120" align="center">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="viewMedicationDetail(scope.row)"
              :icon="icons.View"
            >
              查看
            </el-button>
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
  FirstAidKit,
  Plus,
  Bell,
  Clock,
  SuccessFilled,
  WarningFilled,
  Calendar,
  List,
  User,
  FirstAidKit as MedicineIcon,
  Operation,
  InfoFilled,
  Check,
  View,
  Document,
  Download
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  FirstAidKit: markRaw(FirstAidKit),
  Plus: markRaw(Plus),
  Bell: markRaw(Bell),
  Clock: markRaw(Clock),
  SuccessFilled: markRaw(SuccessFilled),
  WarningFilled: markRaw(WarningFilled),
  Calendar: markRaw(Calendar),
  List: markRaw(List),
  User: markRaw(User),
  MedicineIcon: markRaw(MedicineIcon),
  Operation: markRaw(Operation),
  InfoFilled: markRaw(InfoFilled),
  Check: markRaw(Check),
  View: markRaw(View),
  Document: markRaw(Document),
  Download: markRaw(Download)
}

// 页面状态
const loading = ref(false)
const viewMode = ref('timeline')
const selectedDate = ref('2024-01-15')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 用药统计
const medicationStats = ref({
  dueNow: 3,
  dueSoon: 2,
  completed: 8,
  missed: 1
})

// 今日用药计划
const todayMedications = ref([
  {
    id: 1,
    elderlyName: '张奶奶',
    roomNumber: '101',
    medicationName: '降压药',
    dosage: '5',
    unit: 'mg',
    method: 'oral',
    scheduledTime: '08:00',
    status: 'completed',
    notes: '饭后服用，注意观察血压变化'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    roomNumber: '102',
    medicationName: '胰岛素',
    dosage: '10',
    unit: '单位',
    method: 'injection',
    scheduledTime: '12:00',
    status: 'pending',
    notes: '餐前30分钟注射'
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    roomNumber: '103',
    medicationName: '钙片',
    dosage: '600',
    unit: 'mg',
    method: 'oral',
    scheduledTime: '15:00',
    status: 'pending',
    notes: '与维生素D同服'
  }
])

// 用药历史记录
const medicationHistory = ref([
  {
    id: 1,
    elderlyName: '张奶奶',
    roomNumber: '101',
    medicationName: '降压药',
    dosage: '5',
    unit: 'mg',
    actualTime: '2024-01-15 08:05:00',
    caregiverName: '李护工',
    status: 'completed'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    roomNumber: '102',
    medicationName: '胰岛素',
    dosage: '10',
    unit: '单位',
    actualTime: '2024-01-14 12:00:00',
    caregiverName: '张护工',
    status: 'completed'
  }
])

// 获取用药状态时间轴类型
const getMedicationTimelineType = (status) => {
  const typeMap = {
    'completed': 'success',
    'pending': 'warning',
    'missed': 'danger',
    'delayed': 'info'
  }
  return typeMap[status] || 'primary'
}

// 获取用药状态时间轴图标
const getMedicationTimelineIcon = (status) => {
  const iconMap = {
    'completed': icons.SuccessFilled,
    'pending': icons.Clock,
    'missed': icons.WarningFilled,
    'delayed': icons.Clock
  }
  return iconMap[status] || icons.Clock
}

// 获取用药卡片样式类
const getMedicationCardClass = (status) => {
  return `medication-${status}`
}

// 获取用药状态标签类型
const getMedicationStatusTag = (status) => {
  const tagMap = {
    'completed': 'success',
    'pending': 'warning',
    'missed': 'danger',
    'delayed': 'info'
  }
  return tagMap[status] || 'primary'
}

// 获取用药状态文本
const getMedicationStatusText = (status) => {
  const textMap = {
    'completed': '已完成',
    'pending': '待用药',
    'missed': '漏服',
    'delayed': '已延迟'
  }
  return textMap[status] || '未知'
}

// 获取用药方式文本
const getMedicationMethodText = (method) => {
  const textMap = {
    'oral': '口服',
    'injection': '注射',
    'external': '外用',
    'other': '其他'
  }
  return textMap[method] || '未知'
}

// 格式化日期
const formatDate = (date) => {
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long'
  })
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

// 显示新增用药记录对话框
const showAddMedication = () => {
  ElMessage.info('新增用药记录功能演示')
}

// 确认用药
const confirmMedication = (medication) => {
  ElMessage.success(`${medication.elderlyName} 的 ${medication.medicationName} 用药已确认`)
  medication.status = 'completed'
  medicationStats.value.completed++
  medicationStats.value.dueNow--
}

// 延迟用药
const delayMedication = (medication) => {
  ElMessage.warning(`${medication.elderlyName} 的 ${medication.medicationName} 用药已延迟`)
  medication.status = 'delayed'
}

// 查看用药详情
const viewMedicationDetail = (medication) => {
  ElMessage.info(`查看 ${medication.elderlyName} 的 ${medication.medicationName} 详情`)
}

// 处理日期变化
const handleDateChange = (date) => {
  ElMessage.info(`切换到 ${date} 的用药记录`)
}

// 导出用药记录
const exportMedications = () => {
  ElMessage.success('用药记录导出功能演示：已生成Excel文件')
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}

onMounted(() => {
  total.value = medicationHistory.value.length
})
</script>
