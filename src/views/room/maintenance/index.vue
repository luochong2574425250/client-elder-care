<template>
  <div class="room-maintenance">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="queryParams" ref="queryForm">
        <el-form-item label="房间号">
          <el-input
            v-model="queryParams.roomNumber"
            placeholder="请输入房间号"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="维护状态">
          <el-select v-model="queryParams.status" placeholder="请选择维护状态" clearable>
            <el-option label="待处理" :value="0" />
            <el-option label="处理中" :value="1" />
            <el-option label="已完成" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增维护
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>维护记录</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增维护
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="maintenanceList"
        border
        stripe
      >
        <el-table-column type="index" label="序号" width="60" align="center">
          <template #default="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="roomNumber" label="房间号" width="100" align="center" />
        <el-table-column prop="type" label="维护类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getMaintenanceTypeTag(scope.row.type)">
              {{ getMaintenanceTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="维护内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="维护状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportTime" label="报修时间" width="160" align="center" />
        <el-table-column prop="completeTime" label="完成时间" width="160" align="center" />
        <el-table-column prop="operator" label="处理人" width="100" align="center" />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link
              :disabled="scope.row.status === 2"
              @click="handleProcess(scope.row)"
            >
              处理
            </el-button>
            <el-button 
              type="primary" 
              link
              @click="viewDetail(scope.row)"
            >
              查看详情
            </el-button>
            <el-button 
              type="danger" 
              link
              :disabled="scope.row.status !== 0"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/处理弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增维护' : '处理维护'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <template v-if="dialogType === 'add'">
          <el-form-item label="房间号" prop="roomNumber">
            <el-select 
              v-model="form.roomNumber" 
              placeholder="请选择房间"
              filterable
            >
              <el-option
                v-for="item in roomOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="维护类型" prop="type">
            <el-select v-model="form.type" placeholder="请选择维护类型">
              <el-option label="水电维修" :value="1" />
              <el-option label="家具维修" :value="2" />
              <el-option label="空调维修" :value="3" />
              <el-option label="其他" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="维护内容" prop="description">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="3"
              placeholder="请输入维护内容"
            />
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="房间号">
            <span>{{ form.roomNumber }}</span>
          </el-form-item>
          <el-form-item label="维护类型">
            <el-tag :type="getMaintenanceTypeTag(form.type)">
              {{ getMaintenanceTypeLabel(form.type) }}
            </el-tag>
          </el-form-item>
          <el-form-item label="维护内容">
            <span>{{ form.description }}</span>
          </el-form-item>
          <el-form-item label="处理结果" prop="result">
            <el-input
              v-model="form.result"
              type="textarea"
              :rows="3"
              placeholder="请输入处理结果"
            />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="维护详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="房间号">{{ detailData.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="维护类型">
          <el-tag :type="getMaintenanceTypeTag(detailData.type)">
            {{ getMaintenanceTypeLabel(detailData.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="维护内容" :span="2">
          {{ detailData.description }}
        </el-descriptions-item>
        <el-descriptions-item label="维护状态">
          <el-tag :type="getStatusType(detailData.status)">
            {{ getStatusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="报修时间">{{ detailData.reportTime }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ detailData.completeTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ detailData.operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理结果" :span="2">
          {{ detailData.result || '-' }}
        </el-descriptions-item 10:-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 将图标组件标记为非响应式
const icons = {
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Plus: markRaw(Plus)
}

// 查询参数
const queryParams = ref({
  roomNumber: '',
  status: ''
})

// 数据列表
const maintenanceList = ref([])
const total = ref(0)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 房间选项
const roomOptions = ref([])

// 弹窗控制
const dialogVisible = ref(false)
const dialogType = ref('add')
const detailVisible = ref(false)
const formRef = ref(null)
const detailData = ref({})

// 表单数据
const form = reactive({
  roomNumber: '',
  type: '',
  description: '',
  result: ''
})

// 表单验证规则
const rules = {
  roomNumber: [{ required: true, message: '请选择房间' }],
  type: [{ required: true, message: '请选择维护类型' }],
  description: [{ required: true, message: '请输入维护内容' }],
  result: [{ required: true, message: '请输入处理结果' }]
}

// 示例数据
const mockMaintenance = [
  {
    id: 1,
    roomNumber: '101',
    type: 1,
    description: '空调不制冷，需要维修',
    status: 2,
    reportTime: '2025-03-15 08:32:45',
    completeTime: '2025-03-20 15:36:42',
    operator: '张师傅',
    result: '更换空调滤网，清洗冷凝器，恢复正常制冷'
  },
  {
    id: 2,
    roomNumber: '102',
    type: 2,
    description: '床头柜抽屉损坏',
    status: 1,
    reportTime: '2025-03-18 14:15:23',
    completeTime: '',
    operator: '李师傅',
    result: ''
  },
  {
    id: 3,
    roomNumber: '103',
    type: 3,
    description: '水龙头漏水',
    status: 0,
    reportTime: '2025-03-22 10:48:37',
    completeTime: '',
    operator: '',
    result: ''
  }
]

// 示例房间数据
const mockRooms = [
  { id: 1, roomNumber: '101' },
  { id: 2, roomNumber: '102' },
  { id: 3, roomNumber: '103' },
  { id: 4, roomNumber: '201' },
  { id: 5, roomNumber: '202' }
]

// 获取维护列表
const getList = () => {
  loading.value = true
  try {
    // 模拟API调用
    setTimeout(() => {
      // 过滤数据
      let filteredData = [...mockMaintenance]
      
      if (queryParams.value.roomNumber) {
        filteredData = filteredData.filter(item => 
          item.roomNumber.includes(queryParams.value.roomNumber)
        )
      }
      
      if (queryParams.value.status !== '') {
        filteredData = filteredData.filter(item => 
          item.status === queryParams.value.status
        )
      }
      
      // 分页处理
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      maintenanceList.value = filteredData.slice(start, end)
      total.value = filteredData.length
      
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('获取维护列表失败:', error)
    ElMessage.error('获取维护列表失败')
    loading.value = false
  }
}

// 加载房间选项
const loadRoomOptions = () => {
  roomOptions.value = mockRooms.map(item => ({
    value: item.roomNumber,
    label: item.roomNumber
  }))
}

// 维护类型相关方法
const getMaintenanceTypeTag = (type) => {
  const types = {
    1: 'warning',  // 水电维修
    2: 'info',     // 家具维修
    3: 'danger',   // 空调维修
    4: 'success'   // 其他
  }
  return types[type] || 'info'
}

const getMaintenanceTypeLabel = (type) => {
  const labels = {
    1: '水电维修',
    2: '家具维修',
    3: '空调维修',
    4: '其他'
  }
  return labels[type] || '未知'
}

// 状态相关方法
const getStatusType = (status) => {
  const types = {
    0: 'info',     // 待处理
    1: 'warning',  // 处理中
    2: 'success'   // 已完成
  }
  return types[status] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    0: '待处理',
    1: '处理中',
    2: '已完成'
  }
  return labels[status] || '未知'
}

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  getList()
}

// 重置操作
const resetQuery = () => {
  queryParams.value = {
    roomNumber: '',
    status: ''
  }
  currentPage.value = 1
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

// 新增维护
const handleAdd = () => {
  dialogType.value = 'add'
  Object.assign(form, {
    roomNumber: '',
    type: '',
    description: ''
  })
  dialogVisible.value = true
}

// 处理维护
const handleProcess = (row) => {
  dialogType.value = 'process'
  Object.assign(form, {
    roomNumber: row.roomNumber,
    type: row.type,
    description: row.description,
    result: ''
  })
  dialogVisible.value = true
}

// 查看详情
const viewDetail = (row) => {
  detailData.value = row
  detailVisible.value = true
}

// 删除维护
const handleDelete = (row) => {
  ElMessageBox.confirm(
    '确定要删除该维护记录吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 模拟删除操作
    ElMessage.success('删除成功')
    getList()
  }).catch(() => {
    // 取消删除
  })
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  try {
    if (dialogType.value === 'add') {
      // 模拟添加操作
      ElMessage.success('添加成功')
    } else {
      // 模拟处理操作
      ElMessage.success('处理成功')
    }
    dialogVisible.value = false
    getList()
  } catch (error) {
    ElMessage.error(dialogType.value === 'add' ? '添加失败' : '处理失败')
  }
}

onMounted(() => {
  getList()
  loadRoomOptions()
})
</script>

<style lang="scss" scoped>
.room-maintenance {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style> 