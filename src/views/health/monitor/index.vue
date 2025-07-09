<template>
  <div class="health-monitor">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>体征监测</span>
          <el-button type="primary" @click="handleAdd">新增检测</el-button>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="老人姓名">
          <el-input v-model="searchForm.name" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input v-model="searchForm.roomId" placeholder="请输入房间号" clearable />
        </el-form-item>
        <el-form-item label="检测状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="未检测" value="0" />
            <el-option label="已检测" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="name" label="老人姓名" />
        <el-table-column prop="roomId" label="房间号" />
        <el-table-column prop="status" label="检测状态">
          <template #default="{ row }">
            <el-tag :type="row.status === '1' ? 'success' : 'info'">
              {{ row.status === '1' ? '已检测' : '未检测' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkTime" label="检测时间" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleCheck(row)"
              :disabled="row.status === '1'"
            >
              检测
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
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 检测对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="体征检测信息录入"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="form" label-width="100px">
        <el-form-item label="体温(℃)" required>
          <el-input v-model="form.temperature" type="number" placeholder="请输入体温" />
        </el-form-item>
        <el-form-item label="血压(mmHg)" required>
          <el-input v-model="form.bloodPressure" placeholder="请输入血压" />
        </el-form-item>
        <el-form-item label="心率(次/分)" required>
          <el-input v-model="form.heartRate" type="number" placeholder="请输入心率" />
        </el-form-item>
        <el-form-item label="血糖(mmol/L)">
          <el-input v-model="form.bloodSugar" type="number" placeholder="请输入血糖" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="loading" @click="handleSubmit">提交</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 提交成功弹窗 -->
    <el-dialog
      v-model="successDialogVisible"
      title="提交成功"
      width="400px"
      :close-on-click-modal="false"
      :show-close="false"
      :close-on-press-escape="false"
    >
      <div style="text-align: center; padding: 20px 0;">
        <el-icon size="60" color="#67C23A" style="margin-bottom: 20px;">
          <CircleCheck />
        </el-icon>
        <p style="font-size: 18px; margin: 0;">检测信息提交成功</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getElderHealthCheckList, submitHealthCheck } from '@/api/health'
import dayjs from 'dayjs'

const router = useRouter()

// 搜索表单
const searchForm = reactive({
  name: '',
  roomId: '',
  status: ''
})

// 表格数据
const tableData = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 对话框
const dialogVisible = ref(false)
const successDialogVisible = ref(false)
const currentRecord = ref({})
const form = reactive({
  temperature: '',
  bloodPressure: '',
  heartRate: '',
  bloodSugar: '',
  remarks: ''
})

// 表单验证规则
const rules = {
  bloodPressure: [
    { required: true, message: '请输入血压值', trigger: 'blur' },
    { pattern: /^\d{2,3}\/\d{2,3}$/, message: '请输入正确的血压格式，如：120/80', trigger: 'blur' }
  ],
  heartRate: [
    { required: true, message: '请输入心率值', trigger: 'blur' },
    { pattern: /^\d{2,3}$/, message: '请输入正确的心率值', trigger: 'blur' }
  ],
  temperature: [
    { required: true, message: '请输入体温值', trigger: 'blur' },
    { pattern: /^\d{2}\.\d$/, message: '请输入正确的体温值，如：36.5', trigger: 'blur' }
  ],
  bloodSugar: [
    { required: true, message: '请输入血糖值', trigger: 'blur' },
    { pattern: /^\d{1,2}\.\d$/, message: '请输入正确的血糖值，如：5.6', trigger: 'blur' }
  ],
  oxygenSaturation: [
    { required: true, message: '请输入血氧饱和度', trigger: 'blur' },
    { pattern: /^\d{2,3}$/, message: '请输入正确的血氧饱和度', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const res = await getElderHealthCheckList({
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      ...searchForm
    })
    if (res.code === 0) {
      tableData.value = res.data.items
      total.value = res.data.total
    } else {
      ElMessage.error(res.message || '获取数据失败')
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

// 打开检测对话框
const handleCheck = (row) => {
  currentRecord.value = row
  dialogVisible.value = true
}

// 查看历史记录
const handleViewHistory = (row) => {
  router.push({
    path: '/dashboard/health/records',
    query: { elderlyId: row.id }
  })
}

// 处理提交
const handleSubmit = async () => {
  if (!form.temperature || !form.bloodPressure || !form.heartRate) {
    ElMessage.warning('请填写必要的检测信息')
    return
  }
  
  try {
    loading.value = true
    // 模拟提交成功
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 更新表格中的检测状态
    const index = tableData.value.findIndex(item => item.id === currentRecord.value.id)
    if (index !== -1) {
      tableData.value[index].status = '1'  // 修改为 '1' 以匹配已检测状态
      tableData.value[index].checkTime = dayjs().format('YYYY-MM-DD HH:mm:ss')  // 使用 dayjs 格式化时间
    }
    
    // 显示成功提示
    successDialogVisible.value = true
    dialogVisible.value = false
    
    // 延迟关闭成功提示
    setTimeout(() => {
      successDialogVisible.value = false
      // 重置表单
      Object.assign(form, {
        temperature: '',
        bloodPressure: '',
        heartRate: '',
        bloodSugar: '',
        remarks: ''
      })
    }, 2000)
    
  } catch (error) {
    ElMessage.error('提交失败')
  } finally {
    loading.value = false
  }
}

// 新增检测
const handleAdd = () => {
  dialogVisible.value = true
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.health-monitor {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style> 