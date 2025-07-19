<template>
  <div class="room-maintenance">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Setting /></el-icon>
            房间维护
          </h2>
          <p class="page-description">管理房间维护工作，确保设施设备正常运行</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="handleAdd" :icon="Plus">
            新增维护
          </el-button>
        </div>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Search /></el-icon>
          <span class="header-title">筛选条件</span>
        </div>
      </template>
      <el-form :inline="true" :model="queryParams" ref="queryForm" class="search-form">
        <el-form-item label="房间号">
          <el-input
            v-model="queryParams.roomNumber"
            placeholder="请输入房间号"
            clearable
            @keyup.enter="handleQuery"
            class="form-input"
          />
        </el-form-item>
        <el-form-item label="维护状态">
          <el-select v-model="queryParams.status" placeholder="请选择维护状态" clearable class="form-select">
            <el-option label="待处理" :value="0" />
            <el-option label="处理中" :value="1" />
            <el-option label="已完成" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery" :icon="Search">
            查询
          </el-button>
          <el-button @click="resetQuery" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Grid /></el-icon>
          <span class="header-title">维护记录</span>
          <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="maintenanceList"
        class="modern-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="序号" width="70" align="center">
          <template #default="scope">
            <div class="index-cell">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="roomNumber" label="房间号" width="120" align="center">
          <template #default="scope">
            <div class="room-number">
              <el-icon class="room-icon"><House /></el-icon>
              <span>{{ scope.row.roomNumber }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="type" label="维护类型" width="140" align="center">
          <template #default="scope">
            <el-tag :type="getMaintenanceTypeTag(scope.row.type)" size="small">
              {{ getMaintenanceTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="description" label="维护内容" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            <div class="maintenance-content">
              {{ scope.row.description }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="维护状态" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="reportTime" label="报修时间" width="160" align="center">
          <template #default="scope">
            <div class="time-info">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.reportTime) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="completeTime" label="完成时间" width="160" align="center">
          <template #default="scope">
            <div class="time-info" v-if="scope.row.completeTime">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.completeTime) }}</span>
            </div>
            <span v-else class="no-data">-</span>
          </template>
        </el-table-column>

        <el-table-column prop="operator" label="处理人" width="120" align="center">
          <template #default="scope">
            <div class="operator-info">
              <el-icon class="operator-icon"><User /></el-icon>
              <span>{{ scope.row.operator || '-' }}</span>
            </div>
          </template>
        </el-table-column>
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
import {
  Search,
  Refresh,
  Plus,
  Setting,
  Grid,
  House,
  Clock,
  User,
  Edit,
  View,
  Delete
} from '@element-plus/icons-vue'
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

// 格式化时间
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
          color: #e6a23c;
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
    .form-input, .form-select {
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

    .maintenance-content {
      color: #606266;
      line-height: 1.5;
    }

    .time-info {
      display: flex;
      align-items: center;
      gap: 4px;
      justify-content: center;
      font-size: 12px;
      color: #606266;

      .time-icon {
        color: #409eff;
        font-size: 12px;
      }
    }

    .operator-info {
      display: flex;
      align-items: center;
      gap: 4px;
      justify-content: center;

      .operator-icon {
        color: #67c23a;
        font-size: 14px;
      }
    }

    .no-data {
      color: #c0c4cc;
      font-style: italic;
    }
  }

  .pagination {
    margin-top: 24px;
    display: flex;
    justify-content: center;
    padding: 20px 0;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .room-maintenance {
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

      .form-input, .form-select {
        width: 100%;
      }
    }
  }
}
</style>