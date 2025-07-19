<template>
  <div class="care-records-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><FirstAidKit /></el-icon>
            护理记录管理
          </h2>
          <p class="page-description">查看和管理所有老人的护理记录，追踪护理质量</p>
        </div>
        <div class="header-right">
          <div class="stats-overview">
            <div class="stat-item">
              <div class="stat-number">{{ totalStats.today }}</div>
              <div class="stat-label">今日护理</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ totalStats.thisWeek }}</div>
              <div class="stat-label">本周护理</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ totalStats.total }}</div>
              <div class="stat-label">总记录数</div>
            </div>
          </div>
        </div>
      </div>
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
          <el-form :inline="true" :model="queryParams" ref="queryForm" class="search-form">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="老人姓名">
                  <el-input
                    v-model="queryParams.elderlyName"
                    placeholder="请输入老人姓名"
                    clearable
                    @keyup.enter="handleQuery"
                    :prefix-icon="icons.User"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="护理类型">
                  <el-select
                    v-model="queryParams.careType"
                    placeholder="请选择护理类型"
                    clearable
                    style="width: 100%"
                  >
                    <el-option label="日常护理" :value="1">
                      <div class="option-item">
                        <el-tag type="info" size="small">日常</el-tag>
                        <span class="option-desc">基础生活护理</span>
                      </div>
                    </el-option>
                    <el-option label="医疗护理" :value="2">
                      <div class="option-item">
                        <el-tag type="warning" size="small">医疗</el-tag>
                        <span class="option-desc">医疗相关护理</span>
                      </div>
                    </el-option>
                    <el-option label="特殊护理" :value="3">
                      <div class="option-item">
                        <el-tag type="danger" size="small">特殊</el-tag>
                        <span class="option-desc">专业特殊护理</span>
                      </div>
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="护理人员">
                  <el-input
                    v-model="queryParams.caregiverName"
                    placeholder="请输入护理人员"
                    clearable
                    :prefix-icon="icons.UserFilled"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="护理时间">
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
                  <el-button type="primary" @click="handleQuery" :loading="loading">
                    <el-icon><component :is="icons.Search" /></el-icon>
                    查询
                  </el-button>
                  <el-button @click="resetQuery">
                    <el-icon><component :is="icons.Refresh" /></el-icon>
                    重置
                  </el-button>
                  <el-button type="success" @click="exportRecords">
                    <el-icon><component :is="icons.Download" /></el-icon>
                    导出
                  </el-button>
                  <el-button type="warning" @click="showAddDialog">
                    <el-icon><component :is="icons.Plus" /></el-icon>
                    添加记录
                  </el-button>
                </div>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </transition>
    </el-card>

    <!-- 视图切换和记录列表 -->
    <el-card class="records-card" shadow="never">
      <template #header>
        <div class="records-header">
          <div class="header-left">
            <el-icon class="records-icon"><List /></el-icon>
            <span class="records-title">护理记录</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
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

      <!-- 时间轴视图 -->
      <div v-show="viewMode === 'timeline'" class="timeline-view" v-loading="loading">
        <el-timeline class="care-timeline">
          <el-timeline-item
            v-for="record in recordList"
            :key="record.id"
            :timestamp="formatDateTime(record.careTime)"
            placement="top"
            :type="getTimelineType(record.careType)"
            :icon="getTimelineIcon(record.careType)"
            size="large"
          >
            <el-card class="timeline-card" @click="viewDetail(record)">
              <div class="timeline-content">
                <div class="content-header">
                  <div class="elderly-info">
                    <el-avatar :size="32" class="elderly-avatar">
                      <el-icon><User /></el-icon>
                    </el-avatar>
                    <div class="elderly-details">
                      <span class="elderly-name">{{ record.elderlyName }}</span>
                      <span class="room-number">{{ record.roomNumber }}号房</span>
                    </div>
                  </div>
                  <el-tag
                    :type="getCareTypeTag(record.careType)"
                    effect="dark"
                    size="small"
                  >
                    {{ getCareTypeLabel(record.careType) }}
                  </el-tag>
                </div>

                <div class="content-body">
                  <p class="care-content">{{ record.careContent }}</p>
                  <div class="care-meta">
                    <span class="caregiver">
                      <el-icon><UserFilled /></el-icon>
                      {{ record.caregiverName }}
                    </span>
                    <span class="duration" v-if="record.duration">
                      <el-icon><Timer /></el-icon>
                      {{ record.duration }}分钟
                    </span>
                  </div>
                </div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>

        <!-- 空状态 -->
        <el-empty
          v-if="!loading && recordList.length === 0"
          description="暂无护理记录"
          :image-size="120"
        >
          <el-button type="primary" @click="resetQuery">刷新数据</el-button>
        </el-empty>
      </div>

      <!-- 表格视图 -->
      <div v-show="viewMode === 'table'">
        <el-table
          v-loading="loading"
          :data="recordList"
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

          <el-table-column label="老人信息" min-width="180">
            <template #default="scope">
              <div class="elderly-info">
                <el-avatar :size="36" class="elderly-avatar">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="elderly-details">
                  <div class="elderly-name">{{ scope.row.elderlyName }}</div>
                  <div class="room-info">
                    <el-icon class="room-icon"><House /></el-icon>
                    <span>{{ scope.row.roomNumber }}号房</span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="护理类型" width="120" align="center">
            <template #default="scope">
              <el-tag
                :type="getCareTypeTag(scope.row.careType)"
                effect="dark"
                class="care-type-tag"
              >
                <el-icon class="tag-icon"><component :is="getCareTypeIcon(scope.row.careType)" /></el-icon>
                {{ getCareTypeLabel(scope.row.careType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="护理内容" min-width="200">
            <template #default="scope">
              <div class="care-content-cell">
                <p class="content-text">{{ scope.row.careContent }}</p>
                <div class="content-meta" v-if="scope.row.duration">
                  <el-tag size="small" type="info" effect="plain">
                    <el-icon><Timer /></el-icon>
                    {{ scope.row.duration }}分钟
                  </el-tag>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="护理人员" width="120" align="center">
            <template #default="scope">
              <div class="caregiver-info">
                <el-icon class="caregiver-icon"><UserFilled /></el-icon>
                <span>{{ scope.row.caregiverName }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="护理时间" width="160" align="center">
            <template #default="scope">
              <div class="time-info">
                <el-icon class="time-icon"><Clock /></el-icon>
                <span>{{ formatDateTime(scope.row.careTime) }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="small"
                  @click="viewDetail(scope.row)"
                  :icon="icons.View"
                >
                  详情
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
            v-for="record in recordList"
            :key="record.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
            class="card-col"
          >
            <div class="care-record-card" @click="viewDetail(record)">
              <div class="card-header">
                <div class="care-type-badge">
                  <el-icon class="type-icon">
                    <component :is="getCareTypeIcon(record.careType)" />
                  </el-icon>
                  <span class="type-text">{{ getCareTypeLabel(record.careType) }}</span>
                </div>
                <div class="card-time">
                  {{ formatTime(record.careTime) }}
                </div>
              </div>

              <div class="card-content">
                <div class="elderly-section">
                  <el-avatar :size="40" class="elderly-avatar">
                    <el-icon><User /></el-icon>
                  </el-avatar>
                  <div class="elderly-info">
                    <h4 class="elderly-name">{{ record.elderlyName }}</h4>
                    <span class="room-info">
                      <el-icon><House /></el-icon>
                      {{ record.roomNumber }}号房
                    </span>
                  </div>
                </div>

                <div class="care-section">
                  <p class="care-content">{{ record.careContent }}</p>
                  <div class="care-meta">
                    <span class="caregiver">
                      <el-icon><UserFilled /></el-icon>
                      {{ record.caregiverName }}
                    </span>
                    <span class="duration" v-if="record.duration">
                      <el-icon><Timer /></el-icon>
                      {{ record.duration }}分钟
                    </span>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <el-tag
                  :type="getCareTypeTag(record.careType)"
                  size="small"
                  effect="plain"
                >
                  {{ getCareTypeLabel(record.careType) }}
                </el-tag>
                <el-button
                  type="primary"
                  size="small"
                  @click.stop="viewDetail(record)"
                  circle
                  :icon="icons.View"
                />
              </div>
            </div>
          </el-col>
        </el-row>

        <!-- 空状态 -->
        <el-empty
          v-if="!loading && recordList.length === 0"
          description="暂无护理记录"
          :image-size="120"
        >
          <el-button type="primary" @click="resetQuery">刷新数据</el-button>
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

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="护理记录详情"
      width="800px"
      class="detail-dialog"
      :close-on-click-modal="false"
    >
      <div class="detail-content">
        <!-- 基本信息卡片 -->
        <el-card class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><FirstAidKit /></el-icon>
              <span>护理基本信息</span>
            </div>
          </template>

          <div class="detail-profile">
            <div class="profile-left">
              <el-avatar :size="60" class="elderly-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="care-type-badge">
                <el-tag
                  :type="getCareTypeTag(detailData.careType)"
                  effect="dark"
                  size="large"
                >
                  <el-icon class="tag-icon">
                    <component :is="getCareTypeIcon(detailData.careType)" />
                  </el-icon>
                  {{ getCareTypeLabel(detailData.careType) }}
                </el-tag>
              </div>
            </div>

            <div class="profile-right">
              <h3 class="elderly-name">{{ detailData.elderlyName }}</h3>
              <div class="basic-info">
                <div class="info-item">
                  <el-icon class="info-icon"><House /></el-icon>
                  <span>{{ detailData.roomNumber }}号房</span>
                </div>
                <div class="info-item">
                  <el-icon class="info-icon"><Clock /></el-icon>
                  <span>{{ formatDateTime(detailData.careTime) }}</span>
                </div>
                <div class="info-item">
                  <el-icon class="info-icon"><UserFilled /></el-icon>
                  <span>{{ detailData.caregiverName }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 护理内容 -->
        <el-card class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Document /></el-icon>
              <span>护理内容</span>
            </div>
          </template>

          <div class="care-content-detail">
            <p class="content-text">{{ detailData.careContent }}</p>
            <div class="content-meta" v-if="detailData.duration">
              <div class="meta-item">
                <span class="meta-label">护理时长</span>
                <el-tag type="info" effect="plain">
                  <el-icon><Timer /></el-icon>
                  {{ detailData.duration }}分钟
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 护理详情 -->
        <el-card
          v-if="detailData.careType !== 1 && detailData.details"
          class="info-card"
          shadow="never"
        >
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><List /></el-icon>
              <span>详细记录</span>
            </div>
          </template>

          <div class="care-details-content">
            <el-descriptions :column="2" border>
              <el-descriptions-item
                v-for="(value, key) in detailData.details"
                :key="key"
                :label="key"
              >
                {{ value }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>

        <!-- 备注信息 -->
        <el-card v-if="detailData.remarks" class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><ChatDotRound /></el-icon>
              <span>备注信息</span>
            </div>
          </template>

          <div class="remarks-content">
            <p class="remarks-text">{{ detailData.remarks }}</p>
          </div>
        </el-card>

        <!-- 时间信息 -->
        <el-card class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Calendar /></el-icon>
              <span>时间信息</span>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="护理时间">
              {{ formatDateTime(detailData.careTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="记录时间">
              {{ formatDateTime(detailData.createTime) }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button type="primary" @click="printRecord">
            <el-icon><Printer /></el-icon>
            打印记录
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加记录弹窗 -->
    <el-dialog
      v-model="addDialogVisible"
      title="添加护理记录"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="addFormRef"
        :model="addForm"
        :rules="addFormRules"
        label-width="100px"
      >
        <el-form-item label="老人姓名" prop="elderlyId">
          <el-select
            v-model="addForm.elderlyId"
            placeholder="请选择老人"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="elderly in elderlyOptions"
              :key="elderly.id"
              :label="`${elderly.name} (${elderly.roomNumber}号房)`"
              :value="elderly.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="护理类型" prop="careType">
          <el-select v-model="addForm.careType" placeholder="请选择护理类型" style="width: 100%">
            <el-option label="日常护理" :value="1" />
            <el-option label="医疗护理" :value="2" />
            <el-option label="特殊护理" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="护理时间" prop="careTime">
          <el-date-picker
            v-model="addForm.careTime"
            type="datetime"
            placeholder="选择护理时间"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="护理内容" prop="careContent">
          <el-input
            v-model="addForm.careContent"
            type="textarea"
            :rows="4"
            placeholder="请输入详细护理内容"
          />
        </el-form-item>

        <el-form-item label="护理时长" prop="duration">
          <el-input-number
            v-model="addForm.duration"
            :min="1"
            :max="480"
            placeholder="分钟"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="addForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="可选填备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAddForm" :loading="submitLoading">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw, computed } from 'vue'
import {
  Search,
  Refresh,
  Download,
  FirstAidKit,
  User,
  UserFilled,
  House,
  Clock,
  Timer,
  List,
  Grid,
  View,
  Plus,
  ArrowUp,
  ArrowDown,
  Calendar,
  Document,
  ChatDotRound,
  Printer,
  Star,
  Operation,
  Notification
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getCareRecords, getCareRecordDetail, exportCareRecords, addCareRecord, getElderlyOptions } from '@/api/care'

// 将图标组件标记为非响应式
const icons = {
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Download: markRaw(Download),
  FirstAidKit: markRaw(FirstAidKit),
  User: markRaw(User),
  UserFilled: markRaw(UserFilled),
  House: markRaw(House),
  Clock: markRaw(Clock),
  Timer: markRaw(Timer),
  List: markRaw(List),
  Grid: markRaw(Grid),
  View: markRaw(View),
  Plus: markRaw(Plus),
  ArrowUp: markRaw(ArrowUp),
  ArrowDown: markRaw(ArrowDown),
  Calendar: markRaw(Calendar),
  Document: markRaw(Document),
  ChatDotRound: markRaw(ChatDotRound),
  Printer: markRaw(Printer),
  Star: markRaw(Star),
  Operation: markRaw(Operation),
  Notification: markRaw(Notification)
}

// 页面状态
const viewMode = ref('timeline') // 'timeline' | 'table' | 'card'
const searchExpanded = ref(true)
const submitLoading = ref(false)

// 统计数据
const totalStats = ref({
  today: 0,
  thisWeek: 0,
  total: 0
})

// 查询参数
const queryParams = ref({
  page: 1,
  size: 10,
  careType: '',
  startDate: '',
  endDate: '',
  elderlyName: '',
  caregiverName: ''
})

const dateRange = ref([])

// 数据列表
const recordList = ref([])
const total = ref(0)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref({})

// 添加记录弹窗
const addDialogVisible = ref(false)
const addFormRef = ref(null)
const elderlyOptions = ref([])
const addForm = reactive({
  elderlyId: '',
  careType: '',
  careTime: '',
  careContent: '',
  duration: '',
  remarks: ''
})

// 表单验证规则
const addFormRules = {
  elderlyId: [{ required: true, message: '请选择老人' }],
  careType: [{ required: true, message: '请选择护理类型' }],
  careTime: [{ required: true, message: '请选择护理时间' }],
  careContent: [
    { required: true, message: '请输入护理内容' },
    { min: 10, message: '内容不能少于10个字符' }
  ]
}

// 模拟测试数据
const mockData = [
  {
    id: 1,
    elderlyName: '张奶奶',
    roomNumber: '101',
    careType: 1,
    careTime: '2024-01-15 09:30:00',
    caregiverName: '李护士',
    careContent: '协助老人洗漱，测量血压135/85mmHg，体温36.5°C，精神状态良好，食欲正常。',
    duration: 30,
    remarks: '老人配合度高，无异常情况',
    createTime: '2024-01-15 10:00:00',
    healthStatus: 'good'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    roomNumber: '102',
    careType: 2,
    careTime: '2024-01-15 14:00:00',
    caregiverName: '陈医生',
    careContent: '换药处理，伤口愈合良好，无感染迹象。给予抗生素治疗，叮嘱注意休息。',
    duration: 45,
    remarks: '伤口恢复情况良好，继续观察',
    createTime: '2024-01-15 14:30:00',
    healthStatus: 'normal',
    details: {
      '血压': '140/90mmHg',
      '体温': '36.8°C',
      '伤口状态': '愈合良好',
      '用药情况': '头孢克肟 0.5g bid'
    }
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    roomNumber: '103',
    careType: 3,
    careTime: '2024-01-15 16:30:00',
    caregiverName: '赵护士',
    careContent: '特殊护理：协助翻身，预防褥疮，按摩受压部位，更换尿垫。',
    duration: 60,
    remarks: '需要加强皮肤护理，定时翻身',
    createTime: '2024-01-15 17:00:00',
    healthStatus: 'poor',
    details: {
      '翻身次数': '每2小时一次',
      '皮肤状态': '无破损',
      '营养状况': '需要加强',
      '活动能力': '卧床'
    }
  },
  {
    id: 4,
    elderlyName: '孙爷爷',
    roomNumber: '104',
    careType: 1,
    careTime: '2024-01-14 08:00:00',
    caregiverName: '吴护士',
    careContent: '晨间护理，协助穿衣洗漱，测量生命体征，血压正常，心率稳定。',
    duration: 25,
    remarks: '老人情绪稳定，配合护理',
    createTime: '2024-01-14 08:30:00',
    healthStatus: 'good'
  },
  {
    id: 5,
    elderlyName: '马奶奶',
    roomNumber: '105',
    careType: 2,
    careTime: '2024-01-14 11:00:00',
    caregiverName: '周医生',
    careContent: '糖尿病护理，血糖监测7.2mmol/L，注射胰岛素8单位，饮食指导。',
    duration: 40,
    remarks: '血糖控制良好，继续监测',
    createTime: '2024-01-14 11:30:00',
    healthStatus: 'normal',
    details: {
      '血糖': '7.2mmol/L',
      '胰岛素': '8单位',
      '血压': '130/80mmHg',
      '饮食': '糖尿病饮食'
    }
  },
  {
    id: 6,
    elderlyName: '李爷爷',
    roomNumber: '106',
    careType: 1,
    careTime: '2024-01-13 19:00:00',
    caregiverName: '钱护士',
    careContent: '晚间护理，协助洗脚，整理床铺，检查房间安全，确保老人舒适入睡。',
    duration: 20,
    remarks: '老人睡眠质量良好',
    createTime: '2024-01-13 19:30:00',
    healthStatus: 'good'
  }
]

// 模拟老人选项数据
const mockElderlyOptions = [
  { id: 1, name: '张奶奶', roomNumber: '101' },
  { id: 2, name: '王爷爷', roomNumber: '102' },
  { id: 3, name: '刘奶奶', roomNumber: '103' },
  { id: 4, name: '孙爷爷', roomNumber: '104' },
  { id: 5, name: '马奶奶', roomNumber: '105' },
  { id: 6, name: '李爷爷', roomNumber: '106' },
  { id: 7, name: '赵奶奶', roomNumber: '107' },
  { id: 8, name: '钱爷爷', roomNumber: '108' }
]

// 获取护理记录列表（使用模拟数据）
const getList = async () => {
  if (loading.value) return
  loading.value = true

  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    // 验证日期参数
    if (queryParams.value.startDate && queryParams.value.endDate) {
      const start = new Date(queryParams.value.startDate)
      const end = new Date(queryParams.value.endDate)
      if (start > end) {
        ElMessage.warning('开始日期不能大于结束日期')
        return
      }
    }

    // 模拟数据筛选
    let filteredData = [...mockData]

    // 按老人姓名筛选
    if (queryParams.value.elderlyName) {
      filteredData = filteredData.filter(item =>
        item.elderlyName.includes(queryParams.value.elderlyName)
      )
    }

    // 按护理类型筛选
    if (queryParams.value.careType) {
      filteredData = filteredData.filter(item =>
        item.careType === queryParams.value.careType
      )
    }

    // 按护理人员筛选
    if (queryParams.value.caregiverName) {
      filteredData = filteredData.filter(item =>
        item.caregiverName.includes(queryParams.value.caregiverName)
      )
    }

    // 按日期筛选
    if (queryParams.value.startDate) {
      filteredData = filteredData.filter(item =>
        new Date(item.careTime) >= new Date(queryParams.value.startDate)
      )
    }

    if (queryParams.value.endDate) {
      filteredData = filteredData.filter(item =>
        new Date(item.careTime) <= new Date(queryParams.value.endDate + ' 23:59:59')
      )
    }

    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    recordList.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length

    // 更新统计数据
    updateStats()

  } catch (error) {
    console.error('获取护理记录失败:', error)
    // 静默处理错误，不显示错误提示
    recordList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 更新统计数据
const updateStats = () => {
  const today = new Date().toDateString()
  const thisWeek = getWeekStart(new Date())

  totalStats.value = {
    today: recordList.value.filter(item =>
      new Date(item.careTime).toDateString() === today
    ).length,
    thisWeek: recordList.value.filter(item =>
      new Date(item.careTime) >= thisWeek
    ).length,
    total: total.value
  }
}

// 获取本周开始日期
const getWeekStart = (date) => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.setDate(diff))
}

// 切换搜索展开状态
const toggleSearchExpand = () => {
  searchExpanded.value = !searchExpanded.value
}

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 格式化时间
const formatTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取护理类型图标
const getCareTypeIcon = (type) => {
  const iconMap = {
    1: icons.Star,        // 日常护理 - 星星图标
    2: icons.Operation,   // 医疗护理 - 手术图标
    3: icons.Notification // 特殊护理 - 通知图标
  }
  return iconMap[type] || icons.FirstAidKit
}

// 获取时间轴类型
const getTimelineType = (careType) => {
  const typeMap = {
    1: 'primary',
    2: 'warning',
    3: 'danger'
  }
  return typeMap[careType] || 'primary'
}

// 获取时间轴图标
const getTimelineIcon = (careType) => {
  return getCareTypeIcon(careType)
}

// 护理类型相关方法
const getCareTypeTag = (type) => {
  const tags = {
    1: 'info',
    2: 'warning',
    3: 'danger'
  }
  return tags[type] || 'info'
}

const getCareTypeLabel = (type) => {
  const labels = {
    1: '日常护理',
    2: '医疗护理',
    3: '特殊护理'
  }
  return labels[type] || '未知'
}

// 日期范围变化
const handleDateChange = (val) => {
  if (val) {
    queryParams.value.startDate = val[0]
    queryParams.value.endDate = val[1]
  } else {
    queryParams.value.startDate = ''
    queryParams.value.endDate = ''
  }
}

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  getList()
}

// 重置操作
const resetQuery = () => {
  dateRange.value = []
  currentPage.value = 1
  queryParams.value = {
    page: 1,
    size: 10,
    careType: '',
    startDate: '',
    endDate: '',
    elderlyName: '',
    caregiverName: ''
  }
  pageSize.value = 10
  getList()
}

// 分页操作
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

// 查看详情（使用模拟数据）
const viewDetail = async (row) => {
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 300))

    // 从模拟数据中查找详情
    const detail = mockData.find(item => item.id === row.id)
    if (detail) {
      detailData.value = detail
      detailVisible.value = true
    } else {
      // 静默处理，不显示错误
      console.log('未找到详情数据')
    }
  } catch (error) {
    // 静默处理错误
    console.error('获取详情失败:', error)
  }
}

// 导出记录（模拟功能）
const exportRecords = async () => {
  try {
    // 模拟导出延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('导出功能演示：已生成护理记录报表')
  } catch (error) {
    // 静默处理
    console.error('导出失败:', error)
  }
}

// 打印记录（模拟功能）
const printRecord = () => {
  ElMessage.success('打印功能演示：护理记录已发送到打印机')
}

// 显示添加弹窗（使用模拟数据）
const showAddDialog = async () => {
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 200))

    // 使用模拟老人选项数据
    elderlyOptions.value = mockElderlyOptions
    addDialogVisible.value = true
  } catch (error) {
    // 静默处理
    console.error('获取老人列表失败:', error)
  }
}

// 提交添加表单（模拟功能）
const submitAddForm = async () => {
  await addFormRef.value.validate()
  submitLoading.value = true
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 模拟添加成功
    ElMessage.success('添加护理记录成功（演示模式）')
    addDialogVisible.value = false
    resetAddForm()

    // 添加到模拟数据中（可选）
    const newRecord = {
      id: mockData.length + 1,
      elderlyName: elderlyOptions.value.find(e => e.id === addForm.elderlyId)?.name || '未知',
      roomNumber: elderlyOptions.value.find(e => e.id === addForm.elderlyId)?.roomNumber || '000',
      careType: addForm.careType,
      careTime: addForm.careTime,
      caregiverName: '当前用户',
      careContent: addForm.careContent,
      duration: addForm.duration,
      remarks: addForm.remarks,
      createTime: new Date().toISOString(),
      healthStatus: 'good'
    }
    mockData.unshift(newRecord)

    getList()
  } catch (error) {
    // 静默处理
    console.error('添加护理记录失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 重置添加表单
const resetAddForm = () => {
  Object.assign(addForm, {
    elderlyId: '',
    careType: '',
    careTime: '',
    careContent: '',
    duration: '',
    remarks: ''
  })
  addFormRef.value?.resetFields()
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';

.care-records-container {
  padding: 0;
  background: var(--bg-light);
  min-height: calc(100vh - 140px);
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  padding: 32px 24px;
  margin-bottom: 24px;
  border-radius: 0 0 16px 16px;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
  }

  .header-left {
    .page-title {
      display: flex;
      align-items: center;
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 600;

      .title-icon {
        margin-right: 12px;
        font-size: 32px;
      }
    }

    .page-description {
      margin: 0;
      opacity: 0.9;
      font-size: 16px;
    }
  }

  .header-right {
    .stats-overview {
      display: flex;
      gap: 16px;

      .stat-item {
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(10px);
        border-radius: 12px;
        padding: 20px;
        text-align: center;
        min-width: 80px;

        .stat-number {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 14px;
          opacity: 0.9;
        }
      }
    }
  }
}

// 搜索卡片
.search-card {
  margin: 0 24px 24px 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  :deep(.el-card__header) {
    padding: 16px 24px;
    border-bottom: 1px solid var(--border-light);
  }

  :deep(.el-card__body) {
    padding: 0;
  }

  .search-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .header-left {
      display: flex;
      align-items: center;

      .search-icon {
        margin-right: 8px;
        color: var(--primary-color);
      }
    }

    .expand-btn {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }

  .search-content {
    padding: 24px;
  }

  .search-form {
    .el-form-item {
      margin-bottom: 16px;
    }

    .option-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;

      .option-desc {
        font-size: 12px;
        color: var(--text-light);
        margin-left: 8px;
      }
    }
  }

  .search-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    padding-top: 16px;
    border-top: 1px solid var(--border-light);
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
  max-height: 0;
  opacity: 0;
}

.search-expand-enter-to,
.search-expand-leave-from {
  max-height: 300px;
  opacity: 1;
}

// 记录卡片
.records-card {
  margin: 0 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  :deep(.el-card__header) {
    padding: 20px 24px;
    border-bottom: 1px solid var(--border-light);
  }

  :deep(.el-card__body) {
    padding: 0;
  }

  .records-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .records-icon {
        color: var(--primary-color);
        font-size: 18px;
      }

      .records-title {
        font-size: 16px;
        font-weight: 500;
        color: var(--text-primary);
      }

      .total-tag {
        font-size: 12px;
      }
    }

    .header-right {
      .view-toggle {
        .el-button {
          padding: 8px 12px;

          .el-icon {
            margin-right: 4px;
          }
        }
      }
    }
  }
}

// 时间轴视图
.timeline-view {
  padding: 24px;

  .care-timeline {
    :deep(.el-timeline-item__timestamp) {
      font-size: 12px;
      color: var(--text-secondary);
      font-weight: 500;
    }

    :deep(.el-timeline-item__node) {
      width: 16px;
      height: 16px;
    }

    :deep(.el-timeline-item__wrapper) {
      padding-left: 32px;
    }
  }

  .timeline-card {
    margin-bottom: 16px;
    border-radius: 12px;
    border: 1px solid var(--border-light);
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      border-color: var(--primary-color);
    }

    :deep(.el-card__body) {
      padding: 16px;
    }
  }

  .timeline-content {
    .content-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .elderly-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .elderly-avatar {
          border: 2px solid var(--border-light);
        }

        .elderly-details {
          .elderly-name {
            font-size: 16px;
            font-weight: 500;
            color: var(--text-primary);
            display: block;
          }

          .room-number {
            font-size: 12px;
            color: var(--text-secondary);
          }
        }
      }
    }

    .content-body {
      .care-content {
        margin: 0 0 12px 0;
        color: var(--text-primary);
        line-height: 1.6;
      }

      .care-meta {
        display: flex;
        gap: 16px;

        .caregiver, .duration {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: var(--text-secondary);

          .el-icon {
            font-size: 14px;
          }
        }
      }
    }
  }
}

