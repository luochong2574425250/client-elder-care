<template>
  <div class="room-selection">
    <!-- 老人信息摘要 -->
    <el-card class="elderly-summary" shadow="never">
      <div class="summary-content">
        <el-avatar :size="50" class="elderly-avatar">
          <el-icon><User /></el-icon>
        </el-avatar>
        <div class="elderly-info">
          <h3 class="elderly-name">{{ elderlyInfo.name }}</h3>
          <div class="elderly-details">
            <span class="detail-item">{{ elderlyInfo.age }}岁</span>
            <span class="detail-item">{{ getCareLevel(elderlyInfo.careLevel) }}</span>
            <span class="detail-item">{{ elderlyInfo.gender === 1 ? '男' : '女' }}</span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 推荐房间 -->
    <el-card class="recommended-rooms" shadow="never" v-if="recommendedRooms.length > 0">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Star /></el-icon>
          <span class="header-title">为您推荐的房间</span>
          <el-tooltip content="基于护理等级、楼层便利性、室友匹配度等因素推荐">
            <el-icon class="help-icon"><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col v-for="room in recommendedRooms" :key="room.id" :span="8">
          <div 
            class="room-card recommended" 
            :class="{ selected: selectedRoom?.id === room.id }"
            @click="selectRoom(room)"
          >
            <div class="room-header">
              <div class="room-number">{{ room.roomNumber }}号房</div>
              <div class="room-floor">{{ room.floor }}楼</div>
              <el-tag class="recommend-tag" type="success" size="small">推荐</el-tag>
            </div>
            <div class="room-info">
              <div class="info-item">
                <el-icon class="info-icon"><House /></el-icon>
                <span>{{ getRoomTypeText(room.roomType) }}</span>
              </div>
              <div class="info-item">
                <el-icon class="info-icon"><Sunny /></el-icon>
                <span>{{ room.orientation }}向</span>
              </div>
              <div class="info-item">
                <el-icon class="info-icon"><User /></el-icon>
                <span>{{ room.currentOccupancy }}/{{ room.maxCapacity }}人</span>
              </div>
            </div>
            <div class="room-features">
              <el-tag 
                v-for="feature in room.features" 
                :key="feature" 
                size="small" 
                class="feature-tag"
              >
                {{ feature }}
              </el-tag>
            </div>
            <div class="room-price">
              <span class="price-label">月费用：</span>
              <span class="price-value">¥{{ room.monthlyFee }}</span>
            </div>
            <div class="match-score">
              <span class="score-label">匹配度：</span>
              <el-rate 
                v-model="room.matchScore" 
                disabled 
                show-score 
                text-color="#ff9900"
                score-template="{value}%"
              />
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 筛选条件 -->
    <el-card class="filter-section" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Filter /></el-icon>
          <span class="header-title">筛选条件</span>
        </div>
      </template>
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="楼层">
          <el-select v-model="filterForm.floor" placeholder="选择楼层" clearable @change="filterRooms">
            <el-option label="1楼" :value="1" />
            <el-option label="2楼" :value="2" />
            <el-option label="3楼" :value="3" />
            <el-option label="4楼" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间类型">
          <el-select v-model="filterForm.roomType" placeholder="选择类型" clearable @change="filterRooms">
            <el-option label="单人间" :value="1" />
            <el-option label="双人间" :value="2" />
            <el-option label="三人间" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="朝向">
          <el-select v-model="filterForm.orientation" placeholder="选择朝向" clearable @change="filterRooms">
            <el-option label="南向" value="南" />
            <el-option label="北向" value="北" />
            <el-option label="东向" value="东" />
            <el-option label="西向" value="西" />
          </el-select>
        </el-form-item>
        <el-form-item label="特殊需求">
          <el-checkbox-group v-model="filterForm.features" @change="filterRooms">
            <el-checkbox label="无障碍设施" />
            <el-checkbox label="医疗设备" />
            <el-checkbox label="独立卫生间" />
            <el-checkbox label="阳台" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 所有房间列表 -->
    <el-card class="all-rooms" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Grid /></el-icon>
          <span class="header-title">所有可用房间</span>
          <span class="room-count">共 {{ filteredRooms.length }} 间可选</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col v-for="room in filteredRooms" :key="room.id" :span="6">
          <div 
            class="room-card" 
            :class="{ 
              selected: selectedRoom?.id === room.id,
              unavailable: room.status !== 'available'
            }"
            @click="room.status === 'available' && selectRoom(room)"
          >
            <div class="room-header">
              <div class="room-number">{{ room.roomNumber }}号房</div>
              <div class="room-floor">{{ room.floor }}楼</div>
              <el-tag 
                :type="getRoomStatusTag(room.status)" 
                size="small"
                class="status-tag"
              >
                {{ getRoomStatusText(room.status) }}
              </el-tag>
            </div>
            <div class="room-info">
              <div class="info-item">
                <el-icon class="info-icon"><House /></el-icon>
                <span>{{ getRoomTypeText(room.roomType) }}</span>
              </div>
              <div class="info-item">
                <el-icon class="info-icon"><Sunny /></el-icon>
                <span>{{ room.orientation }}向</span>
              </div>
              <div class="info-item">
                <el-icon class="info-icon"><User /></el-icon>
                <span>{{ room.currentOccupancy }}/{{ room.maxCapacity }}人</span>
              </div>
            </div>
            <div class="room-features">
              <el-tag 
                v-for="feature in room.features.slice(0, 3)" 
                :key="feature" 
                size="small" 
                class="feature-tag"
              >
                {{ feature }}
              </el-tag>
              <span v-if="room.features.length > 3" class="more-features">
                +{{ room.features.length - 3 }}
              </span>
            </div>
            <div class="room-price">
              <span class="price-label">月费用：</span>
              <span class="price-value">¥{{ room.monthlyFee }}</span>
            </div>
            <!-- 室友信息 -->
            <div class="roommate-info" v-if="room.currentOccupancy > 0">
              <div class="roommate-title">室友信息：</div>
              <div class="roommate-list">
                <span 
                  v-for="roommate in room.roommates" 
                  :key="roommate.id"
                  class="roommate-name"
                >
                  {{ roommate.name }}({{ roommate.age }}岁)
                </span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
      
      <!-- 空状态 -->
      <div v-if="filteredRooms.length === 0" class="empty-state">
        <el-empty description="没有符合条件的房间">
          <el-button @click="resetFilter">重置筛选条件</el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 选择确认 -->
    <div class="selection-footer" v-if="selectedRoom">
      <el-card class="selected-room-summary" shadow="never">
        <div class="summary-content">
          <div class="selected-info">
            <h4>已选择房间：{{ selectedRoom.roomNumber }}号房</h4>
            <p>{{ selectedRoom.floor }}楼 · {{ getRoomTypeText(selectedRoom.roomType) }} · {{ selectedRoom.orientation }}向</p>
            <p>月费用：¥{{ selectedRoom.monthlyFee }}</p>
          </div>
          <div class="action-buttons">
            <el-button @click="selectedRoom = null">重新选择</el-button>
            <el-button type="primary" @click="confirmSelection">确认选择</el-button>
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
  User,
  Star,
  QuestionFilled,
  House,
  Sunny,
  Filter,
  Grid
} from '@element-plus/icons-vue'

