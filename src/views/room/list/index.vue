<template>
  <div class="room-list-container">
    <!-- 搜索表单 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="房间类型">
          <el-select v-model="searchForm.roomType" placeholder="请选择房间类型" clearable>
            <el-option label="单人间" :value="1" />
            <el-option label="双人间" :value="2" />
            <el-option label="三人间" :value="3" />
            <el-option label="四人间" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间状态">
          <el-select v-model="searchForm.status" placeholder="请选择房间状态" clearable>
            <el-option label="空闲" :value="0" />
            <el-option label="已入住" :value="1" />
            <el-option label="维护中" :value="2" />
            <el-option label="已停用" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="楼层">
          <el-input-number v-model="searchForm.floorNumber" :min="1" :max="20" placeholder="请输入楼层" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <div class="operation-buttons">
      <el-button type="primary" @click="handleAdd">添加房间</el-button>
    </div>

    <!-- 房间列表表格 -->
    <el-card>
      <el-table :data="roomList" border style="width: 100%">
        <el-table-column prop="id" label="房间ID" width="80" />
        <el-table-column prop="roomNumber" label="房间号" width="100" />
        <el-table-column prop="floorNumber" label="楼层" width="80" />
        <el-table-column prop="roomType" label="房间类型" width="100">
          <template #default="{ row }">
            {{ getRoomTypeText(row.roomType) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row)">
              {{ getStatusText(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="maxCapacity" label="容量" width="80" />
        <el-table-column prop="currentOccupancy" label="当前入住人数" width="120" />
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getRoomList, addRoom, updateRoomStatus } from '@/api/room'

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

<style scoped>
.room-list-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.operation-buttons {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style> 