<template>
  <div class="caregiver-assignment">
    <!-- 已选房间信息 -->
    <el-card class="selected-room-info" shadow="never">
      <div class="room-summary">
        <div class="room-info">
          <el-icon class="room-icon"><House /></el-icon>
          <div class="room-details">
            <h4>已选择房间：{{ selectedRoom.roomNumber }}号房</h4>
            <p>{{ selectedRoom.floor }}楼 · {{ getRoomTypeText(selectedRoom.roomType) }} · {{ selectedRoom.orientation }}向</p>
          </div>
        </div>
        <el-button type="text" @click="changeRoom">更换房间</el-button>
      </div>
    </el-card>

    <!-- 护工搜索 -->
    <el-card class="caregiver-search" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Search /></el-icon>
          <span class="header-title">搜索护工</span>
        </div>
      </template>
      <el-input 
        v-model="searchKeyword" 
        placeholder="搜索护工姓名、工号或专业特长"
        @input="searchCaregivers"
        clearable
        size="large"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </el-card>

    <!-- 推荐护工 -->
    <el-card class="recommended-caregivers" shadow="never" v-if="!searchKeyword && recommendedCaregivers.length > 0">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Star /></el-icon>
          <span class="header-title">为您推荐的护工</span>
          <el-tooltip content="基于楼层匹配度、工作负荷、专业匹配度综合评估" placement="top">
            <el-icon class="help-icon"><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col v-for="caregiver in recommendedCaregivers" :key="caregiver.id" :span="8">
          <div 
            class="caregiver-card recommended" 
            :class="{ selected: selectedCaregiver?.id === caregiver.id }"
            @click="selectCaregiver(caregiver)"
          >
            <div class="caregiver-header">
              <el-avatar :size="50" class="caregiver-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="caregiver-basic">
                <h4 class="caregiver-name">{{ caregiver.name }}</h4>
                <p class="caregiver-id">工号：{{ caregiver.employeeId }}</p>
              </div>
              <el-tag class="recommend-tag" type="success" size="small">推荐</el-tag>
            </div>
            
            <div class="caregiver-info">
              <div class="info-section">
                <div class="section-title">专业信息</div>
                <div class="info-item">
                  <span class="info-label">工作年限：</span>
                  <span class="info-value">{{ caregiver.workYears }}年</span>
                </div>
                <div class="info-item">
                  <span class="info-label">专业特长：</span>
                  <span class="info-value">{{ caregiver.specialties.join('、') }}</span>
                </div>
              </div>
              
              <div class="info-section">
                <div class="section-title">工作负荷</div>
                <div class="workload-info">
                  <div class="workload-item">
                    <span class="workload-label">负责老人：</span>
                    <span class="workload-value">{{ caregiver.currentElderlyCount }}/{{ caregiver.maxCapacity }}人</span>
                  </div>
                  <el-progress 
                    :percentage="Math.round((caregiver.currentElderlyCount / caregiver.maxCapacity) * 100)"
                    :color="getWorkloadColor(caregiver.currentElderlyCount / caregiver.maxCapacity)"
                    size="small"
                  />
                  <div class="workload-item">
                    <span class="workload-label">主要楼层：</span>
                    <span class="workload-value">{{ caregiver.primaryFloor }}楼</span>
                  </div>
                </div>
              </div>
              
              <div class="info-section">
                <div class="section-title">匹配度评估</div>
                <div class="matching-scores">
                  <div class="score-item">
                    <span class="score-label">楼层匹配：</span>
                    <el-rate 
                      v-model="caregiver.floorMatch" 
                      disabled 
                      size="small"
                      :max="5"
                    />
                  </div>
                  <div class="score-item">
                    <span class="score-label">负荷适中：</span>
                    <el-rate 
                      v-model="caregiver.workloadMatch" 
                      disabled 
                      size="small"
                      :max="5"
                    />
                  </div>
                  <div class="score-item">
                    <span class="score-label">专业匹配：</span>
                    <el-rate 
                      v-model="caregiver.specialtyMatch" 
                      disabled 
                      size="small"
                      :max="5"
                    />
                  </div>
                </div>
                <div class="overall-score">
                  <span class="overall-label">综合评分：</span>
                  <span class="overall-value">{{ caregiver.overallScore }}分</span>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 高级筛选 -->
    <el-card class="filter-section" shadow="never" v-if="!searchKeyword">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Filter /></el-icon>
          <span class="header-title">高级筛选</span>
        </div>
      </template>
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="工作经验">
          <el-select v-model="filterForm.workYears" placeholder="选择经验" clearable @change="filterCaregivers">
            <el-option label="1-3年" value="1-3" />
            <el-option label="3-5年" value="3-5" />
            <el-option label="5年以上" value="5+" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业证书">
          <el-select v-model="filterForm.certificates" placeholder="选择证书" clearable @change="filterCaregivers">
            <el-option label="护士证" value="护士证" />
            <el-option label="康复师证" value="康复师证" />
            <el-option label="营养师证" value="营养师证" />
          </el-select>
        </el-form-item>
        <el-form-item label="主要楼层">
          <el-select v-model="filterForm.primaryFloor" placeholder="选择楼层" clearable @change="filterCaregivers">
            <el-option label="1楼" :value="1" />
            <el-option label="2楼" :value="2" />
            <el-option label="3楼" :value="3" />
            <el-option label="4楼" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作负荷">
          <el-select v-model="filterForm.workloadLevel" placeholder="选择负荷" clearable @change="filterCaregivers">
            <el-option label="轻度" value="light" />
            <el-option label="中度" value="medium" />
            <el-option label="重度" value="heavy" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="resetFilter">重置筛选</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 所有护工列表 -->
    <el-card class="all-caregivers" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><UserFilled /></el-icon>
          <span class="header-title">{{ searchKeyword ? '搜索结果' : '所有护工' }}</span>
          <span class="caregiver-count">共 {{ filteredCaregivers.length }} 名护工</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col v-for="caregiver in filteredCaregivers" :key="caregiver.id" :span="8">
          <div 
            class="caregiver-card" 
            :class="{ 
              selected: selectedCaregiver?.id === caregiver.id,
              unavailable: caregiver.status !== 'available'
            }"
            @click="caregiver.status === 'available' && selectCaregiver(caregiver)"
          >
            <div class="caregiver-header">
              <el-avatar :size="50" class="caregiver-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="caregiver-basic">
                <h4 class="caregiver-name">{{ caregiver.name }}</h4>
                <p class="caregiver-id">工号：{{ caregiver.employeeId }}</p>
              </div>
              <el-tag 
                :type="getCaregiverStatusTag(caregiver.status)" 
                size="small"
                class="status-tag"
              >
                {{ getCaregiverStatusText(caregiver.status) }}
              </el-tag>
            </div>
            
            <div class="caregiver-info">
              <div class="info-section">
                <div class="info-item">
                  <span class="info-label">工作年限：</span>
                  <span class="info-value">{{ caregiver.workYears }}年</span>
                </div>
                <div class="info-item">
                  <span class="info-label">专业特长：</span>
                  <span class="info-value">{{ caregiver.specialties.slice(0, 2).join('、') }}</span>
                </div>
              </div>
              
              <div class="info-section">
                <div class="workload-info">
                  <div class="workload-item">
                    <span class="workload-label">负责老人：</span>
                    <span class="workload-value">{{ caregiver.currentElderlyCount }}/{{ caregiver.maxCapacity }}人</span>
                  </div>
                  <el-progress 
                    :percentage="Math.round((caregiver.currentElderlyCount / caregiver.maxCapacity) * 100)"
                    :color="getWorkloadColor(caregiver.currentElderlyCount / caregiver.maxCapacity)"
                    size="small"
                  />
                  <div class="workload-item">
                    <span class="workload-label">主要楼层：</span>
                    <span class="workload-value">{{ caregiver.primaryFloor }}楼</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
      
      <!-- 空状态 -->
      <div v-if="filteredCaregivers.length === 0" class="empty-state">
        <el-empty :description="searchKeyword ? '没有找到匹配的护工' : '没有符合条件的护工'">
          <el-button @click="searchKeyword ? (searchKeyword = '') : resetFilter()">
            {{ searchKeyword ? '清除搜索' : '重置筛选条件' }}
          </el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 选择确认 -->
    <div class="selection-footer" v-if="selectedCaregiver">
      <el-card class="selected-caregiver-summary" shadow="never">
        <div class="summary-content">
          <div class="selected-info">
            <h4>已选择护工：{{ selectedCaregiver.name }}</h4>
            <p>工号：{{ selectedCaregiver.employeeId }} · {{ selectedCaregiver.workYears }}年经验</p>
            <p>专业特长：{{ selectedCaregiver.specialties.join('、') }}</p>
            <p>当前负荷：{{ selectedCaregiver.currentElderlyCount }}/{{ selectedCaregiver.maxCapacity }}人</p>
          </div>
          <div class="action-buttons">
            <el-button @click="selectedCaregiver = null">重新选择</el-button>
            <el-button type="primary" @click="confirmSelection">确认分配</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  House,
  Search,
  Star,
  QuestionFilled,
  User,
  Filter,
  UserFilled
} from '@element-plus/icons-vue'