// 现代化表格
.modern-table {
  :deep(.el-table__header) {
    th {
      background: #fafafa !important;
      color: var(--text-primary);
      font-weight: 500;
      border-bottom: 2px solid var(--border-light);
    }
  }

  :deep(.el-table__body) {
    tr {
      transition: all 0.3s ease;

      &:hover {
        background: var(--bg-light) !important;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }
    }

    td {
      border-bottom: 1px solid var(--border-light);
      padding: 16px 12px;
    }
  }

  .index-cell {
    width: 32px;
    height: 32px;
    background: var(--primary-color);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 500;
    margin: 0 auto;
  }

  .elderly-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .elderly-avatar {
      flex-shrink: 0;
      border: 2px solid var(--border-light);
    }

    .elderly-details {
      .elderly-name {
        font-size: 16px;
        font-weight: 500;
        color: var(--text-primary);
        margin-bottom: 4px;
      }

      .room-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: var(--text-secondary);

        .room-icon {
          color: var(--primary-color);
        }
      }
    }
  }

  .care-type-tag {
    .tag-icon {
      margin-right: 4px;
    }
  }

  .care-content-cell {
    .content-text {
      margin: 0 0 8px 0;
      color: var(--text-primary);
      line-height: 1.5;
    }

    .content-meta {
      .el-tag {
        .el-icon {
          margin-right: 4px;
        }
      }
    }
  }

  .caregiver-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    .caregiver-icon {
      color: var(--primary-color);
    }
  }

  .time-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    .time-icon {
      color: var(--text-light);
    }
  }

  .action-buttons {
    display: flex;
    gap: 8px;
    justify-content: center;
  }
}