// Props
const props = defineProps({
  elderlyInfo: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['room-selected'])

// 响应式数据
const selectedRoom = ref(null)
const filterForm = reactive({
  floor: null,
  roomType: null,
  orientation: null,
  features: []
})

// 模拟房间数据
const allRooms = ref([
  {
    id: 1,
    roomNumber: '101',
    floor: 1,
    roomType: 2,
    orientation: '南',
    maxCapacity: 2,
    currentOccupancy: 1,
    monthlyFee: 3500,
    status: 'available',
    features: ['无障碍设施', '独立卫生间', '阳台'],
    roommates: [{ id: 1, name: '李奶奶', age: 78 }],
    matchScore: 4.5
  },
  {
    id: 2,
    roomNumber: '102',
    floor: 1,
    roomType: 1,
    orientation: '南',
    maxCapacity: 1,
    currentOccupancy: 0,
    monthlyFee: 4200,
    status: 'available',
    features: ['医疗设备', '独立卫生间'],
    roommates: [],
    matchScore: 4.8
  },
  {
    id: 3,
    roomNumber: '201',
    floor: 2,
    roomType: 2,
    orientation: '北',
    maxCapacity: 2,
    currentOccupancy: 2,
    monthlyFee: 3200,
    status: 'occupied',
    features: ['阳台'],
    roommates: [
      { id: 2, name: '王爷爷', age: 82 },
      { id: 3, name: '张奶奶', age: 75 }
    ],
    matchScore: 3.2
  }
])

// 推荐房间（匹配度高的前3个）
const recommendedRooms = computed(() => {
  return allRooms.value
    .filter(room => room.status === 'available')
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3)
})

// 过滤后的房间
const filteredRooms = computed(() => {
  let filtered = allRooms.value.filter(room => room.status === 'available')
  
  if (filterForm.floor) {
    filtered = filtered.filter(room => room.floor === filterForm.floor)
  }
  
  if (filterForm.roomType) {
    filtered = filtered.filter(room => room.roomType === filterForm.roomType)
  }
  
  if (filterForm.orientation) {
    filtered = filtered.filter(room => room.orientation === filterForm.orientation)
  }
  
  if (filterForm.features.length > 0) {
    filtered = filtered.filter(room => 
      filterForm.features.every(feature => room.features.includes(feature))
    )
  }
  
  return filtered
})

