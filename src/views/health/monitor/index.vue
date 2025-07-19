<template>
  <div class="health-monitor-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Monitor /></el-icon>
            健康监测管理
          </h2>
          <p class="page-description">实时监测老人健康状况，记录生命体征数据</p>
        </div>
        <div class="header-right">
          <div class="health-stats">
            <div class="stat-card normal">
              <div class="stat-icon">
                <el-icon><SuccessFilled /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ healthStats.normal }}</div>
                <div class="stat-label">正常</div>
              </div>
            </div>
            <div class="stat-card warning">
              <div class="stat-icon">
                <el-icon><WarningFilled /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ healthStats.warning }}</div>
                <div class="stat-label">异常</div>
              </div>
            </div>
            <div class="stat-card urgent">
              <div class="stat-icon">
                <el-icon><CircleCloseFilled /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ healthStats.urgent }}</div>
                <div class="stat-label">紧急</div>
              </div>
            </div>
            <div class="stat-card total">
              <div class="stat-icon">
                <el-icon><DataAnalysis /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ healthStats.total }}</div>
                <div class="stat-label">总计</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 快捷操作区域 -->
    <div class="quick-actions">
      <el-card class="action-card" shadow="never">
        <div class="action-content">
          <div class="action-left">
            <el-icon class="action-icon"><TrendCharts /></el-icon>
            <div class="action-text">
              <h4>今日监测概况</h4>
              <p>已完成 {{ todayStats.completed }} 人次，待检测 {{ todayStats.pending }} 人次</p>
            </div>
          </div>
          <div class="action-right">
            <el-button type="primary" @click="handleBatchCheck" :icon="icons.Plus">
              批量检测
            </el-button>
            <el-button type="success" @click="exportHealthReport" :icon="icons.Download">
              导出报告
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 筛选搜索区域 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <div class="search-header">
          <div class="header-left">
            <el-icon class="search-icon"><Search /></el-icon>
            <span>筛选查询</span>
          </div>
          <div class="header-right">
            <el-button
              text
              type="primary"
              @click="toggleSearchExpand"
              class="expand-btn"
            >
              {{ searchExpanded ? '收起' : '展开' }}
              <el-icon><component :is="searchExpanded ? icons.ArrowUp : icons.ArrowDown" /></el-icon>
            </el-button>
          </div>
        </div>
      </template>

      <transition name="search-expand">
        <div v-show="searchExpanded" class="search-content">
          <el-form :inline="true" :model="searchForm" ref="searchFormRef" class="search-form">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="老人姓名">
                  <el-input
                    v-model="searchForm.name"
                    placeholder="请输入老人姓名"
                    clearable
                    :prefix-icon="icons.User"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="房间号">
                  <el-input
                    v-model="searchForm.roomId"
                    placeholder="请输入房间号"
                    clearable
                    :prefix-icon="icons.House"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="健康状态">
                  <el-select
                    v-model="searchForm.healthStatus"
                    placeholder="请选择健康状态"
                    clearable
                    style="width: 100%"
                  >
                    <el-option label="正常" value="normal">
                      <div class="option-item">
                        <el-tag type="success" size="small">正常</el-tag>
                        <span class="option-desc">各项指标正常</span>
                      </div>
                    </el-option>
                    <el-option label="异常" value="warning">
                      <div class="option-item">
                        <el-tag type="warning" size="small">异常</el-tag>
                        <span class="option-desc">部分指标异常</span>
                      </div>
                    </el-option>
                    <el-option label="紧急" value="urgent">
                      <div class="option-item">
                        <el-tag type="danger" size="small">紧急</el-tag>
                        <span class="option-desc">需要立即处理</span>
                      </div>
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="检测时间">
                  <el-date-picker
                    v-model="dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    value-format="YYYY-MM-DD"
                    @change="handleDateChange"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <div class="search-actions">
                  <el-button type="primary" @click="handleSearch" :loading="loading">
                    <el-icon><component :is="icons.Search" /></el-icon>
                    查询
                  </el-button>
                  <el-button @click="resetSearch">
                    <el-icon><component :is="icons.Refresh" /></el-icon>
                    重置
                  </el-button>
                  <el-button type="success" @click="exportHealthReport">
                    <el-icon><component :is="icons.Download" /></el-icon>
                    导出
                  </el-button>
                </div>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </transition>
    </el-card>

    <!-- 健康监测列表 -->
    <el-card class="monitor-card" shadow="never">
      <template #header>
        <div class="monitor-header">
          <div class="header-left">
            <el-icon class="monitor-icon"><DataAnalysis /></el-icon>
            <span class="monitor-title">健康监测列表</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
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
          :data="tableData"
          class="modern-table"
          style="width: 100%"
          :header-cell-style="{ background: '#fafafa', color: '#606266' }"
          empty-text="暂无数据"
        >
          <el-table-column label="序号" width="70" align="center">
            <template #default="scope">
              <div class="index-cell">
                {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
              </div>
            </template>
          </el-table-column>

          <el-table-column label="老人信息" min-width="200">
            <template #default="scope">
              <div class="elderly-info">
                <el-avatar :size="40" class="elderly-avatar">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="elderly-details">
                  <div class="elderly-name">{{ scope.row.name }}</div>
                  <div class="room-info">
                    <el-icon class="room-icon"><House /></el-icon>
                    <span>{{ scope.row.roomId }}号房</span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="健康状态" width="120" align="center">
            <template #default="scope">
              <div class="health-status">
                <el-icon
                  :class="['health-icon', getHealthStatusClass(scope.row.healthStatus)]"
                >
                  <component :is="getHealthIcon(scope.row.healthStatus)" />
                </el-icon>
                <el-tag
                  :type="getHealthStatusType(scope.row.healthStatus)"
                  effect="dark"
                  size="small"
                >
                  {{ getHealthStatusText(scope.row.healthStatus) }}
                </el-tag>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="生命体征" min-width="250">
            <template #default="scope">
              <div class="vital-signs" v-if="scope.row.vitalSigns">
                <div class="vital-item">
                  <span class="vital-label">体温:</span>
                  <span class="vital-value" :class="getVitalClass('temperature', scope.row.vitalSigns.temperature)">
                    {{ scope.row.vitalSigns.temperature }}°C
                  </span>
                </div>
                <div class="vital-item">
                  <span class="vital-label">血压:</span>
                  <span class="vital-value" :class="getVitalClass('bloodPressure', scope.row.vitalSigns.bloodPressure)">
                    {{ scope.row.vitalSigns.bloodPressure }}mmHg
                  </span>
                </div>
                <div class="vital-item">
                  <span class="vital-label">心率:</span>
                  <span class="vital-value" :class="getVitalClass('heartRate', scope.row.vitalSigns.heartRate)">
                    {{ scope.row.vitalSigns.heartRate }}次/分
                  </span>
                </div>
                <div class="vital-item" v-if="scope.row.vitalSigns.bloodSugar">
                  <span class="vital-label">血糖:</span>
                  <span class="vital-value" :class="getVitalClass('bloodSugar', scope.row.vitalSigns.bloodSugar)">
                    {{ scope.row.vitalSigns.bloodSugar }}mmol/L
                  </span>
                </div>
              </div>
              <div v-else class="no-data">
                <el-icon><Warning /></el-icon>
                <span>暂无检测数据</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="检测时间" width="160" align="center">
            <template #default="scope">
              <div class="time-info" v-if="scope.row.checkTime">
                <el-icon class="time-icon"><Clock /></el-icon>
                <span>{{ formatDateTime(scope.row.checkTime) }}</span>
              </div>
              <div v-else class="no-time">
                <el-tag type="info" size="small">未检测</el-tag>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleCheck(scope.row)"
                  :icon="icons.Monitor"
                >
                  检测
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  @click="handleViewHistory(scope.row)"
                  :icon="icons.View"
                >
                  历史
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  @click="handleAlert(scope.row)"
                  :icon="icons.Bell"
                  v-if="scope.row.healthStatus === 'urgent'"
                >
                  预警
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
            v-for="elderly in tableData"
            :key="elderly.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
            class="card-col"
          >
            <div class="health-card" @click="handleCheck(elderly)">
              <div class="card-header">
                <div class="elderly-section">
                  <el-avatar :size="50" class="elderly-avatar">
                    <el-icon><User /></el-icon>
                  </el-avatar>
                  <div class="elderly-info">
                    <h4 class="elderly-name">{{ elderly.name }}</h4>
                    <span class="room-info">
                      <el-icon><House /></el-icon>
                      {{ elderly.roomId }}号房
                    </span>
                  </div>
                </div>
                <div class="health-status-badge">
                  <el-tag
                    :type="getHealthStatusType(elderly.healthStatus)"
                    effect="dark"
                    size="large"
                  >
                    {{ getHealthStatusText(elderly.healthStatus) }}
                  </el-tag>
                </div>
              </div>

              <div class="card-content">
                <div class="vital-signs-grid" v-if="elderly.vitalSigns">
                  <div class="vital-grid-item">
                    <div class="vital-icon">🌡️</div>
                    <div class="vital-info">
                      <span class="vital-label">体温</span>
                      <span class="vital-value">{{ elderly.vitalSigns.temperature }}°C</span>
                    </div>
                  </div>
                  <div class="vital-grid-item">
                    <div class="vital-icon">💓</div>
                    <div class="vital-info">
                      <span class="vital-label">血压</span>
                      <span class="vital-value">{{ elderly.vitalSigns.bloodPressure }}</span>
                    </div>
                  </div>
                  <div class="vital-grid-item">
                    <div class="vital-icon">❤️</div>
                    <div class="vital-info">
                      <span class="vital-label">心率</span>
                      <span class="vital-value">{{ elderly.vitalSigns.heartRate }}</span>
                    </div>
                  </div>
                  <div class="vital-grid-item" v-if="elderly.vitalSigns.bloodSugar">
                    <div class="vital-icon">🩸</div>
                    <div class="vital-info">
                      <span class="vital-label">血糖</span>
                      <span class="vital-value">{{ elderly.vitalSigns.bloodSugar }}</span>
                    </div>
                  </div>
                </div>
                <div v-else class="no-vital-data">
                  <el-icon size="40" color="#ccc"><Warning /></el-icon>
                  <p>暂无检测数据</p>
                </div>
              </div>

              <div class="card-footer">
                <div class="footer-info" v-if="elderly.checkTime">
                  <el-icon class="time-icon"><Clock /></el-icon>
                  <span class="check-time">{{ formatDateTime(elderly.checkTime) }}</span>
                </div>
                <div v-else class="footer-info">
                  <el-tag type="info" size="small">待检测</el-tag>
                </div>
                <div class="card-actions">
                  <el-button
                    type="primary"
                    size="small"
                    @click.stop="handleCheck(elderly)"
                    circle
                    :icon="icons.Monitor"
                  />
                  <el-button
                    type="success"
                    size="small"
                    @click.stop="handleViewHistory(elderly)"
                    circle
                    :icon="icons.View"
                  />
                </div>
              </div>
            </div>
          </el-col>
        </el-row>

        <!-- 空状态 -->
        <el-empty
          v-if="!loading && tableData.length === 0"
          description="暂无健康监测数据"
          :image-size="120"
        >
          <el-button type="primary" @click="resetSearch">刷新数据</el-button>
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

    <!-- 检测对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="健康体征检测"
      width="700px"
      class="check-dialog"
      :close-on-click-modal="false"
    >
      <div class="dialog-content">
        <!-- 老人信息 -->
        <div class="elderly-profile" v-if="currentRecord.name">
          <el-avatar :size="60" class="profile-avatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="profile-info">
            <h3>{{ currentRecord.name }}</h3>
            <p>{{ currentRecord.roomId }}号房</p>
          </div>
        </div>

        <el-form :model="form" :rules="formRules" ref="formRef" label-width="120px" class="check-form">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="体温(℃)" prop="temperature">
                <el-input-number
                  v-model="form.temperature"
                  :min="35"
                  :max="42"
                  :precision="1"
                  :step="0.1"
                  placeholder="36.5"
                  style="width: 100%"
                />
                <div class="input-hint">正常范围: 36.0-37.5°C</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="心率(次/分)" prop="heartRate">
                <el-input-number
                  v-model="form.heartRate"
                  :min="40"
                  :max="150"
                  placeholder="72"
                  style="width: 100%"
                />
                <div class="input-hint">正常范围: 60-100次/分</div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="收缩压(mmHg)" prop="systolicPressure">
                <el-input-number
                  v-model="form.systolicPressure"
                  :min="80"
                  :max="200"
                  placeholder="120"
                  style="width: 100%"
                />
                <div class="input-hint">正常范围: 90-140mmHg</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="舒张压(mmHg)" prop="diastolicPressure">
                <el-input-number
                  v-model="form.diastolicPressure"
                  :min="50"
                  :max="120"
                  placeholder="80"
                  style="width: 100%"
                />
                <div class="input-hint">正常范围: 60-90mmHg</div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="血糖(mmol/L)" prop="bloodSugar">
                <el-input-number
                  v-model="form.bloodSugar"
                  :min="3"
                  :max="20"
                  :precision="1"
                  :step="0.1"
                  placeholder="5.6"
                  style="width: 100%"
                />
                <div class="input-hint">正常范围: 3.9-6.1mmol/L</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="血氧饱和度(%)" prop="oxygenSaturation">
                <el-input-number
                  v-model="form.oxygenSaturation"
                  :min="80"
                  :max="100"
                  placeholder="98"
                  style="width: 100%"
                />
                <div class="input-hint">正常范围: 95-100%</div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="检测备注">
            <el-input
              v-model="form.remarks"
              type="textarea"
              :rows="3"
              placeholder="请输入检测备注信息..."
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            <el-icon><Check /></el-icon>
            提交检测
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 提交成功弹窗 -->
    <el-dialog
      v-model="successDialogVisible"
      title="提交成功"
      width="400px"
      :close-on-click-modal="false"
      :show-close="false"
      :close-on-press-escape="false"
    >
      <div style="text-align: center; padding: 20px 0;">
        <el-icon size="60" color="#67C23A" style="margin-bottom: 20px;">
          <CircleCheck />
        </el-icon>
        <p style="font-size: 18px; margin: 0;">检测信息提交成功</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Monitor,
  Search,
  Refresh,
  Download,
  User,
  House,
  Clock,
  List,
  Grid,
  View,
  Plus,
  ArrowUp,
  ArrowDown,
  Bell,
  Check,
  Warning,
  SuccessFilled,
  WarningFilled,
  CircleCloseFilled,
  DataAnalysis,
  TrendCharts
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'

// 将图标组件标记为非响应式
const icons = {
  Monitor: markRaw(Monitor),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Download: markRaw(Download),
  User: markRaw(User),
  House: markRaw(House),
  Clock: markRaw(Clock),
  List: markRaw(List),
  Grid: markRaw(Grid),
  View: markRaw(View),
  Plus: markRaw(Plus),
  ArrowUp: markRaw(ArrowUp),
  ArrowDown: markRaw(ArrowDown),
  Bell: markRaw(Bell),
  Check: markRaw(Check),
  Warning: markRaw(Warning),
  SuccessFilled: markRaw(SuccessFilled),
  WarningFilled: markRaw(WarningFilled),
  CircleCloseFilled: markRaw(CircleCloseFilled),
  DataAnalysis: markRaw(DataAnalysis),
  TrendCharts: markRaw(TrendCharts)
}

const router = useRouter()

// 页面状态
const viewMode = ref('table') // 'table' | 'card'
const searchExpanded = ref(true)
const submitLoading = ref(false)
const dateRange = ref([])

// 统计数据
const healthStats = ref({
  normal: 0,
  warning: 0,
  urgent: 0,
  total: 0
})

const todayStats = ref({
  completed: 0,
  pending: 0
})

// 搜索表单
const searchForm = reactive({
  name: '',
  roomId: '',
  healthStatus: '',
  startDate: '',
  endDate: ''
})

// 表格数据
const tableData = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 对话框
const dialogVisible = ref(false)
const successDialogVisible = ref(false)
const currentRecord = ref({})
const formRef = ref(null)
const form = reactive({
  temperature: '',
  systolicPressure: '',
  diastolicPressure: '',
  heartRate: '',
  bloodSugar: '',
  oxygenSaturation: '',
  remarks: ''
})

// 模拟健康监测数据
const mockHealthData = [
  {
    id: 1,
    name: '张奶奶',
    roomId: '101',
    healthStatus: 'normal',
    checkTime: '2024-01-15 09:30:00',
    vitalSigns: {
      temperature: 36.5,
      bloodPressure: '120/80',
      heartRate: 72,
      bloodSugar: 5.6,
      oxygenSaturation: 98
    },
    remarks: '各项指标正常，精神状态良好'
  },
  {
    id: 2,
    name: '王爷爷',
    roomId: '102',
    healthStatus: 'warning',
    checkTime: '2024-01-15 10:15:00',
    vitalSigns: {
      temperature: 37.2,
      bloodPressure: '150/95',
      heartRate: 88,
      bloodSugar: 7.8,
      oxygenSaturation: 96
    },
    remarks: '血压偏高，血糖略高，需要注意饮食'
  },
  {
    id: 3,
    name: '刘奶奶',
    roomId: '103',
    healthStatus: 'urgent',
    checkTime: '2024-01-15 11:00:00',
    vitalSigns: {
      temperature: 38.5,
      bloodPressure: '180/110',
      heartRate: 105,
      bloodSugar: 12.3,
      oxygenSaturation: 92
    },
    remarks: '发热，血压血糖严重超标，需要立即处理'
  },
  {
    id: 4,
    name: '孙爷爷',
    roomId: '104',
    healthStatus: 'normal',
    checkTime: '2024-01-15 08:45:00',
    vitalSigns: {
      temperature: 36.8,
      bloodPressure: '125/82',
      heartRate: 68,
      bloodSugar: 5.2,
      oxygenSaturation: 99
    },
    remarks: '身体状况良好，继续保持'
  },
  {
    id: 5,
    name: '马奶奶',
    roomId: '105',
    healthStatus: 'warning',
    checkTime: '2024-01-14 16:20:00',
    vitalSigns: {
      temperature: 36.3,
      bloodPressure: '140/88',
      heartRate: 78,
      bloodSugar: 8.1,
      oxygenSaturation: 97
    },
    remarks: '血糖控制需要加强，血压略高'
  },
  {
    id: 6,
    name: '李爷爷',
    roomId: '106',
    healthStatus: 'normal',
    checkTime: '2024-01-14 14:30:00',
    vitalSigns: {
      temperature: 36.6,
      bloodPressure: '118/75',
      heartRate: 65,
      bloodSugar: 4.9,
      oxygenSaturation: 98
    },
    remarks: '各项指标稳定，状态良好'
  },
  {
    id: 7,
    name: '赵奶奶',
    roomId: '107',
    healthStatus: null,
    checkTime: null,
    vitalSigns: null,
    remarks: '今日尚未检测'
  },
  {
    id: 8,
    name: '钱爷爷',
    roomId: '108',
    healthStatus: null,
    checkTime: null,
    vitalSigns: null,
    remarks: '今日尚未检测'
  }
]

// 表单验证规则
const formRules = {
  temperature: [
    { required: true, message: '请输入体温' },
    { type: 'number', min: 35, max: 42, message: '体温范围应在35-42°C之间' }
  ],
  heartRate: [
    { required: true, message: '请输入心率' },
    { type: 'number', min: 40, max: 150, message: '心率范围应在40-150次/分之间' }
  ],
  systolicPressure: [
    { required: true, message: '请输入收缩压' },
    { type: 'number', min: 80, max: 200, message: '收缩压范围应在80-200mmHg之间' }
  ],
  diastolicPressure: [
    { required: true, message: '请输入舒张压' },
    { type: 'number', min: 50, max: 120, message: '舒张压范围应在50-120mmHg之间' }
  ]
}

// 获取列表数据（使用模拟数据）
const getList = async () => {
  loading.value = true

  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    // 模拟数据筛选
    let filteredData = [...mockHealthData]

    // 按姓名筛选
    if (searchForm.name) {
      filteredData = filteredData.filter(item =>
        item.name.includes(searchForm.name)
      )
    }

    // 按房间号筛选
    if (searchForm.roomId) {
      filteredData = filteredData.filter(item =>
        item.roomId.includes(searchForm.roomId)
      )
    }

    // 按健康状态筛选
    if (searchForm.healthStatus) {
      filteredData = filteredData.filter(item =>
        item.healthStatus === searchForm.healthStatus
      )
    }

    // 按日期筛选
    if (searchForm.startDate) {
      filteredData = filteredData.filter(item =>
        !item.checkTime || new Date(item.checkTime) >= new Date(searchForm.startDate)
      )
    }

    if (searchForm.endDate) {
      filteredData = filteredData.filter(item =>
        !item.checkTime || new Date(item.checkTime) <= new Date(searchForm.endDate + ' 23:59:59')
      )
    }

    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    tableData.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length

    // 更新统计数据
    updateStats()

  } catch (error) {
    console.error('获取数据失败:', error)
    // 静默处理错误
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getList()
}

// 更新统计数据
const updateStats = () => {
  const allData = mockHealthData
  healthStats.value = {
    normal: allData.filter(item => item.healthStatus === 'normal').length,
    warning: allData.filter(item => item.healthStatus === 'warning').length,
    urgent: allData.filter(item => item.healthStatus === 'urgent').length,
    total: allData.length
  }

  const today = new Date().toDateString()
  todayStats.value = {
    completed: allData.filter(item =>
      item.checkTime && new Date(item.checkTime).toDateString() === today
    ).length,
    pending: allData.filter(item => !item.checkTime).length
  }
}

// 切换搜索展开状态
const toggleSearchExpand = () => {
  searchExpanded.value = !searchExpanded.value
}

// 处理日期变化
const handleDateChange = (dates) => {
  if (dates && dates.length === 2) {
    searchForm.startDate = dates[0]
    searchForm.endDate = dates[1]
  } else {
    searchForm.startDate = ''
    searchForm.endDate = ''
  }
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  dateRange.value = []
  currentPage.value = 1
  getList()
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

// 获取健康状态图标
const getHealthIcon = (status) => {
  const iconMap = {
    'normal': icons.SuccessFilled,
    'warning': icons.WarningFilled,
    'urgent': icons.CircleCloseFilled
  }
  return iconMap[status] || icons.Warning
}

// 获取健康状态样式类
const getHealthStatusClass = (status) => {
  const classMap = {
    'normal': 'health-normal',
    'warning': 'health-warning',
    'urgent': 'health-urgent'
  }
  return classMap[status] || 'health-unknown'
}

// 获取健康状态类型
const getHealthStatusType = (status) => {
  const typeMap = {
    'normal': 'success',
    'warning': 'warning',
    'urgent': 'danger'
  }
  return typeMap[status] || 'info'
}

// 获取健康状态文本
const getHealthStatusText = (status) => {
  const textMap = {
    'normal': '正常',
    'warning': '异常',
    'urgent': '紧急'
  }
  return textMap[status] || '未检测'
}

// 获取生命体征值的样式类
const getVitalClass = (type, value) => {
  if (!value) return 'vital-normal'

  const ranges = {
    temperature: { normal: [36.0, 37.5], warning: [37.5, 38.5] },
    heartRate: { normal: [60, 100], warning: [100, 120] },
    bloodSugar: { normal: [3.9, 6.1], warning: [6.1, 8.0] }
  }

  if (type === 'bloodPressure') {
    const [systolic, diastolic] = value.split('/').map(Number)
    if (systolic <= 140 && diastolic <= 90) return 'vital-normal'
    if (systolic <= 160 && diastolic <= 100) return 'vital-warning'
    return 'vital-danger'
  }

  const range = ranges[type]
  if (!range) return 'vital-normal'

  const numValue = parseFloat(value)
  if (numValue >= range.normal[0] && numValue <= range.normal[1]) return 'vital-normal'
  if (numValue >= range.warning[0] && numValue <= range.warning[1]) return 'vital-warning'
  return 'vital-danger'
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

// 批量检测
const handleBatchCheck = () => {
  ElMessage.info('批量检测功能演示：已为所有待检测老人安排检测任务')
}

// 导出健康报告
const exportHealthReport = () => {
  ElMessage.success('健康报告导出功能演示：报告已生成并下载')
}

// 处理预警
const handleAlert = (row) => {
  ElMessage.warning(`${row.name} 健康状况异常，已发送预警通知`)
}

// 打开检测对话框
const handleCheck = (row) => {
  currentRecord.value = row
  // 重置表单
  Object.assign(form, {
    temperature: '',
    systolicPressure: '',
    diastolicPressure: '',
    heartRate: '',
    bloodSugar: '',
    oxygenSaturation: '',
    remarks: ''
  })
  dialogVisible.value = true
}

// 查看历史记录
const handleViewHistory = (row) => {
  router.push({
    path: '/dashboard/health/records',
    query: { elderlyId: row.id }
  })
}

// 处理提交
const handleSubmit = async () => {
  // 表单验证
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch (error) {
    ElMessage.warning('请正确填写所有必填项')
    return
  }

  try {
    submitLoading.value = true

    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 构建血压值
    const bloodPressure = `${form.systolicPressure}/${form.diastolicPressure}`

    // 更新模拟数据
    const dataIndex = mockHealthData.findIndex(item => item.id === currentRecord.value.id)
    if (dataIndex !== -1) {
      mockHealthData[dataIndex] = {
        ...mockHealthData[dataIndex],
        healthStatus: determineHealthStatus({
          temperature: form.temperature,
          bloodPressure: bloodPressure,
          heartRate: form.heartRate,
          bloodSugar: form.bloodSugar,
          oxygenSaturation: form.oxygenSaturation
        }),
        checkTime: new Date().toISOString(),
        vitalSigns: {
          temperature: form.temperature,
          bloodPressure: bloodPressure,
          heartRate: form.heartRate,
          bloodSugar: form.bloodSugar,
          oxygenSaturation: form.oxygenSaturation
        },
        remarks: form.remarks || '检测完成'
      }
    }

    // 更新表格数据
    const tableIndex = tableData.value.findIndex(item => item.id === currentRecord.value.id)
    if (tableIndex !== -1) {
      tableData.value[tableIndex] = { ...mockHealthData[dataIndex] }
    }

    // 更新统计数据
    updateStats()

    ElMessage.success('健康检测数据提交成功')
    dialogVisible.value = false

    // 重置表单
    Object.assign(form, {
      temperature: '',
      systolicPressure: '',
      diastolicPressure: '',
      heartRate: '',
      bloodSugar: '',
      oxygenSaturation: '',
      remarks: ''
    })

  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败，请重试')
  } finally {
    submitLoading.value = false
  }
}

// 根据生命体征判断健康状态
const determineHealthStatus = (vitals) => {
  const { temperature, bloodPressure, heartRate, bloodSugar, oxygenSaturation } = vitals

  // 紧急情况判断
  if (temperature >= 38.5 || temperature <= 35.5) return 'urgent'
  if (heartRate >= 120 || heartRate <= 50) return 'urgent'
  if (oxygenSaturation <= 93) return 'urgent'
  if (bloodSugar >= 11.0 || bloodSugar <= 3.5) return 'urgent'

  const [systolic, diastolic] = bloodPressure.split('/').map(Number)
  if (systolic >= 180 || diastolic >= 110) return 'urgent'

  // 异常情况判断
  if (temperature >= 37.5 || temperature <= 36.0) return 'warning'
  if (heartRate >= 100 || heartRate <= 60) return 'warning'
  if (oxygenSaturation <= 95) return 'warning'
  if (bloodSugar >= 7.0 || bloodSugar <= 4.0) return 'warning'
  if (systolic >= 140 || diastolic >= 90) return 'warning'

  return 'normal'
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.health-monitor-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

// 页面头部样式
.page-header {
  margin-bottom: 20px;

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
      .health-stats {
        display: flex;
        gap: 16px;

        .stat-card {
          display: flex;
          align-items: center;
          padding: 16px 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          min-width: 120px;

          .stat-icon {
            margin-right: 12px;
            font-size: 24px;
          }

          .stat-content {
            .stat-number {
              font-size: 20px;
              font-weight: 600;
              line-height: 1;
            }

            .stat-label {
              font-size: 12px;
              color: #909399;
              margin-top: 4px;
            }
          }

          &.normal {
            .stat-icon { color: #67c23a; }
            .stat-number { color: #67c23a; }
          }

          &.warning {
            .stat-icon { color: #e6a23c; }
            .stat-number { color: #e6a23c; }
          }

          &.urgent {
            .stat-icon { color: #f56c6c; }
            .stat-number { color: #f56c6c; }
          }

          &.total {
            .stat-icon { color: #409eff; }
            .stat-number { color: #409eff; }
          }
        }
      }
    }
  }
}

// 快捷操作区域
.quick-actions {
  margin-bottom: 20px;

  .action-card {
    border: none;

    .action-content {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .action-left {
        display: flex;
        align-items: center;

        .action-icon {
          font-size: 32px;
          color: #409eff;
          margin-right: 16px;
        }

        .action-text {
          h4 {
            margin: 0 0 4px 0;
            font-size: 16px;
            color: #303133;
          }

          p {
            margin: 0;
            font-size: 14px;
            color: #909399;
          }
        }
      }

      .action-right {
        display: flex;
        gap: 12px;
      }
    }
  }
}

// 搜索卡片样式
.search-card {
  margin-bottom: 20px;
  border: none;

  .search-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;

      .search-icon {
        margin-right: 8px;
        color: #409eff;
      }
    }

    .expand-btn {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }

  .search-content {
    .search-form {
      .search-actions {
        display: flex;
        gap: 12px;
        justify-content: flex-start;
      }
    }
  }
}

// 搜索展开动画
.search-expand-enter-active,
.search-expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.search-expand-enter-from,
.search-expand-leave-to {
  opacity: 0;
  max-height: 0;
}

.search-expand-enter-to,
.search-expand-leave-from {
  opacity: 1;
  max-height: 300px;
}

// 选项样式
.option-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  .option-desc {
    font-size: 12px;
    color: #909399;
  }
}

// 监测卡片样式
.monitor-card {
  border: none;

  .monitor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .monitor-icon {
        color: #409eff;
        font-size: 18px;
      }

      .monitor-title {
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
.modern-table {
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

  .elderly-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .elderly-avatar {
      background: #f0f9ff;
      color: #409eff;
    }

    .elderly-details {
      .elderly-name {
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .room-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #909399;

        .room-icon {
          font-size: 12px;
        }
      }
    }
  }

  .health-status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;

    .health-icon {
      font-size: 20px;

      &.health-normal { color: #67c23a; }
      &.health-warning { color: #e6a23c; }
      &.health-urgent { color: #f56c6c; }
      &.health-unknown { color: #909399; }
    }
  }

  .vital-signs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;

    .vital-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;

      .vital-label {
        color: #909399;
        min-width: 32px;
      }

      .vital-value {
        font-weight: 600;

        &.vital-normal { color: #67c23a; }
        &.vital-warning { color: #e6a23c; }
        &.vital-danger { color: #f56c6c; }
      }
    }
  }

  .no-data {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #c0c4cc;
    font-size: 12px;
  }

  .time-info {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #606266;

    .time-icon {
      color: #909399;
    }
  }

  .no-time {
    display: flex;
    justify-content: center;
  }

  .action-buttons {
    display: flex;
    gap: 8px;
    justify-content: center;
  }
}

// 卡片视图样式
.card-view {
  .card-col {
    margin-bottom: 20px;
  }

  .health-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    cursor: pointer;
    height: 100%;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;

      .elderly-section {
        display: flex;
        align-items: center;
        gap: 12px;

        .elderly-avatar {
          background: #f0f9ff;
          color: #409eff;
        }

        .elderly-info {
          .elderly-name {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin: 0 0 4px 0;
          }

          .room-info {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            color: #909399;
          }
        }
      }
    }

    .card-content {
      margin-bottom: 16px;

      .vital-signs-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;

        .vital-grid-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px;
          background: #f8f9fa;
          border-radius: 8px;

          .vital-icon {
            font-size: 16px;
          }

          .vital-info {
            display: flex;
            flex-direction: column;

            .vital-label {
              font-size: 10px;
              color: #909399;
              line-height: 1;
            }

            .vital-value {
              font-size: 12px;
              font-weight: 600;
              color: #303133;
              margin-top: 2px;
            }
          }
        }
      }

      .no-vital-data {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
        color: #c0c4cc;

        p {
          margin: 8px 0 0 0;
          font-size: 12px;
        }
      }
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .footer-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #909399;

        .time-icon {
          font-size: 12px;
        }
      }

      .card-actions {
        display: flex;
        gap: 8px;
      }
    }
  }
}

// 分页样式
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding: 20px 0;
}

// 检测对话框样式
.check-dialog {
  .dialog-content {
    .elderly-profile {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border-radius: 12px;
      margin-bottom: 24px;

      .profile-avatar {
        background: white;
        color: #409eff;
        box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
      }

      .profile-info {
        h3 {
          margin: 0 0 4px 0;
          color: #303133;
          font-size: 18px;
        }

        p {
          margin: 0;
          color: #606266;
          font-size: 14px;
        }
      }
    }

    .check-form {
      .input-hint {
        font-size: 12px;
        color: #909399;
        margin-top: 4px;
        line-height: 1.2;
      }

      .el-form-item {
        margin-bottom: 20px;
      }

      .el-input-number {
        width: 100%;
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .health-stats {
    .stat-card {
      min-width: 100px;
      padding: 12px 16px;

      .stat-content {
        .stat-number {
          font-size: 18px;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .health-monitor-container {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;

      .header-right {
        width: 100%;

        .health-stats {
          justify-content: space-between;

          .stat-card {
            flex: 1;
            min-width: auto;
            padding: 12px;
          }
        }
      }
    }
  }

  .quick-actions {
    .action-content {
      flex-direction: column;
      gap: 16px;
      text-align: center;

      .action-right {
        justify-content: center;
      }
    }
  }

  .search-content {
    .search-form {
      .el-row {
        .el-col {
          margin-bottom: 12px;
        }
      }
    }
  }

  .vital-signs {
    grid-template-columns: 1fr !important;
  }

  .vital-signs-grid {
    grid-template-columns: 1fr !important;
  }
}
</style>