// Props
const props = defineProps({
  selectedRoom: {
    type: Object,
    required: true
  },
  elderlyInfo: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['caregiver-selected', 'change-room'])

// 响应式数据
const selectedCaregiver = ref(null)
const searchKeyword = ref('')
const filterForm = reactive({
  workYears: null,
  certificates: null,
  primaryFloor: null,
  workloadLevel: null
})

// 模拟护工数据
const allCaregivers = ref([
  {
    id: 1,
    name: '李小红',
    employeeId: 'CG001',
    workYears: 5,
    specialties: ['康复护理', '认知症护理'],
    certificates: ['护士证', '康复师证'],
    currentElderlyCount: 6,
    maxCapacity: 8,
    primaryFloor: 1,
    status: 'available',
    floorMatch: 5,
    workloadMatch: 4,
    specialtyMatch: 5,
    overallScore: 92
  },
  {
    id: 2,
    name: '王美丽',
    employeeId: 'CG002',
    workYears: 3,
    specialties: ['日常护理', '医疗护理'],
    certificates: ['护士证'],
    currentElderlyCount: 7,
    maxCapacity: 8,
    primaryFloor: 1,
    status: 'available',
    floorMatch: 5,
    workloadMatch: 3,
    specialtyMatch: 4,
    overallScore: 85
  },
  {
    id: 3,
    name: '张护士',
    employeeId: 'CG003',
    workYears: 8,
    specialties: ['重症护理', '康复护理'],
    certificates: ['护士证', '营养师证'],
    currentElderlyCount: 8,
    maxCapacity: 8,
    primaryFloor: 2,
    status: 'busy',
    floorMatch: 3,
    workloadMatch: 2,
    specialtyMatch: 5,
    overallScore: 78
  }
])

// 推荐护工（综合评分高的前3个可用护工）
const recommendedCaregivers = computed(() => {
  return allCaregivers.value
    .filter(caregiver => caregiver.status === 'available')
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, 3)
})

