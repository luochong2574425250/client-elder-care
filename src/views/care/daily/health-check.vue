<template>
  <div class="health-check-container">
    <!-- 顶部搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="老人姓名">
          <el-input v-model="searchForm.name" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input v-model="searchForm.roomId" placeholder="请输入房间号" clearable />
        </el-form-item>
        <el-form-item label="检测状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="未检测" :value="0" />
            <el-option label="已检测" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 老人列表 -->
    <el-card class="list-card">
      <el-table :data="elderList" style="width: 100%">
        <el-table-column prop="name" label="老人姓名" width="120" />
        <el-table-column prop="roomId" label="房间号" width="100" />
        <el-table-column prop="status" label="检测状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'warning' : 'success'">
              {{ row.status === 0 ? '未检测' : '已检测' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkTime" label="检测时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button 
              v-if="row.status === 0"
              type="primary" 
              size="small" 
              @click="handleCheck(row)"
            >
              健康检测
            </el-button>
            <el-button 
              type="info" 
              size="small" 
              @click="handleViewHistory(row)"
            >
              历史记录
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 健康检测对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="健康检测"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="checkFormRef"
        :model="checkForm"
        :rules="checkRules"
        label-width="100px"
      >
        <el-form-item label="老人姓名">
          <span>{{ currentElder.name }}</span>
        </el-form-item>
        <el-form-item label="房间号">
          <span>{{ currentElder.roomId }}</span>
        </el-form-item>
        <el-form-item label="血压" prop="bloodPressure">
          <el-input v-model="checkForm.bloodPressure" placeholder="请输入血压(如:120/80)" />
        </el-form-item>
        <el-form-item label="心率" prop="heartRate">
          <el-input-number 
            v-model="checkForm.heartRate" 
            :min="40" 
            :max="200"
            placeholder="请输入心率"
          />
        </el-form-item>
        <el-form-item label="体温" prop="temperature">
          <el-input-number 
            v-model="checkForm.temperature" 
            :min="35" 
            :max="42"
            :precision="1"
            placeholder="请输入体温"
          />
        </el-form-item>
        <el-form-item label="血糖" prop="bloodSugar">
          <el-input-number 
            v-model="checkForm.bloodSugar" 
            :min="2.8" 
            :max="30"
            :precision="1"
            placeholder="请输入血糖"
          />
        </el-form-item>
        <el-form-item label="血氧" prop="oxygenSaturation">
          <el-input-number 
            v-model="checkForm.oxygenSaturation" 
            :min="80" 
            :max="100"
            placeholder="请输入血氧"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="checkForm.status">
            <el-radio :label="0">正常</el-radio>
            <el-radio :label="1">异常</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="checkForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitCheck">提交</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getElderHealthCheckList, submitHealthCheck } from '@/api/care'

// 搜索表单
const searchForm = reactive({
  name: '',
  roomId: '',
  status: ''
})

// 分页数据
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 老人列表数据
const elderList = ref([])

// 对话框控制
const dialogVisible = ref(false)
const currentElder = ref({})
const checkFormRef = ref(null)

// 检测表单
const checkForm = reactive({
  elderlyId: '',
  checkTime: '',
  bloodPressure: '',
  heartRate: null,
  temperature: null,
  bloodSugar: null,
  oxygenSaturation: null,
  status: 0,
  remarks: ''
})

// 表单验证规则
const checkRules = {
  bloodPressure: [
    { required: true, message: '请输入血压', trigger: 'blur' },
    { pattern: /^\d{2,3}\/\d{2,3}$/, message: '血压格式不正确', trigger: 'blur' }
  ],
  heartRate: [
    { required: true, message: '请输入心率', trigger: 'blur' }
  ],
  temperature: [
    { required: true, message: '请输入体温', trigger: 'blur' }
  ],
  bloodSugar: [
    { required: true, message: '请输入血糖', trigger: 'blur' }
  ],
  oxygenSaturation: [
    { required: true, message: '请输入血氧', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

const loading = ref(false)
const error = ref(null)
const retryCount = ref(3)

// 获取老人列表
const getElderList = async (retry = retryCount.value) => {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    const res = await getElderHealthCheckList(params)
    if (res.code === 0) {
      elderList.value = res.data.items
      total.value = res.data.total
    } else {
      throw new Error(res.message || '获取老人列表失败')
    }
  } catch (error) {
    console.error('获取老人列表失败:', error)
    if (retry > 0) {
      ElMessage.warning(`获取数据失败，正在重试(${retry})...`)
      await new Promise(resolve => setTimeout(resolve, 1000))
      return getElderList(retry - 1)
    }
    error.value = error
    ElMessage.error(error.message || '获取老人列表失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pageNum.value = 1
  getElderList()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pageSize.value = val
  getElderList()
}

// 页码改变
const handleCurrentChange = (val) => {
  pageNum.value = val
  getElderList()
}

// 打开健康检测对话框
const handleCheck = (row) => {
  currentElder.value = row
  checkForm.elderlyId = row.id
  checkForm.checkTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
  dialogVisible.value = true
}

// 查看历史记录
const handleViewHistory = (row) => {
  if (!row.id) {
    ElMessage.warning('无法获取老人信息')
    return
  }
  
  router.push({
    path: '/health/records',
    query: { elderlyId: row.id }
  })
}

// 提交健康检测
const submitCheck = async () => {
  if (!checkFormRef.value) return
  
  try {
    await checkFormRef.value.validate()
    loading.value = true
    error.value = null
    
    const res = await submitHealthCheck(checkForm)
    if (res.code === 0) {
      ElMessage.success('提交成功')
      dialogVisible.value = false
      getElderList()
    } else {
      throw new Error(res.message || '提交失败')
    }
  } catch (error) {
    console.error('提交健康检测失败:', error)
    if (error.message) {
      ElMessage.error(error.message)
    } else {
      ElMessage.error('提交失败，请检查表单数据是否正确')
    }
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  getElderList()
})
</script>

<style scoped>
.health-check-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.list-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-input-number) {
  width: 100%;
}
</style> 