// 方法
const getCareLevel = (level) => {
  const levels = { 1: '轻度护理', 2: '中度护理', 3: '重度护理' }
  return levels[level] || '未知'
}

const getRoomTypeText = (type) => {
  const types = { 1: '单人间', 2: '双人间', 3: '三人间' }
  return types[type] || '未知'
}

const getRoomStatusTag = (status) => {
  const tags = {
    'available': 'success',
    'occupied': 'info',
    'maintenance': 'warning',
    'disabled': 'danger'
  }
  return tags[status] || 'info'
}

const getRoomStatusText = (status) => {
  const texts = {
    'available': '可入住',
    'occupied': '已满员',
    'maintenance': '维护中',
    'disabled': '停用'
  }
  return texts[status] || '未知'
}

const selectRoom = (room) => {
  selectedRoom.value = room
}

const filterRooms = () => {
  // 筛选逻辑已通过computed实现
}

const resetFilter = () => {
  filterForm.floor = null
  filterForm.roomType = null
  filterForm.orientation = null
  filterForm.features = []
}

const confirmSelection = () => {
  if (selectedRoom.value) {
    emit('room-selected', selectedRoom.value)
    ElMessage.success(`已选择${selectedRoom.value.roomNumber}号房`)
  }
}

onMounted(() => {
  // 初始化数据
})
</script>

<style lang="scss" scoped>
.room-selection {
  padding: 20px 0;
}

// 老人信息摘要
.elderly-summary {
  margin-bottom: 24px;
  border-radius: 12px;

  .summary-content {
    display: flex;
    align-items: center;
    gap: 16px;

    .elderly-avatar {
      flex-shrink: 0;
      background: linear-gradient(135deg, #67c23a, #81c784);
    }

    .elderly-info {
      .elderly-name {
        margin: 0 0 8px 0;
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }

      .elderly-details {
        display: flex;
        gap: 16px;

        .detail-item {
          font-size: 14px;
          color: #606266;
          padding: 4px 8px;
          background: #f5f7fa;
          border-radius: 4px;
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

  .room-count {
    margin-left: auto;
    font-size: 14px;
    color: #909399;
  }
}

// 推荐房间样式
.recommended-rooms {
  margin-bottom: 24px;
  border-radius: 12px;
}

// 房间卡片样式
.room-card {
  border: 2px solid #ebeef5;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  height: 100%;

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

  .room-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .room-number {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }

    .room-floor {
      font-size: 14px;
      color: #909399;
    }

    .recommend-tag, .status-tag {
      flex-shrink: 0;
    }
  }

  .room-info {
    margin-bottom: 12px;

    .info-item {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 6px;
      font-size: 14px;
      color: #606266;

      .info-icon {
        color: #409eff;
        font-size: 14px;
      }
    }
  }

  .room-features {
    margin-bottom: 12px;

    .feature-tag {
      margin-right: 6px;
      margin-bottom: 4px;
    }

    .more-features {
      font-size: 12px;
      color: #909399;
    }
  }

  .room-price {
    margin-bottom: 12px;

    .price-label {
      font-size: 14px;
      color: #606266;
    }

    .price-value {
      font-size: 16px;
      font-weight: 600;
      color: #f56c6c;
    }
  }

  .match-score {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;

    .score-label {
      font-size: 14px;
      color: #606266;
    }
  }

  .roommate-info {
    border-top: 1px solid #ebeef5;
    padding-top: 12px;

    .roommate-title {
      font-size: 14px;
      color: #606266;
      margin-bottom: 6px;
    }

    .roommate-list {
      .roommate-name {
        display: inline-block;
        font-size: 12px;
        color: #909399;
        background: #f5f7fa;
        padding: 2px 6px;
        border-radius: 4px;
        margin-right: 6px;
      }
    }
  }
}

// 筛选区域样式
.filter-section {
  margin-bottom: 24px;
  border-radius: 12px;

  .filter-form {
    .el-form-item {
      margin-bottom: 16px;
    }
  }
}

// 所有房间区域
.all-rooms {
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

  .selected-room-summary {
    border-radius: 12px;
    border: 2px solid #409eff;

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
  .room-card {
    margin-bottom: 16px;
  }

  .elderly-summary .summary-content {
    flex-direction: column;
    text-align: center;
  }

  .selection-footer .selected-room-summary .summary-content {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
}
</style>
