<template>
  <div class="checkout-handle">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退住审批</span>
          <div v-if="checkoutData.status === 0">
            <el-button type="primary" @click="handleApprove">通过</el-button>
            <el-button type="danger" @click="handleReject">拒绝</el-button>
          </div>
          <el-tag v-else :type="checkoutData.status === 1 ? 'success' : 'danger'">
            {{ checkoutData.status === 1 ? '已通过' : '已驳回' }}
          </el-tag>
        </div>
      </template>
      
      <el-descriptions :column="2" border>
        <el-descriptions-item label="申请编号">{{ checkoutData.applyId }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ checkoutData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="老人姓名">{{ checkoutData.elderlyInfo?.name }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ checkoutData.elderlyInfo?.roomId }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人">{{ checkoutData.elderlyInfo?.emergencyContact }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系电话">{{ checkoutData.elderlyInfo?.emergencyPhone }}</el-descriptions-item>
        <el-descriptions-item label="退住类型">{{ getTypeText(checkoutData.type) }}</el-descriptions-item>
        <el-descriptions-item label="预计退住时间">{{ checkoutData.checkoutTime }}</el-descriptions-item>
        <el-descriptions-item label="退住原因" :span="2">{{ checkoutData.reason }}</el-descriptions-item>
        <el-descriptions-item label="备注说明" :span="2">{{ checkoutData.remarks }}</el-descriptions-item>
        
        <template v-if="checkoutData.handleResult">
          <el-descriptions-item label="处理时间">{{ checkoutData.handleResult.handleTime }}</el-descriptions-item>
          <el-descriptions-item label="处理人">{{ checkoutData.handleResult.operatorName }}</el-descriptions-item>
          <el-descriptions-item label="处理意见" :span="2">{{ checkoutData.handleResult.handleOpinion }}</el-descriptions-item>
        </template>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCheckoutDetail, approveCheckout, rejectCheckout, handleCheckout } from '@/api/checkout'
import { updateRoomOccupancy, updateRoomStatus } from '@/api/room'

const route = useRoute()
const router = useRouter()
const checkoutData = ref({})

// 获取退住类型文本
const getTypeText = (type) => {
  const types = {
    1: '正常退住',
    2: '转院',
    3: '其他'
  }
  return types[type] || '未知'
}

// 获取退住申请详情
const getDetail = async () => {
  try {
    const { data } = await getCheckoutDetail(route.params.id)
    checkoutData.value = data
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

// 处理通过
const handleApprove = async () => {
  try {
    const res = await handleCheckout(checkoutData.applyId, {
      status: 1,
      remarks: '申请已通过'
    })
    
    if (res.code === 0) {
      // 更新房间入住人数
      await updateRoomOccupancy(checkoutData.elderlyInfo.roomId, checkoutData.elderlyInfo.roomOccupancy - 1)
      
      // 如果房间之前是停用状态，现在有空位了，更新为已入住状态
      if (checkoutData.elderlyInfo.roomStatus === 3) {
        await updateRoomStatus(checkoutData.elderlyInfo.roomId, 1)
        ElMessage.success('房间状态已更新为已入住')
      }
      
      ElMessage.success('退住申请已通过')
      // 刷新数据
      fetchCheckoutDetail()
    } else {
      ElMessage.error(res.message || '处理失败')
    }
  } catch (error) {
    console.error('处理退住申请失败:', error)
    ElMessage.error('处理失败')
  }
}

// 处理拒绝
const handleReject = async () => {
  try {
    const res = await handleCheckout(checkoutData.applyId, {
      status: 2,
      remarks: '申请已拒绝'
    })
    
    if (res.code === 0) {
      ElMessage.success('退住申请已拒绝')
      // 刷新数据
      fetchCheckoutDetail()
    } else {
      ElMessage.error(res.message || '处理失败')
    }
  } catch (error) {
    console.error('处理退住申请失败:', error)
    ElMessage.error('处理失败')
  }
}

onMounted(() => {
  getDetail()
})
</script>

<style scoped>
.checkout-handle {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-descriptions {
  margin-top: 20px;
}
</style> 