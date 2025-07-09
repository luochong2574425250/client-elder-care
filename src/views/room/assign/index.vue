<template>
  <div class="room-assign">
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
        <el-form-item label="房间类型">
          <el-select v-model="queryParams.roomType" placeholder="请选择房间类型" clearable>
            <el-option label="单人间" :value="1" />
            <el-option label="双人间" :value="2" />
            <el-option label="三人间" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="使用状态">
          <el-select v-model="queryParams.status" placeholder="请选择使用状态" clearable>
            <el-option label="空闲" :value="0" />
            <el-option label="已分配" :value="1" />
            <el-option label="维护中" :value="2" />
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
            <el-icon><Plus /></el-icon>新增房间
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>房间列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><component :is="icons.Plus" /></el-icon>新增房间
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="roomList"
        border
        stripe
      >
        <el-table-column type="index" label="序号" width="60" align="center">
          <template #default="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="roomNumber" label="房间号" width="100" align="center" />
        <el-table-column prop="roomType" label="房间类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getRoomTypeType(scope.row.roomType)">
              {{ getRoomTypeLabel(scope.row.roomType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="capacity" label="容纳人数" width="100" align="center" />
        <el-table-column prop="occupied" label="已住人数" width="100" align="center" />
        <el-table-column prop="status" label="使用状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="floor" label="所在楼层" width="100" align="center" />
        <el-table-column prop="facilities" label="设施配置" min-width="150">
          <template #default="scope">
            <el-tag
              v-for="facility in scope.row.facilities"
              :key="facility"
              size="small"
              class="mx-1"
            >
              {{ facility }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              :disabled="scope.row.status === 2"
              @click="handleAssign(scope.row)"
            >
              分配房间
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
              :disabled="scope.row.occupied > 0"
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增房间' : '分配房间'"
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
            <el-input v-model="form.roomNumber" placeholder="请输入房间号" />
          </el-form-item>
          <el-form-item label="房间类型" prop="roomType">
            <el-select v-model="form.roomType" placeholder="请选择房间类型">
              <el-option label="单人间" :value="1" />
              <el-option label="双人间" :value="2" />
              <el-option label="三人间" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="所在楼层" prop="floor">
            <el-input-number v-model="form.floor" :min="1" :max="20" />
          </el-form-item>
          <el-form-item label="设施配置" prop="facilities">
            <el-select
              v-model="form.facilities"
              multiple
              placeholder="请选择设施配置"
            >
              <el-option label="空调" value="空调" />
              <el-option label="电视" value="电视" />
              <el-option label="冰箱" value="冰箱" />
              <el-option label="洗衣机" value="洗衣机" />
              <el-option label="热水器" value="热水器" />
              <el-option label="呼叫器" value="呼叫器" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注" prop="remarks">
            <el-input
              v-model="form.remarks"
              type="textarea"
              :rows="2"
              placeholder="请输入备注信息"
            />
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="房间号">
            <span>{{ form.roomNumber }}</span>
          </el-form-item>
          <el-form-item label="房间类型">
            <el-tag :type="getRoomTypeType(form.roomType)">
              {{ getRoomTypeLabel(form.roomType) }}
            </el-tag>
          </el-form-item>
          <el-form-item label="已住人数">
            <span>{{ form.occupied }}/{{ form.capacity }}</span>
          </el-form-item>
          <el-form-item label="选择老人" prop="elderlyId">
            <el-select 
              v-model="form.elderlyId" 
              placeholder="请选择老人"
              filterable
            >
              <el-option
                v-for="item in elderlyOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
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
      title="房间详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="房间号">{{ detailData.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="房间类型">
          <el-tag :type="getRoomTypeType(detailData.roomType)">
            {{ getRoomTypeLabel(detailData.roomType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="容纳人数">{{ detailData.capacity }}</el-descriptions-item>
        <el-descriptions-item label="已住人数">{{ detailData.occupied }}</el-descriptions-item>
        <el-descriptions-item label="使用状态">
          <el-tag :type="getStatusType(detailData.status)">
            {{ getStatusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="所在楼层">{{ detailData.floor }}</el-descriptions-item>
        <el-descriptions-item label="设施配置" :span="2">
          <el-tag
            v-for="facility in detailData.facilities"
            :key="facility"
            size="small"
            class="mx-1"
          >
            {{ facility }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ detailData.remarks }}
        </el-descriptions-item>
      </el-descriptions>

      <template v-if="detailData.residents && detailData.residents.length > 0">
        <div class="residents-list">
          <h4>入住老人</h4>
          <el-table :data="detailData.residents" border stripe>
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="gender" label="性别" width="80">
              <template #default="scope">
                {{ scope.row.gender === 1 ? '男' : '女' }}
              </template>
            </el-table-column>
            <el-table-column prop="age" label="年龄" width="80" />
            <el-table-column prop="careLevel" label="护理等级" width="100">
              <template #default="scope">
                <el-tag :type="getCareLevelType(scope.row.careLevel)">
                  {{ getCareLevelLabel(scope.row.careLevel) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="checkInTime" label="入住时间" width="160" />
          </el-table>
        </div>
      </template>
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
  roomType: '',
  status: ''
})

// 数据列表
const roomList = ref([])
const total = ref(0)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 老人选项
const elderlyOptions = ref([])

// 弹窗控制
const dialogVisible = ref(false)
const dialogType = ref('add')
const detailVisible = ref(false)
const formRef = ref(null)
const detailData = ref({})

// 表单数据
const form = reactive({
  roomNumber: '',
  roomType: '',
  floor: 1,
  facilities: [],
  remarks: '',
  elderlyId: ''
})

// 表单验证规则
const rules = {
  roomNumber: [{ required: true, message: '请输入房间号' }],
  roomType: [{ required: true, message: '请选择房间类型' }],
  floor: [{ required: true, message: '请输入所在楼层' }],
  elderlyId: [{ required: true, message: '请选择老人' }]
}

// 示例数据
const mockRooms = [
  {
    id: 1,
    roomNumber: '101',
    roomType: 1,
    capacity: 1,
    occupied: 1,
    status: 1,
    floor: 1,
    facilities: ['空调', '电视', '冰箱', '热水器', '呼叫器'],
    remarks: '靠近电梯，方便出行',
    residents: [
      {
        id: 1,
        name: '张大爷',
        gender: 1,
        age: 75,
        careLevel: 2,
        checkInTime: '2023-01-15 10:00:00'
      }
    ]
  },
  {
    id: 2,
    roomNumber: '102',
    roomType: 2,
    capacity: 2,
    occupied: 1,
    status: 1,
    floor: 1,
    facilities: ['空调', '电视', '热水器', '呼叫器'],
    remarks: '靠近护士站',
    residents: [
      {
        id: 2,
        name: '李奶奶',
        gender: 2,
        age: 68,
        careLevel: 1,
        checkInTime: '2023-02-20 14:30:00'
      }
    ]
  },
  {
    id: 3,
    roomNumber: '103',
    roomType: 3,
    capacity: 3,
    occupied: 2,
    status: 1,
    floor: 1,
    facilities: ['空调', '电视', '热水器', '呼叫器'],
    remarks: '',
    residents: [
      {
        id: 3,
        name: '王大爷',
        gender: 1,
        age: 82,
        careLevel: 3,
        checkInTime: '2023-03-10 09:15:00'
      },
      {
        id: 4,
        name: '赵奶奶',
        gender: 2,
        age: 76,
        careLevel: 2,
        checkInTime: '2023-03-15 11:20:00'
      }
    ]
  },
  {
    id: 4,
    roomNumber: '201',
    roomType: 1,
    capacity: 1,
    occupied: 0,
    status: 0,
    floor: 2,
    facilities: ['空调', '电视', '冰箱', '热水器', '呼叫器'],
    remarks: '新装修房间',
    residents: []
  },
  {
    id: 5,
    roomNumber: '202',
    roomType: 2,
    capacity: 2,
    occupied: 0,
    status: 2,
    floor: 2,
    facilities: ['空调', '电视', '热水器', '呼叫器'],
    remarks: '设施维护中',
    residents: []
  }
]

// 示例老人数据
const mockElderly = [
  { id: 5, name: '刘大爷', roomId: null },
  { id: 6, name: '陈奶奶', roomId: null },
  { id: 7, name: '周大爷', roomId: null },
  { id: 8, name: '吴奶奶', roomId: null }
]

// 获取房间列表
const getList = () => {
  loading.value = true
  try {
    // 模拟API调用
    setTimeout(() => {
      // 过滤数据
      let filteredData = [...mockRooms]
      
      if (queryParams.value.roomNumber) {
        filteredData = filteredData.filter(item => 
          item.roomNumber.includes(queryParams.value.roomNumber)
        )
      }
      
      if (queryParams.value.roomType) {
        filteredData = filteredData.filter(item => 
          item.roomType === queryParams.value.roomType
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
      roomList.value = filteredData.slice(start, end)
      total.value = filteredData.length
      
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('获取房间列表失败:', error)
    ElMessage.error('获取房间列表失败')
    loading.value = false
  }
}

// 加载老人选项
const loadElderlyOptions = () => {
  elderlyOptions.value = mockElderly.map(item => ({
    value: item.id,
    label: `${item.name} (未分配房间)`
  }))
}

// 房间类型相关方法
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

// 状态相关方法
const getStatusType = (status) => {
  const types = {
    0: 'info',     // 空闲
    1: 'success',  // 已分配
    2: 'warning'   // 维护中
  }
  return types[status] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    0: '空闲',
    1: '已分配',
    2: '维护中'
  }
  return labels[status] || '未知'
}

// 护理等级相关方法
const getCareLevelType = (level) => {
  const types = {
    1: 'success',  // 轻度护理
    2: 'warning',  // 中度护理
    3: 'danger'    // 重度护理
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

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  getList()
}

// 重置操作
const resetQuery = () => {
  queryParams.value = {
    roomNumber: '',
    roomType: '',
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

// 新增房间
const handleAdd = () => {
  dialogType.value = 'add'
  Object.assign(form, {
    roomNumber: '',
    roomType: '',
    floor: 1,
    facilities: [],
    remarks: ''
  })
  dialogVisible.value = true
}

// 分配房间
const handleAssign = (row) => {
  dialogType.value = 'assign'
  Object.assign(form, {
    roomNumber: row.roomNumber,
    roomType: row.roomType,
    capacity: row.capacity,
    occupied: row.occupied,
    elderlyId: ''
  })
  dialogVisible.value = true
}

// 查看详情
const viewDetail = (row) => {
  detailData.value = row
  detailVisible.value = true
}

// 删除房间
const handleDelete = (row) => {
  ElMessageBox.confirm(
    '确定要删除该房间吗？',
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
      // 模拟分配操作
      ElMessage.success('分配成功')
    }
    dialogVisible.value = false
    getList()
  } catch (error) {
    ElMessage.error(dialogType.value === 'add' ? '添加失败' : '分配失败')
  }
}

onMounted(() => {
  getList()
  loadElderlyOptions()
})
</script>

<style lang="scss" scoped>
.room-assign {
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

  .residents-list {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #EBEEF5;

    h4 {
      margin-bottom: 16px;
      color: #606266;
    }
  }
  
  .mx-1 {
    margin: 0 4px;
  }
}
</style> 