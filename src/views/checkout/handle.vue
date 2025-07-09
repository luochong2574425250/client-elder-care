<template>
  <div class="checkout-handle">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isView ? '申请详情' : '申请处理' }}</span>
          <el-button @click="goBack">返回</el-button>
        </div>
      </template>

      <!-- 申请信息 -->
      <el-descriptions title="申请信息" :column="2" border>
        <el-descriptions-item label="申请编号">{{ detail.applyId }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ detail.createTime }}</el-descriptions-item>
        <el-descriptions-item label="老人姓名">{{ detail.elderlyInfo?.name }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ detail.elderlyInfo?.roomId }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人">{{ detail.elderlyInfo?.emergencyContact }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系电话">{{ detail.elderlyInfo?.emergencyPhone }}</el-descriptions-item>
        <el-descriptions-item label="退住类型">
          <el-tag :type="getTypeTag(detail.type)">
            {{ getTypeLabel(detail.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="预计退住时间">{{ detail.checkoutTime }}</el-descriptions-item>
        <el-descriptions-item label="退住原因" :span="2">{{ detail.reason }}</el-descriptions-item>
        <el-descriptions-item label="备注说明" :span="2">{{ detail.remarks || '无' }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusTag(detail.status)">
            {{ getStatusLabel(detail.status) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 处理结果 -->
      <div v-if="detail.handleResult" class="handle-result">
        <el-descriptions title="处理结果" :column="2" border>
          <el-descriptions-item label="处理时间">{{ detail.handleResult.handleTime }}</el-descriptions-item>
          <el-descriptions-item label="处理人">{{ detail.handleResult.operatorName }}</el-descriptions-item>
          <el-descriptions-item label="处理意见" :span="2">{{ detail.handleResult.handleOpinion }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 处理表单 -->
      <el-form
        v-if="!isView && detail.status === 0"
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="handle-form"
      >
        <el-form-item label="处理结果" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="2">驳回</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="处理意见" prop="handleOpinion">
          <el-input
            v-model="form.handleOpinion"
            type="textarea"
            :rows="3"
            placeholder="请输入处理意见"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="loading">提交</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCheckoutDetail, handleCheckout } from '@/api/checkout'

const route = useRoute()
const router = useRouter()
const formRef = ref(null)
const loading = ref(false)

// 是否为查看模式
const isView = ref(route.query.mode === 'view')

// 申请详情
const detail = ref({})

// 处理表单
const form = reactive({
  status: 1,
  handleOpinion: '',
  operatorId: localStorage.getItem('userId') || ''
})

// 表单校验规则
const rules = {
  status: [
    { required: true, message: '请选择处理结果', trigger: 'change' }
  ],
  handleOpinion: [
    { required: true, message: '请输入处理意见', trigger: 'blur' },
    { min: 5, message: '处理意见不能少于5个字符', trigger: 'blur' }
  ]
}

// 获取申请详情
const getDetail = async () => {
  try {
    const res = await getCheckoutDetail(route.params.id)
    if (res.code === 0) {
      detail.value = res.data
    }
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

// 提交处理结果
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    
    const res = await handleCheckout(route.params.id, {
      status: form.status,
      handleOpinion: form.handleOpinion,
      operatorId: form.operatorId
    })

    if (res.code === 0) {
      ElMessage.success('处理成功')
      router.push('/dashboard/checkout/list')
    } else {
      ElMessage.error(res.message || '处理失败')
    }
  } catch (error) {
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    } else {
      ElMessage.error('处理失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 返回列表
const goBack = () => {
  router.push('/dashboard/checkout/list')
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

.handle-result {
  margin-top: 20px;
}

.handle-form {
  margin-top: 20px;
  max-width: 600px;
}
</style> 