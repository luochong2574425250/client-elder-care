<template>
  <div class="elderly-manage">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="queryParams" ref="queryForm">
        <el-form-item label="姓名">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入姓名"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input
            v-model="queryParams.roomId"
            placeholder="请输入房间号"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="护理等级">
          <el-select v-model="queryParams.careLevel" placeholder="请选择护理等级" clearable>
            <el-option label="轻度" :value="1" />
            <el-option label="中度" :value="2" />
            <el-option label="重度" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="在住状态">
          <el-select v-model="queryParams.status" placeholder="请选择在住状态" clearable>
            <el-option label="在住" :value="1" />
            <el-option label="已退住" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><component :is="icons.Search" /></el-icon>查询
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><component :is="icons.Refresh" /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>老人列表</span>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="elderlyList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column label="序号" width="60" align="center">
          <template #default="scope">
            {{ (queryParams.pageNum) * queryParams.pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" min-width="100" />
        <el-table-column prop="gender" label="性别" width="80" align="center">
          <template #default="scope">
            {{ scope.row.gender === 1 ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="80" align="center" />
        <el-table-column prop="roomId" label="房间号" width="100" align="center" />
        <el-table-column prop="careLevel" label="护理等级" width="100" align="center">
          <template #default="scope">
            <el-tag :type="careLevelType(scope.row.careLevel)">
              {{ careLevelText(scope.row.careLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
              {{ scope.row.status === 1 ? '在住' : '已退住' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="入住时间" min-width="160" align="center" />
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleDetail(scope.row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="老人详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="姓名">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ detailData.gender === 1 ? '男' : '女' }}</el-descriptions-item>
        <el-descriptions-item label="年龄">{{ detailData.age }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ detailData.roomId }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ detailData.idCard }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人">
          {{ detailData.emergencyContact }}
        </el-descriptions-item>
        <el-descriptions-item label="紧急联系人电话">
          {{ detailData.emergencyPhone }}
        </el-descriptions-item>
        <el-descriptions-item label="护理等级">
          <el-tag :type="careLevelType(detailData.careLevel)">
            {{ careLevelText(detailData.careLevel) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="在住状态">
          <el-tag :type="detailData.status === 1 ? 'success' : 'info'">
            {{ detailData.status === 1 ? '在住' : '已退住' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="健康状况" :span="2">
          {{ detailData.healthStatus }}
        </el-descriptions-item>
        <el-descriptions-item label="入住时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="最后更新时间">{{ detailData.updateTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 添加护理记录弹窗 -->
    <el-dialog
      v-model="careDialogVisible"
      title="添加护理记录"
      width="500px"
    >
      <el-form
        ref="careFormRef"
        :model="careForm"
        :rules="careRules"
        label-width="100px"
      >
        <el-form-item label="护理类型" prop="careType">
          <el-select v-model="careForm.careType" placeholder="请选择护理类型">
            <el-option label="日常护理" :value="1" />
            <el-option label="医疗护理" :value="2" />
            <el-option label="特殊护理" :value="3" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="护理内容" prop="careContent">
          <el-input
            v-model="careForm.careContent"
            type="textarea"
            :rows="4"
            placeholder="请输入详细护理内容"
          />
        </el-form-item>
        
        <el-form-item label="护理时间" prop="careTime">
          <el-date-picker
            v-model="careForm.careTime"
            type="datetime"
            placeholder="选择护理时间"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="careForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="可选填备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="careDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCareForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getElderlyList, getElderlyDetail, addCareRecord } from '@/api/elderly'
import { Search, Plus, Refresh } from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Search: markRaw(Search),
  Plus: markRaw(Plus),
  Refresh: markRaw(Refresh)
}

// 添加当前页变量
const currentPage = ref(1)

// 查询参数
const queryParams = ref({
  pageNum: 0,
  pageSize: 10,
  name: '',
  roomId: '',
  careLevel: '',
  status: ''
})

// 数据列表
const elderlyList = ref([])
const total = ref(0)
const loading = ref(false)

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref({})

// 护理记录弹窗
const careDialogVisible = ref(false)
const careFormRef = ref(null)
const careForm = reactive({
  elderlyId: '',
  careType: '',
  careContent: '',
  careTime: '',
  remarks: ''
})

// 护理表单验证规则
const careRules = {
  careType: [{ required: true, message: '请选择护理类型' }],
  careContent: [
    { required: true, message: '请输入护理内容' },
    { min: 10, message: '内容不能少于10个字符' }
  ],
  careTime: [{ required: true, message: '请选择护理时间' }]
}

// 获取老人列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getElderlyList({
      pageNum: currentPage.value,
      pageSize: queryParams.value.pageSize,
      ...queryParams.value
    })
    if (res.code === 0) {
      elderlyList.value = res.data.items
      total.value = res.data.total
    }
  } catch (error) {
    console.error('获取老人列表失败:', error)
    ElMessage.error('获取老人列表失败')
  } finally {
    loading.value = false
  }
}

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  queryParams.value.pageNum = 0
  getList()
}

// 重置操作
const resetQuery = () => {
  currentPage.value = 1
  queryParams.value = {
    pageNum: 0,
    pageSize: 10,
    name: '',
    roomId: '',
    careLevel: '',
    status: ''
  }
  getList()
}

// 分页操作
const handleSizeChange = (val) => {
  queryParams.value.pageSize = val
  currentPage.value = 1
  queryParams.value.pageNum = 0
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  queryParams.value.pageNum = val - 1
  getList()
}

// 显示详情
const handleDetail = async (row) => {
  try {
    const res = await getElderlyDetail(row.id)
    if (res.code === 0) {
      detailData.value = res.data
      detailVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

// 显示护理弹窗
const showCareDialog = (row) => {
  careForm.elderlyId = row.id
  careDialogVisible.value = true
}

// 提交护理记录
const submitCareForm = async () => {
  await careFormRef.value.validate()
  try {
    await addCareRecord(careForm)
    ElMessage.success('添加护理记录成功')
    careDialogVisible.value = false
  } catch (error) {
    ElMessage.error('添加护理记录失败')
  }
}

// 护理等级相关方法
const getCareLevelType = (level) => {
  const types = {
    1: 'success',
    2: 'warning',
    3: 'danger'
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

const careLevelText = (level) => {
  const map = {
    1: '轻度',
    2: '中度',
    3: '重度'
  }
  return map[level] || '未知'
}

const careLevelType = (level) => {
  const map = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  }
  return map[level] || 'info'
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.elderly-manage {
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
  
  .mt-2 {
    margin-top: 8px;
  }
  
  .mx-1 {
    margin: 0 4px;
  }
}
</style> 