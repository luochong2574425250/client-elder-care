<template>
  <div class="room-list-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><House /></el-icon>
            房间管理
          </h2>
          <p class="page-description">管理养老院房间信息，监控房间状态和入住情况</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="handleAdd" :icon="icons.Plus">
            添加房间
          </el-button>
        </div>
      </div>
    </div>

    <!-- 搜索表单 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Search /></el-icon>
          <span class="header-title">筛选条件</span>
        </div>
      </template>
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="房间类型">
          <el-select v-model="searchForm.roomType" placeholder="请选择房间类型" clearable class="form-select">
            <el-option label="单人间" :value="1" />
            <el-option label="双人间" :value="2" />
            <el-option label="三人间" :value="3" />
            <el-option label="四人间" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间状态">
          <el-select v-model="searchForm.status" placeholder="请选择房间状态" clearable class="form-select">
            <el-option label="空闲" :value="0" />
            <el-option label="已入住" :value="1" />
            <el-option label="维护中" :value="2" />
            <el-option label="已停用" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="楼层">
          <el-input-number v-model="searchForm.floorNumber" :min="1" :max="20" placeholder="请输入楼层" class="form-number" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="icons.Search">搜索</el-button>
          <el-button @click="resetSearch" :icon="icons.Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 房间列表表格 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Grid /></el-icon>
          <span class="header-title">房间列表</span>
          <el-tag class="total-tag" type="info">共 {{ total }} 个房间</el-tag>
        </div>
      </template>

      <el-table
        :data="roomList"
        class="modern-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="序号" width="70" align="center">
          <template #default="scope">
            <div class="index-cell">
              {{ (pageNum - 1) * pageSize + scope.$index + 1 }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="roomNumber" label="房间号" width="120" align="center">
          <template #default="{ row }">
            <div class="room-number">
              <el-icon class="room-icon"><House /></el-icon>
              <span>{{ row.roomNumber }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="floorNumber" label="楼层" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.floorNumber }}F</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="roomType" label="房间类型" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getRoomTypeTag(row.roomType)">
              {{ getRoomTypeText(row.roomType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row)" size="small">
              {{ getStatusText(row) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="入住情况" width="150" align="center">
          <template #default="{ row }">
            <div class="occupancy-info">
              <div class="occupancy-text">
                <span class="current">{{ row.currentOccupancy || 0 }}</span>
                <span class="separator">/</span>
                <span class="max">{{ row.maxCapacity }}</span>
              </div>
              <el-progress
                :percentage="Math.round(((row.currentOccupancy || 0) / row.maxCapacity) * 100)"
                :show-text="false"
                size="small"
                :color="getOccupancyColor(row)"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="monthlyPrice" label="月租金" width="100">
          <template #default="{ row }">
            ¥{{ row.monthlyPrice }}
          </template>
        </el-table-column>
        <el-table-column prop="careLevel" label="护理等级" width="100">
          <template #default="{ row }">
            {{ getCareLevelText(row.careLevel) }}
          </template>
        </el-table-column>
        <el-table-column prop="facilities" label="设施配置" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleUpdateStatus(row)">更新状态</el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 添加房间对话框 -->
    <el-dialog
      v-model="addDialogVisible"
      title="添加房间"
      width="500px"
    >
      <el-form :model="addForm" label-width="100px">
        <el-form-item label="房间号" required>
          <el-input v-model="addForm.roomNumber" placeholder="请输入房间号" />
        </el-form-item>
        <el-form-item label="楼层" required>
          <el-input-number v-model="addForm.floorNumber" :min="1" :max="20" />
        </el-form-item>
        <el-form-item label="房间类型" required>
          <el-select v-model="addForm.roomType" placeholder="请选择房间类型">
            <el-option label="单人间" :value="1" />
            <el-option label="双人间" :value="2" />
            <el-option label="三人间" :value="3" />
            <el-option label="四人间" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="容量" required>
          <el-input-number v-model="addForm.capacity" :min="1" :max="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAdd">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 更新状态对话框 -->
    <el-dialog
      v-model="statusDialogVisible"
      title="更新房间状态"
      width="400px"
    >
      <el-form :model="statusForm" label-width="100px">
        <el-form-item label="房间号">
          <span>{{ currentRoom.roomNumber }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getStatusType(currentRoom)">
            {{ getStatusText(currentRoom) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新状态" required>
          <el-select v-model="statusForm.status" placeholder="请选择新状态">
            <el-option label="空闲" :value="0" />
            <el-option label="已入住" :value="1" />
            <el-option label="维护中" :value="2" />
            <el-option label="已停用" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="statusDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitStatusUpdate">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  House,
  Search,
  Refresh,
  Plus,
  Grid,
  Edit,
  Setting
} from '@element-plus/icons-vue'
import { getRoomList, addRoom, updateRoomStatus } from '@/api/room'

// 将图标组件标记为非响应式
const icons = {
  House: markRaw(House),
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Plus: markRaw(Plus),
  Grid: markRaw(Grid),
  Edit: markRaw(Edit),
  Setting: markRaw(Setting)
}

// 搜索表单
const searchForm = reactive({
  roomType: '',
  status: '',
  floorNumber: null
})

// 分页参数
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 房间列表数据
const roomList = ref([])

// 对话框控制
const addDialogVisible = ref(false)
const statusDialogVisible = ref(false)

// 添加表单
const addForm = reactive({
  roomNumber: '',
  floorNumber: 1,
  roomType: '',
  capacity: 1
})

// 状态更新表单
const statusForm = reactive({
  status: ''
})

// 当前选中的房间
const currentRoom = ref({})

// 获取房间类型文本
const getRoomTypeText = (type) => {
  const types = {
    1: '单人间',
    2: '双人间',
    3: '三人间',
    4: '四人间'
  }
  return types[type] || '未知'
}

// 获取状态文本
const getStatusText = (row) => {
  // 如果当前入住人数为0，则显示为空闲
  if (row.currentOccupancy === 0) {
    return '空闲'
  }
  
  const statusMap = {
    0: '空闲',
    1: '已入住',
    2: '维护中',
    3: '已停用'
  }
  return statusMap[row.status] || '未知'
}

// 获取状态对应的标签类型
const getStatusType = (row) => {
  // 如果当前入住人数为0，则使用success类型（绿色）
  if (row.currentOccupancy === 0) {
    return 'success'
  }
  
  const typeMap = {
    0: 'success',
    1: 'primary',
    2: 'warning',
    3: 'danger'
  }
  return typeMap[row.status] || 'info'
}

// 获取护理等级文本
const getCareLevelText = (level) => {
  const levels = {
    1: '一级护理',
    2: '二级护理',
    3: '三级护理'
  }
  return levels[level] || '未知'
}

// 获取房间类型标签类型
const getRoomTypeTag = (type) => {
  const tagMap = {
    1: 'success',
    2: 'primary',
    3: 'warning',
    4: 'danger'
  }
  return tagMap[type] || 'info'
}

// 获取入住率颜色
const getOccupancyColor = (row) => {
  const rate = ((row.currentOccupancy || 0) / row.maxCapacity) * 100
  if (rate === 0) return '#909399'
  if (rate <= 50) return '#67c23a'
  if (rate <= 80) return '#e6a23c'
  return '#f56c6c'
}

// 搜索
const handleSearch = () => {
  pageNum.value = 1
  fetchRoomList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

// 获取房间列表
const fetchRoomList = async () => {
  try {
    const res = await getRoomList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    })
    console.log('房间列表响应:', res) // 添加日志
    if (res && res.list) {  // 直接检查 res.list
      roomList.value = res.list
      total.value = res.total
    } else {
      console.error('响应数据格式不正确:', res)
      ElMessage.error('数据格式不正确')
    }
  } catch (error) {
    console.error('获取房间列表失败:', error)
    ElMessage.error('获取房间列表失败')
  }
}

// 添加房间
const handleAdd = () => {
  addDialogVisible.value = true
}

// 提交添加
const submitAdd = async () => {
  try {
    // 表单验证
    if (!addForm.roomNumber) {
      ElMessage.warning('请输入房间号')
      return
    }
    if (!addForm.roomType) {
      ElMessage.warning('请选择房间类型')
      return
    }
    
    await addRoom(addForm)
    ElMessage.success('添加成功')
    addDialogVisible.value = false
    // 重置表单
    Object.assign(addForm, {
      roomNumber: '',
      floorNumber: 1,
      roomType: '',
      capacity: 1
    })
    fetchRoomList()
  } catch (error) {
    ElMessage.error('添加失败')
  }
}

// 更新状态
const handleUpdateStatus = (row) => {
  currentRoom.value = row
  statusForm.status = row.status
  statusDialogVisible.value = true
}

// 提交状态更新
const submitStatusUpdate = async () => {
  try {
    if (!statusForm.status && statusForm.status !== 0) {
      ElMessage.warning('请选择新状态')
      return
    }
    
    await updateRoomStatus(currentRoom.value.id, statusForm.status)
    ElMessage.success('更新成功')
    statusDialogVisible.value = false
    fetchRoomList()
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

// 编辑房间
const handleEdit = (row) => {
  // TODO: 实现编辑功能
  ElMessage.info('编辑功能待实现')
}

// 分页大小改变
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchRoomList()
}

// 页码改变
const handleCurrentChange = (val) => {
  pageNum.value = val
  fetchRoomList()
}

onMounted(() => {
  fetchRoomList()
})
</script>

<style lang="scss" scoped>
.room-list-container {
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

// 卡片头部样式
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;

  .header-icon {
    color: #409eff;
  }

  .total-tag {
    margin-left: auto;
  }
}

// 搜索卡片样式
.search-card {
  margin-bottom: 24px;
  border-radius: 12px;
  overflow: hidden;

  .search-form {
    .form-select, .form-number {
      width: 160px;

      :deep(.el-input__wrapper) {
        border-radius: 8px;
        transition: all 0.3s ease;

        &:hover {
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
      }
    }
  }
}

// 表格卡片样式
.table-card {
  border-radius: 12px;
  overflow: hidden;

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

    .room-number {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: center;

      .room-icon {
        color: #409eff;
      }
    }

    .occupancy-info {
      .occupancy-text {
        font-size: 14px;
        margin-bottom: 4px;

        .current {
          color: #409eff;
          font-weight: 600;
        }

        .separator {
          color: #909399;
          margin: 0 4px;
        }

        .max {
          color: #606266;
        }
      }
    }
  }
}

.pagination-container {
  margin-top: 24px;
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

// 响应式设计
@media (max-width: 768px) {
  .room-list-container {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;

      .header-right {
        width: 100%;

        .el-button {
          width: 100%;
        }
      }
    }
  }

  .search-form {
    .el-form-item {
      margin-bottom: 16px;

      .form-select, .form-number {
        width: 100%;
      }
    }
  }
}
</style>