// 过滤后的护工
const filteredCaregivers = computed(() => {
  let filtered = allCaregivers.value
  
  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(caregiver => 
      caregiver.name.toLowerCase().includes(keyword) ||
      caregiver.employeeId.toLowerCase().includes(keyword) ||
      caregiver.specialties.some(specialty => specialty.toLowerCase().includes(keyword))
    )
  }
  
  // 高级筛选
  if (filterForm.workYears) {
    filtered = filtered.filter(caregiver => {
      if (filterForm.workYears === '1-3') return caregiver.workYears >= 1 && caregiver.workYears <= 3
      if (filterForm.workYears === '3-5') return caregiver.workYears >= 3 && caregiver.workYears <= 5
      if (filterForm.workYears === '5+') return caregiver.workYears >= 5
      return true
    })
  }
  
  if (filterForm.certificates) {
    filtered = filtered.filter(caregiver => 
      caregiver.certificates.includes(filterForm.certificates)
    )
  }
  
  if (filterForm.primaryFloor) {
    filtered = filtered.filter(caregiver => 
      caregiver.primaryFloor === filterForm.primaryFloor
    )
  }
  
  if (filterForm.workloadLevel) {
    filtered = filtered.filter(caregiver => {
      const workloadRatio = caregiver.currentElderlyCount / caregiver.maxCapacity
      if (filterForm.workloadLevel === 'light') return workloadRatio <= 0.6
      if (filterForm.workloadLevel === 'medium') return workloadRatio > 0.6 && workloadRatio <= 0.8
      if (filterForm.workloadLevel === 'heavy') return workloadRatio > 0.8
      return true
    })
  }
  
  return filtered
})

// 方法
const getRoomTypeText = (type) => {
  const types = { 1: '单人间', 2: '双人间', 3: '三人间' }
  return types[type] || '未知'
}

const getWorkloadColor = (ratio) => {
  if (ratio <= 0.6) return '#67c23a'
  if (ratio <= 0.8) return '#e6a23c'
  return '#f56c6c'
}

const getCaregiverStatusTag = (status) => {
  const tags = {
    'available': 'success',
    'busy': 'warning',
    'leave': 'info',
    'offline': 'danger'
  }
  return tags[status] || 'info'
}

const getCaregiverStatusText = (status) => {
  const texts = {
    'available': '可分配',
    'busy': '负荷较重',
    'leave': '请假中',
    'offline': '离线'
  }
  return texts[status] || '未知'
}

const selectCaregiver = (caregiver) => {
  selectedCaregiver.value = caregiver
}

const searchCaregivers = () => {
  // 搜索逻辑已通过computed实现
}

const filterCaregivers = () => {
  // 筛选逻辑已通过computed实现
}

const resetFilter = () => {
  filterForm.workYears = null
  filterForm.certificates = null
  filterForm.primaryFloor = null
  filterForm.workloadLevel = null
}

const changeRoom = () => {
  emit('change-room')
}