// 卡片视图
.card-view {
  padding: 24px;

  .card-col {
    margin-bottom: 20px;
  }

  .care-record-card {
    background: white;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    cursor: pointer;
    border: 2px solid transparent;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      border-color: var(--primary-color);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      .care-type-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        background: var(--bg-light);
        border-radius: 20px;

        .type-icon {
          color: var(--primary-color);
        }

        .type-text {
          font-size: 12px;
          font-weight: 500;
          color: var(--text-primary);
        }
      }

      .card-time {
        font-size: 12px;
        color: var(--text-light);
      }
    }

    .card-content {
      .elderly-section {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;

        .elderly-avatar {
          border: 2px solid var(--border-light);
        }

        .elderly-info {
          .elderly-name {
            margin: 0 0 4px 0;
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
          }

          .room-info {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            color: var(--text-secondary);

            .el-icon {
              color: var(--primary-color);
            }
          }
        }
      }

      .care-section {
        .care-content {
          margin: 0 0 12px 0;
          color: var(--text-primary);
          line-height: 1.6;
          font-size: 14px;
        }

        .care-meta {
          display: flex;
          gap: 12px;

          .caregiver, .duration {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            color: var(--text-secondary);

            .el-icon {
              font-size: 14px;
            }
          }
        }
      }
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid var(--border-light);
    }
  }
}

