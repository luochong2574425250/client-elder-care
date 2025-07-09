<template>
  <div class="dashboard-container">
    <!-- 核心指标区 -->
    <div class="dashboard-section indicator-section">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="indicator-card" v-loading="loading">
            <template #header>
              <div class="card-header">
                <span>入住率统计</span>
                <el-tag size="small">实时</el-tag>
              </div>
            </template>
            <div class="card-content">
              <div class="main-num">{{ occupancyStats.occupancyRate }}%</div>
              <div class="sub-info">
                <span>总床位: {{ occupancyStats.totalBeds }}</span>
                <span>已入住: {{ occupancyStats.occupiedBeds }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="indicator-card">
            <template #header>
              <div class="card-header">
                <span>健康监测</span>
                <el-tag type="success" size="small">正常</el-tag>
              </div>
            </template>
            <div class="card-content">
              <div class="health-stats">
                <div class="stat-item">
                  <span class="label">体征异常</span>
                  <span class="value">3</span>
                </div>
                <div class="stat-item">
                  <span class="label">待复查</span>
                  <span class="value">12</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="indicator-card">
            <template #header>
              <div class="card-header">
                <span>护理进度</span>
                <el-tag type="warning" size="small">进行中</el-tag>
              </div>
            </template>
            <div class="card-content">
              <el-progress :percentage="2" />
              <div class="care-info">
                <span>今日完成: 2/132</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 实时动态区 -->
    <div class="dashboard-section main-section">
      <el-row :gutter="20">
        <!-- 楼层状态沙盘 -->
        <el-col :span="14">
          <el-card class="floor-map" v-loading="floorLoading">
            <template #header>
              <div class="card-header">
                <span>楼层状态沙盘</span>
                <el-radio-group v-model="currentFloor" size="small" @change="handleFloorChange">
                  <el-radio-button v-for="floor in floors" :key="floor" :label="floor">
                    {{ floor }}F
                  </el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div class="floor-grid">
              <div v-for="room in floorRooms" 
                   :key="room.id" 
                   class="room-cell"
                   :class="getRoomStatusClass(room)"
                   @click="showRoomDetail(room)">
                <div class="room-number">{{ room.roomNumber }}</div>
                <div class="room-status">{{ getRoomStatusText(room) }}</div>
                <div class="room-occupancy">{{ room.currentOccupancy }}/{{ room.capacity }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <!-- 待办事项流 -->
        <el-col :span="10">
          <el-card class="todo-list">
            <template #header>
              <div class="card-header">
                <span>待办事项</span>
                <el-button type="primary" size="small">添加任务</el-button>
              </div>
            </template>
            <el-timeline>
              <el-timeline-item
                v-for="(task, index) in todoTasks"
                :key="index"
                :type="task.type"
                :timestamp="task.time">
                {{ task.content }}
              </el-timeline-item>
            </el-timeline>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 辅助功能区 -->
    <div class="dashboard-section auxiliary-section">
      <el-row :gutter="20">
        <!-- 快捷入口 -->
        <el-col :span="8">
          <el-card class="shortcut-card">
            <div class="shortcut-grid">
              <div v-for="(shortcut, index) in shortcuts" 
                   :key="index" 
                   class="shortcut-item">
                <el-button :icon="shortcut.icon" circle />
                <span>{{ shortcut.name }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <!-- 健康预警 -->
        <el-col :span="10">
          <el-card class="warning-card">
            <div class="warning-scroll">
              <el-alert
                v-for="(warning, index) in warnings"
                :key="index"
                :title="warning.title"
                :type="warning.type"
                show-icon/>
            </div>
          </el-card>
        </el-col>
        
        <!-- 值班信息 -->
        <el-col :span="6">
          <el-card class="duty-card">
            <template #header>
              <div class="card-header">
                <span>值班信息</span>
              </div>
            </template>
            <div class="duty-info">
              <div class="duty-item" v-for="(duty, index) in dutyInfo" :key="index">
                <span class="time">{{ duty.time }}</span>
                <span class="name">{{ duty.name }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 房间详情对话框 -->
    <el-dialog
      v-model="roomDetailVisible"
      title="房间详情"
      width="500px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="房间号">{{ currentRoom.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="房间类型">
          <el-tag :type="getRoomTypeType(currentRoom.roomType)">
            {{ getRoomTypeLabel(currentRoom.roomType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="容纳人数">{{ currentRoom.capacity }}</el-descriptions-item>
        <el-descriptions-item label="已住人数">{{ currentRoom.currentOccupancy }}</el-descriptions-item>
        <el-descriptions-item label="使用状态">
          <el-tag :type="getStatusType(currentRoom.status)">
            {{ getStatusLabel(currentRoom.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="所在楼层">{{ currentRoom.floorNumber }}F</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { 
  User, 
  FirstAidKit, 
  House, 
  Document, 
  Bell 
} from '@element-plus/icons-vue'
import { getRoomList, getElderlyList } from '@/api/dashboard'
import { ElMessage } from 'element-plus'

// 楼层相关
const floors = ref([1, 2, 3, 4, 5, 6])
const currentFloor = ref(1)
const floorRooms = ref([])
const floorLoading = ref(false)

// 房间详情
const roomDetailVisible = ref(false)
const currentRoom = ref({})

// 待办任务列表
const todoTasks = ref([
  { content: '张三老人体检复查', time: '09:00', type: 'primary' },
  { content: '李四老人用药提醒', time: '10:30', type: 'warning' },
  { content: '3楼设施维护检查', time: '14:00', type: 'info' },
])

// 快捷入口
const shortcuts = ref([
  { name: '入住登记', icon: User },
  { name: '健康记录', icon: FirstAidKit },
  { name: '房间调整', icon: House },
  { name: '护理记录', icon: Document },
  { name: '紧急呼叫', icon: Bell },
])

// 预警信息
const warnings = ref([
  { title: '205房老人体温异常', type: 'warning' },
  { title: '301房老人未按时服药', type: 'info' },
  { title: '102房设施维护申请', type: 'success' },
])

// 值班信息
const dutyInfo = ref([
  { time: '早班', name: '张护士' },
  { time: '中班', name: '李护士' },
  { time: '晚班', name: '王护士' },
])

// 入住率统计数据
const occupancyStats = ref({
  totalBeds: 0,
  occupiedBeds: 0,
  occupancyRate: 0
})

// 加载状态
const loading = ref(false)

// 获取入住率统计数据
const fetchOccupancyStats = async () => {
  loading.value = true
  try {
    // 获取房间列表
    const roomRes = await getRoomList({
      pageNum: 1,
      pageSize: 1000 // 获取所有房间
    })
    
    // 获取老人列表
    const elderlyRes = await getElderlyList({
      pageNum: 1,
      pageSize: 1000 // 获取所有老人
    })

    // 检查响应状态
    if (roomRes && elderlyRes && elderlyRes.code === 0) {
      // 计算总床位数
      const totalBeds = roomRes.list.reduce((sum, room) => sum + (room.maxCapacity || 0), 0)
      
      // 计算已入住人数
      const elderlyList = elderlyRes.data.items || []
      const occupiedBeds = elderlyList.filter(elderly => 
        elderly.status === 1 || elderly.status === '1'
      ).length
      
      // 计算入住率
      const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0
      
      console.log('入住统计:', {
        总床位数: totalBeds,
        已入住人数: occupiedBeds,
        入住率: occupancyRate + '%'
      })

      occupancyStats.value = {
        totalBeds,
        occupiedBeds,
        occupancyRate
      }
    } else {
      console.error('API响应数据异常:', {
        roomRes: roomRes ? '有数据' : '无数据',
        elderlyRes: elderlyRes ? '有数据' : '无数据',
        elderlyResCode: elderlyRes?.code
      })
      ElMessage.error('获取数据失败，请检查网络连接')
    }
  } catch (error) {
    console.error('获取入住率统计数据失败:', error)
    ElMessage.error('获取入住率统计数据失败')
  } finally {
    loading.value = false
  }
}

// 获取楼层房间数据
const fetchFloorRooms = async (floor) => {
  floorLoading.value = true
  try {
    const res = await getRoomList({
      pageNum: 1,
      pageSize: 1000,
      floorNumber: floor
    })
    
    if (res && res.list) {
      floorRooms.value = res.list
    }
  } catch (error) {
    console.error('获取楼层房间数据失败:', error)
    ElMessage.error('获取楼层房间数据失败')
  } finally {
    floorLoading.value = false
  }
}

// 楼层切换
const handleFloorChange = (floor) => {
  fetchFloorRooms(floor)
}

// 获取房间状态样式
const getRoomStatusClass = (room) => {
  return {
    'room-empty': room.status === 0,
    'room-occupied': room.status === 1,
    'room-maintenance': room.status === 2,
  }
}

// 获取房间状态文本
const getRoomStatusText = (room) => {
  const statusMap = {
    0: '空闲',
    1: '已入住',
    2: '维护中'
  }
  return statusMap[room.status] || '未知'
}

// 获取房间类型标签
const getRoomTypeType = (type) => {
  const types = {
    1: 'success',  // 单人间
    2: 'warning',  // 双人间
    3: 'danger'    // 三人间
  }
  return types[type] || 'info'
}

const getRoomTypeLabel = (type) => {
  const labels = {
    1: '单人间',
    2: '双人间',
    3: '三人间'
  }
  return labels[type] || '未知'
}

// 获取状态标签
const getStatusType = (status) => {
  const types = {
    0: 'success',  // 空闲
    1: 'primary',  // 已入住
    2: 'warning'   // 维护中
  }
  return types[status] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    0: '空闲',
    1: '已入住',
    2: '维护中'
  }
  return labels[status] || '未知'
}

// 显示房间详情
const showRoomDetail = (room) => {
  currentRoom.value = room
  roomDetailVisible.value = true
}

// 页面加载时获取数据
onMounted(() => {
  fetchOccupancyStats()
  fetchFloorRooms(currentFloor.value)
})
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;
  
  .dashboard-section {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  // 核心指标卡片样式
  .indicator-card {
    .card-content {
      text-align: center;
      
      .main-num {
        font-size: 36px;
        font-weight: bold;
        color: #409EFF;
      }
      
      .sub-info {
        display: flex;
        justify-content: space-around;
        margin-top: 10px;
        color: #909399;
      }
    }
  }

  // 楼层地图样式
  .floor-map {
    .floor-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
      padding: 20px;

      .room-cell {
        aspect-ratio: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s;
        padding: 10px;
        text-align: center;

        .room-number {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 5px;
        }

        .room-status {
          font-size: 12px;
          margin-bottom: 5px;
        }

        .room-occupancy {
          font-size: 12px;
          color: #909399;
        }

        &.room-empty {
          background-color: #67C23A;
          color: white;
        }

        &.room-occupied {
          background-color: #409EFF;
          color: white;
        }

        &.room-maintenance {
          background-color: #E6A23C;
          color: white;
        }

        &:hover {
          transform: scale(1.05);
          box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
        }
      }
    }
  }

  // 快捷入口样式
  .shortcut-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
    
    .shortcut-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      
      span {
        font-size: 12px;
      }
    }
  }

  // 值班信息样式
  .duty-info {
    .duty-item {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
      
      .time {
        color: #909399;
      }
    }
  }

  // 预警信息滚动样式
  .warning-scroll {
    height: 150px;
    overflow-y: auto;
    
    .el-alert {
      margin-bottom: 10px;
    }
  }
}
</style> 