const confirmSelection = () => {
  if (selectedCaregiver.value) {
    emit('caregiver-selected', selectedCaregiver.value)
    ElMessage.success(`已分配护工：${selectedCaregiver.value.name}`)
  }
}

onMounted(() => {
  // 初始化数据
})
</script>

<style lang="scss" scoped>
.caregiver-assignment {
  padding: 20px 0;
}

// 已选房间信息
.selected-room-info {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 2px solid #409eff;

  .room-summary {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .room-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .room-icon {
        color: #409eff;
        font-size: 24px;
      }

      .room-details {
        h4 {
          margin: 0 0 4px 0;
          color: #303133;
          font-size: 16px;
        }

        p {
          margin: 0;
          color: #606266;
          font-size: 14px;
        }
      }
    }
  }
}

// 卡片头部样式
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;

  .header-icon {
    color: #409eff;
  }

  .header-title {
    font-weight: 600;
    color: #303133;
  }

  .help-icon {
    color: #909399;
    cursor: help;
    margin-left: auto;
  }

  .caregiver-count {
    margin-left: auto;
    font-size: 14px;
    color: #909399;
  }
}

// 搜索区域
.caregiver-search {
  margin-bottom: 24px;
  border-radius: 12px;
}

// 推荐护工区域
.recommended-caregivers {
  margin-bottom: 24px;
  border-radius: 12px;
}

// 护工卡片样式
.caregiver-card {
  border: 2px solid #ebeef5;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  height: 100%;
  margin-bottom: 20px;

  &:hover {
    border-color: #409eff;
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
    transform: translateY(-2px);
  }

  &.selected {
    border-color: #409eff;
    background: #f0f9ff;
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
  }

  &.recommended {
    border-color: #67c23a;

    &:hover {
      border-color: #67c23a;
      box-shadow: 0 4px 12px rgba(103, 194, 58, 0.15);
    }

    &.selected {
      border-color: #67c23a;
      background: #f0f9ff;
    }
  }

  &.unavailable {
    opacity: 0.6;
    cursor: not-allowed;

    &:hover {
      transform: none;
      box-shadow: none;
    }
  }

  .caregiver-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;

    .caregiver-avatar {
      flex-shrink: 0;
      background: linear-gradient(135deg, #409eff, #64b5f6);
    }

    .caregiver-basic {
      flex: 1;

      .caregiver-name {
        margin: 0 0 4px 0;
        font-size: 16px;
        font-weight: 600;
        color: #303133;
      }

      .caregiver-id {
        margin: 0;
        font-size: 12px;
        color: #909399;
      }
    }

    .recommend-tag, .status-tag {
      flex-shrink: 0;
    }
  }

  .caregiver-info {
    .info-section {
      margin-bottom: 16px;

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        font-size: 14px;
        font-weight: 600;
        color: #606266;
        margin-bottom: 8px;
        border-bottom: 1px solid #ebeef5;
        padding-bottom: 4px;
      }

      .info-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;
        font-size: 13px;

        .info-label {
          color: #909399;
        }

        .info-value {
          color: #606266;
          font-weight: 500;
        }
      }
    }

    .workload-info {
      .workload-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;
        font-size: 13px;

        .workload-label {
          color: #909399;
        }

        .workload-value {
          color: #606266;
          font-weight: 500;
        }
      }

      .el-progress {
        margin-bottom: 8px;
      }
    }

    .matching-scores {
      .score-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;

        .score-label {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .overall-score {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid #ebeef5;

      .overall-label {
        font-size: 14px;
        color: #606266;
        font-weight: 600;
      }

      .overall-value {
        font-size: 16px;
        color: #67c23a;
        font-weight: 600;
      }
    }
  }
}

// 筛选区域
.filter-section {
  margin-bottom: 24px;
  border-radius: 12px;

  .filter-form {
    .el-form-item {
      margin-bottom: 16px;
    }
  }
}

// 所有护工区域
.all-caregivers {
  border-radius: 12px;

  .empty-state {
    text-align: center;
    padding: 40px 20px;
  }
}

// 选择确认区域
.selection-footer {
  position: sticky;
  bottom: 0;
  z-index: 100;
  margin-top: 24px;

  .selected-caregiver-summary {
    border-radius: 12px;
    border: 2px solid #67c23a;

    .summary-content {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .selected-info {
        h4 {
          margin: 0 0 8px 0;
          color: #303133;
        }

        p {
          margin: 4px 0;
          color: #606266;
          font-size: 14px;
        }
      }

      .action-buttons {
        display: flex;
        gap: 12px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .caregiver-card {
    margin-bottom: 16px;
  }

  .selected-room-info .room-summary {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .selection-footer .selected-caregiver-summary .summary-content {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .caregiver-header {
    flex-direction: column;
    text-align: center;

    .caregiver-basic {
      text-align: center;
    }
  }
}
</style>
