<template>
  <div class="checkout-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退住申请列表</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="queryParams" ref="queryForm" :inline="true">
        <el-form-item label="申请编号">
          <el-input v-model="queryParams.applyId" placeholder="请输入申请编号" clearable />
        </el-form-item>
        <el-form-item label="老人姓名">
          <el-input v-model="queryParams.name" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input v-model="queryParams.roomId" placeholder="请输入房间号" clearable />
        </el-form-item>
        <el-form-item label="申请状态">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已驳回" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="退住类型">
          <el-select v-model="queryParams.type" placeholder="请选择类型" clearable>
            <el-option label="正常退住" :value="1" />
            <el-option label="医疗转院" :value="2" />
            <el-option label="特殊原因" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        border
      >
        <el-table-column prop="applyId" label="申请编号" width="180" />
        <el-table-column prop="elderlyName" label="老人姓名" width="120" />
        <el-table-column prop="roomId" label="房间号" width="100" />
        <el-table-column label="退住类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkoutTime" label="预计退住时间" width="180" />
        <el-table-column prop="reason" label="退住原因" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button 
              v-if="row.status === 0"
              type="primary" 
              link
              @click="handleApply(row)"
            >
              审批
            </el-button>
            <el-button 
              type="primary" 
              link
              @click="handleDetail(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 审批/详情弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isDetail ? '退住详情 - ' + currentCheckout.applyId : '退住审批 - ' + currentCheckout.applyId"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="申请编号">{{ currentCheckout.applyId }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ currentCheckout.createTime }}</el-descriptions-item>
        <el-descriptions-item label="老人姓名">{{ currentCheckout.elderlyInfo?.name }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ currentCheckout.elderlyInfo?.roomId }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人">{{ currentCheckout.elderlyInfo?.emergencyContact }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系电话">{{ currentCheckout.elderlyInfo?.emergencyPhone }}</el-descriptions-item>
        <el-descriptions-item label="退住类型">{{ getTypeText(currentCheckout.type) }}</el-descriptions-item>
        <el-descriptions-item label="预计退住时间">{{ currentCheckout.checkoutTime }}</el-descriptions-item>
        <el-descriptions-item label="退住原因" :span="2">{{ currentCheckout.reason }}</el-descriptions-item>
        <el-descriptions-item label="备注说明" :span="2">{{ currentCheckout.remarks }}</el-descriptions-item>
        <el-descriptions-item v-if="currentCheckout.status !== 0" label="处理意见" :span="2">{{ currentCheckout.handleOpinion }}</el-descriptions-item>
      </el-descriptions>

      <el-form v-if="!isDetail && currentCheckout.status === 0" :model="handleForm" label-width="80px" style="margin-top: 20px">
        <el-form-item label="处理意见">
          <el-input
            v-model="handleForm.handleOpinion"
            type="textarea"
            :rows="3"
            placeholder="请输入处理意见"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
          <template v-if="!isDetail && currentCheckout.status === 0">
            <el-button type="danger" @click="handleReject">拒绝</el-button>
            <el-button type="primary" @click="handleApprove">通过</el-button>
          </template>
        </span>
      </template>
    </el-dialog>

    <!-- 审核成功弹窗 -->
    <el-dialog
      v-model="successDialogVisible"
      title="审核成功"
      width="400px"
      :close-on-click-modal="false"
      :show-close="false"
      :close-on-press-escape="false"
    >
      <div style="text-align: center; padding: 20px 0;">
        <el-icon size="60" color="#67C23A" style="margin-bottom: 20px;">
          <CircleCheck />
        </el-icon>
        <p style="font-size: 18px; margin: 0;">审核已通过</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { getCheckoutList, handleCheckout } from '@/api/checkout'

const router = useRouter()
const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const dateRange = ref([])

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  applyId: '',
  name: '',
  roomId: '',
  status: '',
  type: '',
  startTime: '',
  endTime: ''
})

// 弹窗相关
const dialogVisible = ref(false)
const successDialogVisible = ref(false)
const currentCheckout = ref({})
const handleForm = reactive({
  handleOpinion: ''
})
const isDetail = ref(false)

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const res = await getCheckoutList(queryParams)
    if (res.code === 0) {
      tableData.value = res.data.items
      total.value = res.data.total
    }
  } catch (error) {
    console.error('获取退住申请列表失败:', error)
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

// 查询操作
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

// 重置查询
const resetQuery = () => {
  dateRange.value = []
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    applyId: '',
    name: '',
    roomId: '',
    status: '',
    type: '',
    startTime: '',
    endTime: ''
  })
  getList()
}

// 日期范围变化
const handleDateChange = (val) => {
  if (val) {
    queryParams.startTime = val[0]
    queryParams.endTime = val[1]
  } else {
    queryParams.startTime = ''
    queryParams.endTime = ''
  }
}

// 分页操作
const handleSizeChange = (val) => {
  queryParams.pageSize = val
  getList()
}

const handleCurrentChange = (val) => {
  queryParams.pageNum = val
  getList()
}

// 处理审批
const handleApply = (row) => {
  if (row.status !== 0) {
    ElMessage.warning('该申请已处理')
    return
  }
  currentCheckout.value = row
  handleForm.handleOpinion = ''
  isDetail.value = false
  dialogVisible.value = true
}

// 查看详情
const handleDetail = (row) => {
  currentCheckout.value = row
  isDetail.value = true
  dialogVisible.value = true
}

// 获取类型标签
const getTypeTag = (type) => {
  const tags = {
    1: '',
    2: 'warning',
    3: 'danger'
  }
  return tags[type] || ''
}

const getTypeLabel = (type) => {
  const labels = {
    1: '正常退住',
    2: '医疗转院',
    3: '特殊原因'
  }
  return labels[type] || '未知'
}

// 获取状态标签
const getStatusTag = (status) => {
  const tags = {
    0: 'info',
    1: 'success',
    2: 'danger'
  }
  return tags[status] || ''
}

const getStatusLabel = (status) => {
  const labels = {
    0: '待审核',
    1: '已通过',
    2: '已驳回'
  }
  return labels[status] || '未知'
}

// 获取退住类型文本
const getTypeText = (type) => {
  const types = {
    1: '正常退住',
    2: '转院',
    3: '其他'
  }
  return types[type] || '未知'
}

// 处理通过
const handleApprove = async () => {
  if (!handleForm.handleOpinion) {
    ElMessage.warning('请输入处理意见')
    return
  }
  try {
    // 模拟审核成功
    successDialogVisible.value = true
    dialogVisible.value = false
    // 延迟关闭成功弹窗
    setTimeout(() => {
      successDialogVisible.value = false
      getList()
    }, 2000)
  } catch (error) {
    console.error('审批失败:', error)
    ElMessage.error('操作失败')
  }
}

// 处理拒绝
const handleReject = async () => {
  try {
    await handleCheckout(currentCheckout.value.applyId, {
      status: 2,
      handleOpinion: handleForm.handleOpinion
    })
    ElMessage.success('已拒绝')
    dialogVisible.value = false
    getList()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 初始化
onMounted(() => {
getList()
})
</script>

<style scoped>
.checkout-list {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style> 