// 分页容器
.pagination-container {
  padding: 24px;
  display: flex;
  justify-content: center;
  border-top: 1px solid var(--border-light);
  background: var(--bg-secondary);
}

// 详情弹窗
.detail-dialog {
  :deep(.el-dialog__header) {
    padding: 24px 24px 0 24px;
    border-bottom: none;
  }

  :deep(.el-dialog__body) {
    padding: 0 24px;
  }

  :deep(.el-dialog__footer) {
    padding: 0 24px 24px 24px;
    border-top: 1px solid var(--border-light);
  }

  .detail-content {
    .info-card {
      margin-bottom: 20px;
      border-radius: 12px;
      border: 1px solid var(--border-light);

      :deep(.el-card__header) {
        padding: 16px 20px;
        background: var(--bg-light);
        border-bottom: 1px solid var(--border-light);

        .card-header {
          display: flex;
          align-items: center;

          .header-icon {
            margin-right: 8px;
            color: var(--primary-color);
            font-size: 18px;
          }

          span {
            font-size: 16px;
            font-weight: 500;
            color: var(--text-primary);
          }
        }
      }

      :deep(.el-card__body) {
        padding: 20px;
      }
    }

    .detail-profile {
      display: flex;
      align-items: center;
      margin-bottom: 24px;

      .profile-left {
        margin-right: 20px;
        text-align: center;

        .elderly-avatar {
          border: 3px solid var(--border-light);
          margin-bottom: 12px;
        }

        .care-type-badge {
          .tag-icon {
            margin-right: 4px;
          }
        }
      }

      .profile-right {
        flex: 1;

        .elderly-name {
          margin: 0 0 12px 0;
          font-size: 24px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .basic-info {
          display: flex;
          flex-direction: column;
          gap: 8px;

          .info-item {
            display: flex;
            align-items: center;
            gap: 8px;

            .info-icon {
              color: var(--primary-color);
              font-size: 16px;
            }

            span {
              color: var(--text-secondary);
              font-size: 14px;
            }
          }
        }
      }
    }

    .care-content-detail {
      .content-text {
        margin: 0 0 16px 0;
        padding: 16px;
        background: var(--bg-light);
        border-radius: 8px;
        color: var(--text-primary);
        line-height: 1.6;
      }

      .content-meta {
        .meta-item {
          display: flex;
          align-items: center;
          justify-content: space-between;

          .meta-label {
            font-size: 14px;
            color: var(--text-secondary);
          }

          .el-tag {
            .el-icon {
              margin-right: 4px;
            }
          }
        }
      }
    }

    .care-details-content {
      :deep(.el-descriptions__label) {
        font-weight: 500;
        color: var(--text-primary);
      }
    }

    .remarks-content {
      .remarks-text {
        margin: 0;
        padding: 16px;
        background: var(--bg-light);
        border-radius: 8px;
        color: var(--text-secondary);
        line-height: 1.6;
        font-style: italic;
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding-top: 20px;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .care-records-container {
    .page-header {
      padding: 20px 16px;

      .header-content {
        flex-direction: column;
        gap: 20px;
        text-align: center;
      }

      .stats-overview {
        justify-content: center;
      }
    }

    .search-card, .records-card {
      margin: 0 16px 16px 16px;
    }

    .search-content {
      padding: 16px;

      .el-col {
        width: 100% !important;
        margin-bottom: 16px;
      }
    }

    .timeline-view, .card-view {
      padding: 16px;

      .card-col {
        width: 100% !important;
      }
    }

    .modern-table {
      .elderly-info {
        flex-direction: column;
        gap: 8px;
        text-align: center;
      }

      .action-buttons {
        flex-direction: column;
        gap: 4px;
      }
    }

    .detail-profile {
      flex-direction: column;
      text-align: center;

      .profile-left {
        margin-right: 0;
        margin-bottom: 16px;
      }

      .basic-info {
        align-items: center;
      }
    }
  }
}
</style>