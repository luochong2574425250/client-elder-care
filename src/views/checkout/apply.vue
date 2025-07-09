<template>
  <div class="checkout-apply">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退住申请</span>
        </div>
      </template>
      
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="老人姓名" prop="elderlyId">
          <el-select 
            v-model="form.elderlyId" 
            placeholder="请选择老人"
            filterable
            clearable
          >
            <el-option 
              v-for="item in elderlyOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <span>{{ item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">
                房间号: {{ item.roomId }}
              </span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="预计退住时间" prop="checkoutTime">
          <el-date-picker
            v-model="form.checkoutTime"
            type="datetime"
            placeholder="选择退住时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            :disabled-date="disabledDate"
          />
        </el-form-item>

        <el-form-item label="退住类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择退住类型">
            <el-option label="正常退住" :value="1" />
            <el-option label="医疗转院" :value="2" />
            <el-option label="特殊原因" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="退住原因" prop="reason">
          <el-input 
            v-model="form.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入退住原因"
          />
        </el-form-item>

        <el-form-item label="备注说明" prop="remarks">
          <el-input
            v-model="form.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明（选填）"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="loading">提交申请</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { submitCheckoutApply } from '@/api/checkout'
import { getElderlyList } from '@/api/elderly' // 需要创建这个接口

const router = useRouter()
const formRef = ref(null)
const elderlyOptions = ref([])
const loading = ref(false)

const form = reactive({
  elderlyId: '',
  checkoutTime: '',
  type: '',
  reason: '',
  remarks: ''
})

const rules = {
  elderlyId: [
    { required: true, message: '请选择老人', trigger: 'change' }
  ],
  checkoutTime: [
    { required: true, message: '请选择退住时间', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择退住类型', trigger: 'change' }
  ],
  reason: [
    { required: true, message: '请输入退住原因', trigger: 'blur' },
    { min: 5, message: '退住原因不能少于5个字符', trigger: 'blur' }
  ]
}

// 禁用过去的日期
const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7 // 禁用今天之前的日期
}

// 获取老人列表
const getElderlyOptions = async () => {
  try {
    const res = await getElderlyList({ 
      pageNum: 1,
      pageSize: 999,
      status: 1 // 只获取在住老人
    })
    if (res.code === 0) {
      elderlyOptions.value = res.data.items
    }
  } catch (error) {
    console.error('获取老人列表失败:', error)
    ElMessage.error('获取老人列表失败')
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    
    const res = await submitCheckoutApply(form)
    if (res.code === 0) {
      ElMessage.success('申请提交成功')
      router.push('/dashboard/checkout/list')
    } else {
      // 处理业务错误
      ElMessage.error(res.message || '提交失败')
    }
  } catch (error) {
    // 处理系统错误
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    } else if (error.message.includes('Duplicate entry')) {
      ElMessage.error('申请编号重复，请稍后重试')
    } else {
      ElMessage.error('提交失败，请稍后重试')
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

// 页面加载时获取老人列表
onMounted(() => {
  getElderlyOptions()
})
</script>

<style scoped>
.checkout-apply {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.el-form) {
  max-width: 600px;
}

:deep(.el-select) {
  width: 100%;
}

:deep(.el-date-picker) {
  width: 100%;
}
</style> 