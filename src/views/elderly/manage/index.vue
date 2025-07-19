<template>
  <div class="elderly-manage-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><User /></el-icon>
            老人管理
          </h2>
          <p class="page-description">管理养老院内所有老人的基本信息和护理状态</p>
        </div>
        <div class="header-right">
          <div class="stats-cards">
            <div class="stat-card">
              <div class="stat-number">{{ totalStats.total }}</div>
              <div class="stat-label">总人数</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">{{ totalStats.inResident }}</div>
              <div class="stat-label">在住</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">{{ totalStats.needCare }}</div>
              <div class="stat-label">需护理</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <div class="search-header">
          <el-icon class="search-icon"><Search /></el-icon>
          <span>筛选查询</span>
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
      </template>

      <transition name="search-expand">
        <div v-show="searchExpanded" class="search-content">
          <el-form :inline="true" :model="queryParams" ref="queryForm" class="search-form">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="姓名">
                  <el-input
                    v-model="queryParams.name"
                    placeholder="请输入老人姓名"
                    clearable
                    @keyup.enter="handleQuery"
                    :prefix-icon="icons.User"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="房间号">
                  <el-input
                    v-model="queryParams.roomId"
                    placeholder="请输入房间号"
                    clearable
                    @keyup.enter="handleQuery"
                    :prefix-icon="icons.House"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="护理等级">
                  <el-select
                    v-model="queryParams.careLevel"
                    placeholder="请选择护理等级"
                    clearable
                    style="width: 100%"
                  >
                    <el-option label="轻度护理" :value="1">
                      <div class="option-item">
                        <el-tag type="success" size="small">轻度</el-tag>
                        <span class="option-desc">日常生活基本自理</span>
                      </div>
                    </el-option>
                    <el-option label="中度护理" :value="2">
                      <div class="option-item">
                        <el-tag type="warning" size="small">中度</el-tag>
                        <span class="option-desc">需要部分协助</span>
                      </div>
                    </el-option>
                    <el-option label="重度护理" :value="3">
                      <div class="option-item">
                        <el-tag type="danger" size="small">重度</el-tag>
                        <span class="option-desc">需要全面护理</span>
                      </div>
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="在住状态">
                  <el-select
                    v-model="queryParams.status"
                    placeholder="请选择在住状态"
                    clearable
                    style="width: 100%"
                  >
                    <el-option label="在住" :value="1">
                      <div class="option-item">
                        <el-tag type="success" size="small">在住</el-tag>
                        <span class="option-desc">正常居住中</span>
                      </div>
                    </el-option>
                    <el-option label="已退住" :value="0">
                      <div class="option-item">
                        <el-tag type="info" size="small">已退住</el-tag>
                        <span class="option-desc">已办理退住</span>
                      </div>
                    </el-option>
                  </el-select>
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
                  <el-button type="success" @click="exportData">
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

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><List /></el-icon>
            <span class="table-title">老人列表</span>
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
          :data="elderlyList"
          class="modern-table"
          style="width: 100%"
          :header-cell-style="{ background: '#fafafa', color: '#606266' }"
          empty-text="暂无数据"
        >
          <el-table-column label="序号" width="70" align="center">
            <template #default="scope">
              <div class="index-cell">
                {{ (queryParams.pageNum) * queryParams.pageSize + scope.$index + 1 }}
              </div>
            </template>
          </el-table-column>

          <el-table-column label="基本信息" min-width="200">
            <template #default="scope">
              <div class="user-info">
                <el-avatar
                  :size="40"
                  :src="scope.row.avatar"
                  class="user-avatar"
                >
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="user-details">
                  <div class="user-name">{{ scope.row.name }}</div>
                  <div class="user-meta">
                    <el-tag
                      :type="scope.row.gender === 1 ? 'primary' : 'danger'"
                      size="small"
                      effect="plain"
                    >
                      {{ scope.row.gender === 1 ? '男' : '女' }}
                    </el-tag>
                    <span class="age">{{ scope.row.age }}岁</span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="房间信息" width="120" align="center">
            <template #default="scope">
              <div class="room-info">
                <el-icon class="room-icon"><House /></el-icon>
                <span class="room-number">{{ scope.row.roomId }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="护理等级" width="120" align="center">
            <template #default="scope">
              <el-tag
                :type="careLevelType(scope.row.careLevel)"
                effect="dark"
                class="care-level-tag"
              >
                <el-icon class="tag-icon"><FirstAidKit /></el-icon>
                {{ careLevelText(scope.row.careLevel) }}
              </el-tag>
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
                <span class="health-text">{{ getHealthStatusText(scope.row.healthStatus) }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="在住状态" width="100" align="center">
            <template #default="scope">
              <el-tag
                :type="scope.row.status === 1 ? 'success' : 'info'"
                effect="dark"
                class="status-tag"
              >
                {{ scope.row.status === 1 ? '在住' : '已退住' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="入住时间" min-width="140" align="center">
            <template #default="scope">
              <div class="time-info">
                <el-icon class="time-icon"><Calendar /></el-icon>
                <span>{{ formatDate(scope.row.createTime) }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="180" align="center" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="small"
                  @click="viewProfile(scope.row)"
                  :icon="icons.View"
                >
                  档案
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  @click="showCareDialog(scope.row)"
                  :icon="icons.Plus"
                >
                  护理
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-show="viewMode === 'card'" class="card-view">
        <el-row :gutter="20" v-loading="loading">
          <el-col
            v-for="elderly in elderlyList"
            :key="elderly.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
            class="card-col"
          >
            <div class="elderly-card" @click="handleDetail(elderly)">
              <div class="card-header">
                <el-avatar :size="60" :src="elderly.avatar" class="elderly-avatar">
                  <el-icon size="30"><User /></el-icon>
                </el-avatar>
                <div class="card-status">
                  <el-tag
                    :type="elderly.status === 1 ? 'success' : 'info'"
                    size="small"
                    effect="dark"
                  >
                    {{ elderly.status === 1 ? '在住' : '已退住' }}
                  </el-tag>
                </div>
              </div>

              <div class="card-content">
                <h4 class="elderly-name">{{ elderly.name }}</h4>
                <div class="elderly-info">
                  <div class="info-item">
                    <el-icon class="info-icon"><User /></el-icon>
                    <span>{{ elderly.gender === 1 ? '男' : '女' }} · {{ elderly.age }}岁</span>
                  </div>
                  <div class="info-item">
                    <el-icon class="info-icon"><House /></el-icon>
                    <span>{{ elderly.roomId }}号房</span>
                  </div>
                  <div class="info-item">
                    <el-icon class="info-icon"><FirstAidKit /></el-icon>
                    <el-tag
                      :type="careLevelType(elderly.careLevel)"
                      size="small"
                      effect="plain"
                    >
                      {{ careLevelText(elderly.careLevel) }}护理
                    </el-tag>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div class="footer-info">
                  <el-icon class="time-icon"><Calendar /></el-icon>
                  <span class="check-in-time">{{ formatDate(elderly.createTime) }}</span>
                </div>
                <div class="card-actions">
                  <el-button
                    type="primary"
                    size="small"
                    @click.stop="viewProfile(elderly)"
                    circle
                    :icon="icons.View"
                  />
                  <el-button
                    type="success"
                    size="small"
                    @click.stop="showCareDialog(elderly)"
                    circle
                    :icon="icons.Plus"
                  />
                </div>
              </div>
            </div>
          </el-col>
        </el-row>

        <!-- 空状态 -->
        <el-empty
          v-if="!loading && elderlyList.length === 0"
          description="暂无老人信息"
          :image-size="120"
        >
          <el-button type="primary" @click="resetQuery">刷新数据</el-button>
        </el-empty>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="queryParams.pageSize"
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
      title="老人详细信息"
      width="800px"
      class="detail-dialog"
      :close-on-click-modal="false"
    >
      <div class="detail-content">
        <!-- 基本信息卡片 -->
        <el-card class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><User /></el-icon>
              <span>基本信息</span>
            </div>
          </template>

          <div class="detail-profile">
            <div class="profile-left">
              <el-avatar :size="80" :src="detailData.avatar" class="profile-avatar">
                <el-icon size="40"><User /></el-icon>
              </el-avatar>
              <div class="profile-status">
                <el-tag
                  :type="detailData.status === 1 ? 'success' : 'info'"
                  effect="dark"
                  size="large"
                >
                  {{ detailData.status === 1 ? '在住中' : '已退住' }}
                </el-tag>
              </div>
            </div>

            <div class="profile-right">
              <h3 class="profile-name">{{ detailData.name }}</h3>
              <div class="profile-tags">
                <el-tag
                  :type="detailData.gender === 1 ? 'primary' : 'danger'"
                  effect="plain"
                >
                  {{ detailData.gender === 1 ? '男性' : '女性' }}
                </el-tag>
                <el-tag type="info" effect="plain">{{ detailData.age }}岁</el-tag>
                <el-tag
                  :type="careLevelType(detailData.careLevel)"
                  effect="plain"
                >
                  {{ careLevelText(detailData.careLevel) }}护理
                </el-tag>
              </div>
            </div>
          </div>

          <el-descriptions :column="2" border class="detail-descriptions">
            <el-descriptions-item label="身份证号">
              <span class="id-card">{{ detailData.idCard }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              <span class="phone">{{ detailData.phone }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="房间号">
              <div class="room-info">
                <el-icon class="room-icon"><House /></el-icon>
                <span>{{ detailData.roomId }}号房</span>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="入住时间">
              <div class="time-info">
                <el-icon class="time-icon"><Calendar /></el-icon>
                <span>{{ formatDate(detailData.createTime) }}</span>
              </div>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 联系人信息 -->
        <el-card class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Phone /></el-icon>
              <span>紧急联系人</span>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="联系人姓名">
              {{ detailData.emergencyContact }}
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              <span class="emergency-phone">{{ detailData.emergencyPhone }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 健康状况 -->
        <el-card class="info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><FirstAidKit /></el-icon>
              <span>健康状况</span>
            </div>
          </template>

          <div class="health-content">
            <p class="health-description">{{ detailData.healthStatus || '暂无健康状况记录' }}</p>
            <div class="health-indicators">
              <div class="indicator-item">
                <span class="indicator-label">护理等级</span>
                <el-tag :type="careLevelType(detailData.careLevel)" effect="dark">
                  {{ careLevelText(detailData.careLevel) }}
                </el-tag>
              </div>
              <div class="indicator-item">
                <span class="indicator-label">最后更新</span>
                <span class="update-time">{{ formatDate(detailData.updateTime) }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button type="primary" @click="showCareDialog(detailData)">
            <el-icon><Plus /></el-icon>
            添加护理记录
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加护理记录弹窗 -->
    <el-dialog
      v-model="careDialogVisible"
      title="添加护理记录"
      width="500px"
    >
      <el-form
        ref="careFormRef"
        :model="careForm"
        :rules="careRules"
        label-width="100px"
      >
        <el-form-item label="护理类型" prop="careType">
          <el-select v-model="careForm.careType" placeholder="请选择护理类型">
            <el-option label="日常护理" :value="1" />
            <el-option label="医疗护理" :value="2" />
            <el-option label="特殊护理" :value="3" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="护理内容" prop="careContent">
          <el-input
            v-model="careForm.careContent"
            type="textarea"
            :rows="4"
            placeholder="请输入详细护理内容"
          />
        </el-form-item>
        
        <el-form-item label="护理时间" prop="careTime">
          <el-date-picker
            v-model="careForm.careTime"
            type="datetime"
            placeholder="选择护理时间"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="careForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="可选填备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="careDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCareForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAllElderly, caregiverList } from '@/data/elderlyData.js'
import { getElderlyList, getElderlyDetail, addCareRecord } from '@/api/elderly'
import {
  Search,
  Plus,
  Refresh,
  User,
  House,
  FirstAidKit,
  Calendar,
  Phone,
  List,
  Grid,
  View,
  Download,
  ArrowUp,
  ArrowDown,
  SuccessFilled,
  WarningFilled,
  CircleCloseFilled
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Search: markRaw(Search),
  Plus: markRaw(Plus),
  Refresh: markRaw(Refresh),
  User: markRaw(User),
  House: markRaw(House),
  FirstAidKit: markRaw(FirstAidKit),
  Calendar: markRaw(Calendar),
  Phone: markRaw(Phone),
  List: markRaw(List),
  Grid: markRaw(Grid),
  View: markRaw(View),
  Download: markRaw(Download),
  ArrowUp: markRaw(ArrowUp),
  ArrowDown: markRaw(ArrowDown),
  SuccessFilled: markRaw(SuccessFilled),
  WarningFilled: markRaw(WarningFilled),
  CircleCloseFilled: markRaw(CircleCloseFilled)
}

// 路由
const router = useRouter()

// 页面状态
const currentPage = ref(1)
const viewMode = ref('table') // 'table' | 'card'
const searchExpanded = ref(true)

// 统计数据
const totalStats = ref({
  total: 0,
  inResident: 0,
  needCare: 0
})

// 查询参数
const queryParams = ref({
  pageNum: 0,
  pageSize: 10,
  name: '',
  roomId: '',
  careLevel: '',
  status: ''
})

// 数据列表
const elderlyList = ref([])
const total = ref(0)
const loading = ref(false)

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref({})

// 护理记录弹窗
const careDialogVisible = ref(false)
const careFormRef = ref(null)
const careForm = reactive({
  elderlyId: '',
  careType: '',
  careContent: '',
  careTime: '',
  remarks: ''
})

// 护理表单验证规则
const careRules = {
  careType: [{ required: true, message: '请选择护理类型' }],
  careContent: [
    { required: true, message: '请输入护理内容' },
    { min: 10, message: '内容不能少于10个字符' }
  ],
  careTime: [{ required: true, message: '请选择护理时间' }]
}

// 模拟老人数据
const mockElderlyData = [
  {
    id: 1,
    name: '张奶奶',
    gender: 2,
    age: 78,
    roomId: '101',
    careLevel: 1,
    status: 1,
    idCard: '110101194501234567',
    phone: '13800138001',
    emergencyContact: '张小明',
    emergencyPhone: '13900139001',
    healthStatus: 'good',
    createTime: '2023-06-15 09:30:00',
    updateTime: '2024-01-15 10:00:00',
    avatar: ''
  },
  {
    id: 2,
    name: '王爷爷',
    gender: 1,
    age: 82,
    roomId: '102',
    careLevel: 2,
    status: 1,
    idCard: '110101194201234567',
    phone: '13800138002',
    emergencyContact: '王丽华',
    emergencyPhone: '13900139002',
    healthStatus: 'normal',
    createTime: '2023-07-20 14:20:00',
    updateTime: '2024-01-14 16:30:00',
    avatar: ''
  },
  {
    id: 3,
    name: '刘奶奶',
    gender: 2,
    age: 85,
    roomId: '103',
    careLevel: 3,
    status: 1,
    idCard: '110101193901234567',
    phone: '13800138003',
    emergencyContact: '刘建国',
    emergencyPhone: '13900139003',
    healthStatus: 'poor',
    createTime: '2023-05-10 11:15:00',
    updateTime: '2024-01-13 09:45:00',
    avatar: ''
  },
  {
    id: 4,
    name: '孙爷爷',
    gender: 1,
    age: 79,
    roomId: '104',
    careLevel: 1,
    status: 1,
    idCard: '110101194401234567',
    phone: '13800138004',
    emergencyContact: '孙美丽',
    emergencyPhone: '13900139004',
    healthStatus: 'good',
    createTime: '2023-08-05 16:40:00',
    updateTime: '2024-01-12 14:20:00',
    avatar: ''
  },
  {
    id: 5,
    name: '马奶奶',
    gender: 2,
    age: 76,
    roomId: '105',
    careLevel: 2,
    status: 1,
    idCard: '110101194801234567',
    phone: '13800138005',
    emergencyContact: '马志强',
    emergencyPhone: '13900139005',
    healthStatus: 'normal',
    createTime: '2023-09-12 08:25:00',
    updateTime: '2024-01-11 11:10:00',
    avatar: ''
  },
  {
    id: 6,
    name: '李爷爷',
    gender: 1,
    age: 81,
    roomId: '106',
    careLevel: 1,
    status: 1,
    idCard: '110101194301234567',
    phone: '13800138006',
    emergencyContact: '李红梅',
    emergencyPhone: '13900139006',
    healthStatus: 'good',
    createTime: '2023-04-18 13:50:00',
    updateTime: '2024-01-10 15:35:00',
    avatar: ''
  },
  {
    id: 7,
    name: '赵奶奶',
    gender: 2,
    age: 77,
    roomId: '107',
    careLevel: 2,
    status: 1,
    idCard: '110101194701234567',
    phone: '13800138007',
    emergencyContact: '赵大伟',
    emergencyPhone: '13900139007',
    healthStatus: 'normal',
    createTime: '2023-10-03 10:15:00',
    updateTime: '2024-01-09 12:25:00',
    avatar: ''
  },
  {
    id: 8,
    name: '钱爷爷',
    gender: 1,
    age: 84,
    roomId: '108',
    careLevel: 3,
    status: 1,
    idCard: '110101194001234567',
    phone: '13800138008',
    emergencyContact: '钱小芳',
    emergencyPhone: '13900139008',
    healthStatus: 'poor',
    createTime: '2023-03-28 15:30:00',
    updateTime: '2024-01-08 17:40:00',
    avatar: ''
  }
]

// 获取老人列表（使用模拟数据）
const getList = async () => {
  loading.value = true

  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    // 获取真实数据
    let filteredData = getAllElderly().map(elderly => ({
      id: elderly.id,
      name: elderly.name,
      gender: elderly.gender,
      age: elderly.age,
      roomId: elderly.roomNumber,
      bedNumber: elderly.bedNumber,
      careLevel: elderly.careLevel,
      status: elderly.status === 'active' ? 1 : 0,
      admissionDate: elderly.admissionDate,
      caregiverName: elderly.caregiverName,
      healthStatus: elderly.healthStatus,
      phone: elderly.phone,
      emergencyContact: elderly.emergencyContact,
      avatar: elderly.avatar
    }))

    // 按姓名筛选
    if (queryParams.value.name) {
      filteredData = filteredData.filter(item =>
        item.name.includes(queryParams.value.name)
      )
    }

    // 按房间号筛选
    if (queryParams.value.roomId) {
      filteredData = filteredData.filter(item =>
        item.roomId.includes(queryParams.value.roomId)
      )
    }

    // 按护理等级筛选
    if (queryParams.value.careLevel) {
      filteredData = filteredData.filter(item =>
        item.careLevel === queryParams.value.careLevel
      )
    }

    // 按在住状态筛选
    if (queryParams.value.status !== '') {
      filteredData = filteredData.filter(item =>
        item.status === queryParams.value.status
      )
    }

    // 分页处理
    const startIndex = (currentPage.value - 1) * queryParams.value.pageSize
    const endIndex = startIndex + queryParams.value.pageSize

    elderlyList.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length

    // 更新统计数据
    updateStats()

  } catch (error) {
    console.error('获取老人列表失败:', error)
    // 静默处理错误，不显示错误提示
    elderlyList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 更新统计数据
const updateStats = () => {
  totalStats.value = {
    total: total.value,
    inResident: elderlyList.value.filter(item => item.status === 1).length,
    needCare: elderlyList.value.filter(item => item.careLevel >= 2).length
  }
}

// 切换搜索展开状态
const toggleSearchExpand = () => {
  searchExpanded.value = !searchExpanded.value
}

// 导出数据
const exportData = () => {
  ElMessage.success('导出功能开发中...')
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

// 获取健康状态图标
const getHealthIcon = (status) => {
  const iconMap = {
    'good': icons.SuccessFilled,
    'normal': icons.WarningFilled,
    'poor': icons.CircleCloseFilled
  }
  return iconMap[status] || icons.WarningFilled
}

// 获取健康状态样式类
const getHealthStatusClass = (status) => {
  const classMap = {
    'good': 'health-good',
    'normal': 'health-normal',
    'poor': 'health-poor'
  }
  return classMap[status] || 'health-normal'
}

// 获取健康状态文本
const getHealthStatusText = (status) => {
  const textMap = {
    'good': '良好',
    'normal': '一般',
    'poor': '较差'
  }
  return textMap[status] || '一般'
}

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  queryParams.value.pageNum = 0
  getList()
}

// 重置操作
const resetQuery = () => {
  currentPage.value = 1
  queryParams.value = {
    pageNum: 0,
    pageSize: 10,
    name: '',
    roomId: '',
    careLevel: '',
    status: ''
  }
  getList()
}

// 分页操作
const handleSizeChange = (val) => {
  queryParams.value.pageSize = val
  currentPage.value = 1
  queryParams.value.pageNum = 0
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  queryParams.value.pageNum = val - 1
  getList()
}

// 显示详情（使用模拟数据）
const handleDetail = async (row) => {
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 300))

    // 从模拟数据中查找详情
    const detail = mockElderlyData.find(item => item.id === row.id)
    if (detail) {
      detailData.value = detail
      detailVisible.value = true
    } else {
      // 静默处理
      console.log('未找到老人详情数据')
    }
  } catch (error) {
    // 静默处理错误
    console.error('获取详情失败:', error)
  }
}

// 查看老人档案
const viewProfile = (row) => {
  router.push(`/dashboard/elderly/profile/${row.id}`)
}

// 显示护理弹窗
const showCareDialog = (row) => {
  careForm.elderlyId = row.id
  careDialogVisible.value = true
}

// 提交护理记录（模拟功能）
const submitCareForm = async () => {
  await careFormRef.value.validate()
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 800))

    ElMessage.success('护理记录添加成功（演示模式）')
    careDialogVisible.value = false
    resetCareForm()
  } catch (error) {
    // 静默处理错误
    console.error('添加护理记录失败:', error)
  }
}

// 护理等级相关方法
const getCareLevelType = (level) => {
  const types = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  }
  return types[level] || 'info'
}

const getCareLevelLabel = (level) => {
  const labels = {
    1: '轻度护理',
    2: '中度护理',
    3: '重度护理'
  }
  return labels[level] || '未知'
}

const careLevelText = (level) => {
  const map = {
    1: '轻度',
    2: '中度',
    3: '重度'
  }
  return map[level] || '未知'
}

const careLevelType = (level) => {
  const map = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  }
  return map[level] || 'info'
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';

.elderly-manage-container {
  padding: 0;
  background: var(--bg-light);
  min-height: calc(100vh - 140px);
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
    .stats-cards {
      display: flex;
      gap: 16px;

      .stat-card {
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

    .search-icon {
      margin-right: 8px;
      color: var(--primary-color);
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

// 表格卡片
.table-card {
  margin: 0 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  :deep(.el-card__header) {
    padding: 20px 24px;
    border-bottom: 1px solid var(--border-light);
  }

  :deep(.el-card__body) {
    padding: 24px;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .table-icon {
        color: var(--primary-color);
        font-size: 18px;
      }

      .table-title {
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

  .user-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .user-avatar {
      flex-shrink: 0;
      border: 2px solid var(--border-light);
    }

    .user-details {
      .user-name {
        font-size: 16px;
        font-weight: 500;
        color: var(--text-primary);
        margin-bottom: 4px;
      }

      .user-meta {
        display: flex;
        align-items: center;
        gap: 8px;

        .age {
          font-size: 12px;
          color: var(--text-secondary);
        }
      }
    }
  }

  .room-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    .room-icon {
      color: var(--primary-color);
    }

    .room-number {
      font-weight: 500;
      color: var(--text-primary);
    }
  }

  .care-level-tag {
    .tag-icon {
      margin-right: 4px;
    }
  }

  .health-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    .health-icon {
      font-size: 16px;

      &.health-good {
        color: var(--success-color);
      }

      &.health-normal {
        color: var(--warning-color);
      }

      &.health-poor {
        color: var(--danger-color);
      }
    }

    .health-text {
      font-size: 14px;
      color: var(--text-secondary);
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

  .elderly-card {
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

      .elderly-avatar {
        border: 3px solid var(--border-light);
      }

      .card-status {
        .el-tag {
          font-weight: 500;
        }
      }
    }

    .card-content {
      margin-bottom: 16px;

      .elderly-name {
        margin: 0 0 12px 0;
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
        text-align: center;
      }

      .elderly-info {
        .info-item {
          display: flex;
          align-items: center;
          margin-bottom: 8px;

          .info-icon {
            margin-right: 8px;
            color: var(--primary-color);
            font-size: 14px;
          }

          span {
            font-size: 14px;
            color: var(--text-secondary);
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

      .footer-info {
        display: flex;
        align-items: center;
        gap: 6px;

        .time-icon {
          color: var(--text-light);
          font-size: 14px;
        }

        .check-in-time {
          font-size: 12px;
          color: var(--text-light);
        }
      }

      .card-actions {
        display: flex;
        gap: 8px;
      }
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

        .profile-avatar {
          border: 3px solid var(--border-light);
          margin-bottom: 12px;
        }
      }

      .profile-right {
        flex: 1;

        .profile-name {
          margin: 0 0 12px 0;
          font-size: 24px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .profile-tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
      }
    }

    .detail-descriptions {
      :deep(.el-descriptions__label) {
        font-weight: 500;
        color: var(--text-primary);
      }

      .id-card, .phone, .emergency-phone {
        font-family: 'Courier New', monospace;
        font-weight: 500;
      }

      .room-info, .time-info {
        display: flex;
        align-items: center;
        gap: 6px;

        .room-icon, .time-icon {
          color: var(--primary-color);
        }
      }
    }

    .health-content {
      .health-description {
        margin: 0 0 16px 0;
        padding: 16px;
        background: var(--bg-light);
        border-radius: 8px;
        color: var(--text-secondary);
        line-height: 1.6;
      }

      .health-indicators {
        display: flex;
        gap: 24px;

        .indicator-item {
          .indicator-label {
            display: block;
            font-size: 12px;
            color: var(--text-light);
            margin-bottom: 4px;
          }

          .update-time {
            font-size: 14px;
            color: var(--text-secondary);
          }
        }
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
  .elderly-manage-container {
    .page-header {
      padding: 20px 16px;

      .header-content {
        flex-direction: column;
        gap: 20px;
        text-align: center;
      }

      .stats-cards {
        justify-content: center;
      }
    }

    .search-card, .table-card {
      margin: 0 16px 16px 16px;
    }

    .search-content {
      padding: 16px;

      .el-col {
        width: 100% !important;
        margin-bottom: 16px;
      }
    }

    .modern-table {
      .user-info {
        flex-direction: column;
        gap: 8px;
        text-align: center;
      }

      .action-buttons {
        flex-direction: column;
        gap: 4px;
      }
    }

    .card-view {
      padding: 16px;

      .card-col {
        width: 100% !important;
      }
    }
  }
}
</style>