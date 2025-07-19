<template>
  <div class="quick-record-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><EditPen /></el-icon>
            快速记录
          </h2>
          <p class="page-description">快速记录护理过程中的重要信息和异常情况</p>
        </div>
        <div class="header-right">
          <el-button type="success" @click="viewMyRecords" :icon="icons.View">
            查看我的记录
          </el-button>
        </div>
      </div>
    </div>

    <!-- 今日任务提醒 -->
    <div class="task-reminders">
      <el-card class="reminder-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><Bell /></el-icon>
            <span class="header-title">今日任务提醒</span>
            <el-badge :value="pendingTasks.length" class="task-badge" />
          </div>
        </template>
        <div class="task-list">
          <div
            v-for="task in pendingTasks"
            :key="task.id"
            class="task-item"
            :class="task.priority"
          >
            <div class="task-icon">
              <el-icon v-if="task.type === 'health'"><FirstAidKit /></el-icon>
              <el-icon v-else-if="task.type === 'meal'"><Food /></el-icon>
              <el-icon v-else-if="task.type === 'care'"><UserFilled /></el-icon>
              <el-icon v-else><Clock /></el-icon>
            </div>
            <div class="task-content">
              <div class="task-title">{{ task.title }}</div>
              <div class="task-desc">{{ task.description }}</div>
              <div class="task-meta">
                <span class="task-elderly">{{ task.elderlyName }}</span>
                <span class="task-time">{{ task.scheduledTime }}</span>
              </div>
            </div>
            <div class="task-actions">
              <el-button
                size="small"
                type="primary"
                @click="quickRecordForTask(task)"
              >
                快速记录
              </el-button>
            </div>
          </div>
          <div v-if="pendingTasks.length === 0" class="no-tasks">
            <el-icon class="no-tasks-icon"><CircleCheckFilled /></el-icon>
            <span>今日任务已全部完成</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 快速记录表单 -->
    <el-card class="record-form-card" shadow="never">
      <template #header>
        <div class="form-header">
          <el-icon class="form-icon"><Document /></el-icon>
          <span class="form-title">新建护理记录</span>
        </div>
      </template>

      <el-form 
        ref="recordFormRef"
        :model="recordForm" 
        :rules="recordRules"
        label-width="100px"
        class="record-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选择老人" prop="elderlyId">
              <el-select 
                v-model="recordForm.elderlyId" 
                placeholder="请选择老人"
                filterable
                style="width: 100%"
                @change="handleElderlyChange"
              >
                <el-option
                  v-for="elderly in elderlyList"
                  :key="elderly.id"
                  :label="`${elderly.name} (${elderly.roomNumber}号房)`"
                  :value="elderly.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录类型" prop="recordType">
              <el-select 
                v-model="recordForm.recordType" 
                placeholder="请选择记录类型"
                style="width: 100%"
              >
                <el-option label="日常护理" value="daily" />
                <el-option label="医疗护理" value="medical" />
                <el-option label="康复护理" value="rehabilitation" />
                <el-option label="异常情况" value="abnormal" />
                <el-option label="用药记录" value="medication" />
                <el-option label="饮食记录" value="diet" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="记录时间" prop="recordTime">
              <el-date-picker
                v-model="recordForm.recordTime"
                type="datetime"
                placeholder="选择记录时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="紧急程度" prop="urgency">
              <el-radio-group v-model="recordForm.urgency">
                <el-radio label="normal">正常</el-radio>
                <el-radio label="urgent">紧急</el-radio>
                <el-radio label="emergency">非常紧急</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="记录标题" prop="title">
          <el-input 
            v-model="recordForm.title" 
            placeholder="请输入记录标题"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="详细内容" prop="content">
          <el-input 
            v-model="recordForm.content" 
            type="textarea"
            :rows="6"
            placeholder="请详细描述护理过程、老人状态、注意事项等"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="体征数据" v-if="recordForm.recordType === 'medical'">
          <el-row :gutter="10">
            <el-col :span="6">
              <el-input 
                v-model="recordForm.vitalSigns.temperature" 
                placeholder="体温(°C)"
                type="number"
                step="0.1"
              >
                <template #append>°C</template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-input 
                v-model="recordForm.vitalSigns.bloodPressure" 
                placeholder="血压(mmHg)"
              >
                <template #append>mmHg</template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-input 
                v-model="recordForm.vitalSigns.heartRate" 
                placeholder="心率(次/分)"
                type="number"
              >
                <template #append>次/分</template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-input 
                v-model="recordForm.vitalSigns.bloodSugar" 
                placeholder="血糖(mmol/L)"
                type="number"
                step="0.1"
              >
                <template #append>mmol/L</template>
              </el-input>
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="用药信息" v-if="recordForm.recordType === 'medication'">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-input 
                v-model="recordForm.medication.name" 
                placeholder="药品名称"
              />
            </el-col>
            <el-col :span="4">
              <el-input 
                v-model="recordForm.medication.dosage" 
                placeholder="剂量"
              />
            </el-col>
            <el-col :span="6">
              <el-select 
                v-model="recordForm.medication.method" 
                placeholder="用药方式"
                style="width: 100%"
              >
                <el-option label="口服" value="oral" />
                <el-option label="注射" value="injection" />
                <el-option label="外用" value="external" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-time-picker
                v-model="recordForm.medication.time"
                placeholder="用药时间"
                format="HH:mm"
                value-format="HH:mm"
                style="width: 100%"
              />
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="饮食信息" v-if="recordForm.recordType === 'diet'">
          <el-row :gutter="10">
            <el-col :span="6">
              <el-select 
                v-model="recordForm.diet.mealType" 
                placeholder="餐次"
                style="width: 100%"
              >
                <el-option label="早餐" value="breakfast" />
                <el-option label="午餐" value="lunch" />
                <el-option label="晚餐" value="dinner" />
                <el-option label="加餐" value="snack" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-select 
                v-model="recordForm.diet.appetite" 
                placeholder="食欲状况"
                style="width: 100%"
              >
                <el-option label="良好" value="good" />
                <el-option label="一般" value="normal" />
                <el-option label="较差" value="poor" />
                <el-option label="拒食" value="refuse" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-input 
                v-model="recordForm.diet.intake" 
                placeholder="进食量(%)"
                type="number"
                min="0"
                max="100"
              >
                <template #append>%</template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-input 
                v-model="recordForm.diet.water" 
                placeholder="饮水量(ml)"
                type="number"
              >
                <template #append>ml</template>
              </el-input>
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="照片记录">
          <el-upload
            class="record-upload"
            action="#"
            list-type="picture-card"
            :auto-upload="false"
            :file-list="recordForm.photos"
            :on-change="handlePhotoChange"
            :on-remove="handlePhotoRemove"
          >
            <el-icon class="upload-icon"><Plus /></el-icon>
            <div class="upload-text">上传照片</div>
          </el-upload>
          <div class="upload-tip">
            支持 jpg、png 格式，单张图片不超过 2MB
          </div>
        </el-form-item>

        <el-form-item label="备注">
          <el-input 
            v-model="recordForm.remarks" 
            type="textarea"
            :rows="3"
            placeholder="其他需要说明的情况"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button type="primary" @click="submitRecord" :loading="submitting">
              <el-icon><Check /></el-icon>
              保存记录
            </el-button>
            <el-button @click="resetForm">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
            <el-button type="success" @click="saveAndContinue" :loading="submitting">
              <el-icon><Plus /></el-icon>
              保存并继续
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 最近记录 -->
    <el-card class="recent-records-card" shadow="never">
      <template #header>
        <div class="records-header">
          <el-icon class="records-icon"><Clock /></el-icon>
          <span class="records-title">最近记录</span>
        </div>
      </template>

      <div class="recent-records">
        <div 
          v-for="record in recentRecords" 
          :key="record.id"
          class="record-item"
          @click="viewRecord(record)"
        >
          <div class="record-time">
            <el-icon class="time-icon"><Clock /></el-icon>
            <span>{{ formatTime(record.recordTime) }}</span>
          </div>
          <div class="record-content">
            <div class="record-title">{{ record.title }}</div>
            <div class="record-elderly">{{ record.elderlyName }} - {{ record.roomNumber }}号房</div>
          </div>
          <div class="record-type">
            <el-tag :type="getRecordTypeTag(record.recordType)" size="small">
              {{ getRecordTypeText(record.recordType) }}
            </el-tag>
          </div>
          <div class="record-urgency">
            <el-tag :type="getUrgencyTag(record.urgency)" size="small">
              {{ getUrgencyText(record.urgency) }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  EditPen,
  Document,
  Plus,
  Check,
  Refresh,
  Clock,
  View,
  Bell,
  FirstAidKit,
  Food,
  UserFilled,
  CircleCheckFilled
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  EditPen: markRaw(EditPen),
  Document: markRaw(Document),
  Plus: markRaw(Plus),
  Check: markRaw(Check),
  Refresh: markRaw(Refresh),
  Clock: markRaw(Clock),
  View: markRaw(View),
  Bell: markRaw(Bell),
  FirstAidKit: markRaw(FirstAidKit),
  Food: markRaw(Food),
  UserFilled: markRaw(UserFilled),
  CircleCheckFilled: markRaw(CircleCheckFilled)
}

// 表单引用
const recordFormRef = ref()
const submitting = ref(false)

// 记录表单
const recordForm = reactive({
  elderlyId: '',
  recordType: '',
  recordTime: '',
  urgency: 'normal',
  title: '',
  content: '',
  vitalSigns: {
    temperature: '',
    bloodPressure: '',
    heartRate: '',
    bloodSugar: ''
  },
  medication: {
    name: '',
    dosage: '',
    method: '',
    time: ''
  },
  diet: {
    mealType: '',
    appetite: '',
    intake: '',
    water: ''
  },
  photos: [],
  remarks: ''
})

// 我负责的老人列表
const myElderlyList = ref([
  { id: 1, name: '张奶奶' },
  { id: 2, name: '王爷爷' },
  { id: 3, name: '刘奶奶' },
  { id: 4, name: '陈爷爷' },
  { id: 5, name: '李奶奶' },
  { id: 6, name: '赵爷爷' },
  { id: 7, name: '孙奶奶' },
  { id: 8, name: '周爷爷' }
])

// 待处理任务
const pendingTasks = ref([
  {
    id: 1,
    type: 'health',
    priority: 'high',
    title: '血压测量',
    description: '张奶奶今日血压测量',
    elderlyName: '张奶奶',
    scheduledTime: '14:00'
  },
  {
    id: 2,
    type: 'meal',
    priority: 'normal',
    title: '晚餐协助',
    description: '王爷爷需要协助用餐',
    elderlyName: '王爷爷',
    scheduledTime: '18:00'
  },
  {
    id: 3,
    type: 'care',
    priority: 'normal',
    title: '翻身护理',
    description: '刘奶奶定时翻身护理',
    elderlyName: '刘奶奶',
    scheduledTime: '16:00'
  }
])

// 表单验证规则
const recordRules = {
  elderlyId: [
    { required: true, message: '请选择老人', trigger: 'change' }
  ],
  recordType: [
    { required: true, message: '请选择记录类型', trigger: 'change' }
  ],
  recordTime: [
    { required: true, message: '请选择记录时间', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入记录标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入详细内容', trigger: 'blur' },
    { min: 10, max: 500, message: '内容长度在 10 到 500 个字符', trigger: 'blur' }
  ]
}

// 老人列表
const elderlyList = ref([
  { id: 1, name: '张奶奶', roomNumber: '101' },
  { id: 2, name: '王爷爷', roomNumber: '102' },
  { id: 3, name: '刘奶奶', roomNumber: '103' },
  { id: 4, name: '李爷爷', roomNumber: '104' }
])

// 最近记录
const recentRecords = ref([
  {
    id: 1,
    title: '晨间护理完成',
    elderlyName: '张奶奶',
    roomNumber: '101',
    recordType: 'daily',
    urgency: 'normal',
    recordTime: '2024-01-15 08:30:00'
  },
  {
    id: 2,
    title: '血压异常需关注',
    elderlyName: '王爷爷',
    roomNumber: '102',
    recordType: 'medical',
    urgency: 'urgent',
    recordTime: '2024-01-15 09:15:00'
  }
])

// 处理老人选择变化
const handleElderlyChange = (elderlyId) => {
  const elderly = elderlyList.value.find(e => e.id === elderlyId)
  if (elderly) {
    ElMessage.success(`已选择 ${elderly.name}`)
  }
}

// 处理照片上传
const handlePhotoChange = (file, fileList) => {
  recordForm.photos = fileList
}

// 处理照片删除
const handlePhotoRemove = (file, fileList) => {
  recordForm.photos = fileList
}

// 提交记录
const submitRecord = async () => {
  if (!recordFormRef.value) return
  
  try {
    await recordFormRef.value.validate()
    submitting.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('护理记录保存成功！')
    resetForm()
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    submitting.value = false
  }
}

// 保存并继续
const saveAndContinue = async () => {
  await submitRecord()
  // 保存成功后不重置表单，只清空部分字段
  recordForm.title = ''
  recordForm.content = ''
  recordForm.remarks = ''
}

// 重置表单
const resetForm = () => {
  if (recordFormRef.value) {
    recordFormRef.value.resetFields()
  }
  // 重置当前时间
  recordForm.recordTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
}

// 任务相关方法
const quickRecordForTask = (task) => {
  const elderlyId = myElderlyList.value.find(e => e.name === task.elderlyName)?.id

  // 预填表单
  recordForm.elderlyId = elderlyId
  recordForm.recordTime = new Date().toISOString().slice(0, 19).replace('T', ' ')

  if (task.type === 'health') {
    recordForm.recordType = 'medical'
    recordForm.title = task.title
  } else if (task.type === 'meal') {
    recordForm.recordType = 'diet'
    recordForm.title = task.title
  } else if (task.type === 'care') {
    recordForm.recordType = 'daily'
    recordForm.title = task.title
  }

  ElMessage.success(`已为${task.elderlyName}预填表单，请完善信息后提交`)
}

const viewMyRecords = () => {
  ElMessage.info('跳转到我的记录页面')
}

// 获取记录类型标签
const getRecordTypeTag = (type) => {
  const tagMap = {
    'daily': 'success',
    'medical': 'warning',
    'rehabilitation': 'info',
    'abnormal': 'danger',
    'medication': 'primary',
    'diet': 'success'
  }
  return tagMap[type] || 'info'
}

// 获取记录类型文本
const getRecordTypeText = (type) => {
  const textMap = {
    'daily': '日常护理',
    'medical': '医疗护理',
    'rehabilitation': '康复护理',
    'abnormal': '异常情况',
    'medication': '用药记录',
    'diet': '饮食记录'
  }
  return textMap[type] || '其他'
}

// 获取紧急程度标签
const getUrgencyTag = (urgency) => {
  const tagMap = {
    'normal': 'info',
    'urgent': 'warning',
    'emergency': 'danger'
  }
  return tagMap[urgency] || 'info'
}

// 获取紧急程度文本
const getUrgencyText = (urgency) => {
  const textMap = {
    'normal': '正常',
    'urgent': '紧急',
    'emergency': '非常紧急'
  }
  return textMap[urgency] || '正常'
}

// 格式化时间
const formatTime = (timeString) => {
  if (!timeString) return '-'
  const date = new Date(timeString)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 查看记录
const viewRecord = (record) => {
  ElMessage.info(`查看记录：${record.title}`)
}

onMounted(() => {
  // 初始化当前时间
  recordForm.recordTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
})
</script>

<style lang="scss" scoped>
.quick-record-container {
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
          color: #67c23a;
        }
      }

      .page-description {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }

    .header-right {
      display: flex;
      gap: 12px;
    }
  }
}

// 任务提醒样式
.task-reminders {
  margin-bottom: 24px;

  .reminder-card {
    border-radius: 12px;
    overflow: hidden;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;

      .header-icon {
        color: #e6a23c;
      }

      .header-title {
        font-weight: 600;
        color: #303133;
        flex: 1;
      }

      .task-badge {
        margin-left: auto;
      }
    }

    .task-list {
      .task-item {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px 0;
        border-bottom: 1px solid #f0f0f0;
        transition: all 0.3s ease;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: #f8f9fa;
          border-radius: 8px;
          margin: 0 -12px;
          padding: 16px 12px;
        }

        .task-icon {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
        }

        .task-content {
          flex: 1;

          .task-title {
            font-size: 16px;
            font-weight: 500;
            color: #303133;
            margin-bottom: 4px;
          }

          .task-desc {
            font-size: 14px;
            color: #606266;
            margin-bottom: 6px;
          }

          .task-meta {
            display: flex;
            gap: 12px;
            font-size: 12px;
            color: #909399;
          }
        }

        .task-actions {
          flex-shrink: 0;
        }

        &.high .task-icon {
          background: #fef0f0;
          color: #f56c6c;
        }

        &.normal .task-icon {
          background: #f0f9ff;
          color: #409eff;
        }

        &.low .task-icon {
          background: #f0f9ff;
          color: #909399;
        }
      }

      .no-tasks {
        text-align: center;
        padding: 40px 20px;
        color: #c0c4cc;

        .no-tasks-icon {
          font-size: 32px;
          margin-bottom: 8px;
          color: #67c23a;
        }
      }
    }
  }
}

// 表单卡片样式
.record-form-card {
  margin-bottom: 24px;
  border-radius: 12px;
  overflow: hidden;

  .form-header {
    display: flex;
    align-items: center;
    gap: 8px;

    .form-icon {
      color: #409eff;
    }

    .form-title {
      font-weight: 600;
      color: #303133;
    }
  }

  .record-form {
    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      margin-top: 20px;
    }

    .record-upload {
      .upload-icon {
        font-size: 28px;
        color: #8c939d;
      }

      .upload-text {
        margin-top: 8px;
        color: #8c939d;
        font-size: 14px;
      }
    }

    .upload-tip {
      margin-top: 8px;
      font-size: 12px;
      color: #909399;
    }
  }
}

// 最近记录样式
.recent-records-card {
  border-radius: 12px;
  overflow: hidden;

  .records-header {
    display: flex;
    align-items: center;
    gap: 8px;

    .records-icon {
      color: #409eff;
    }

    .records-title {
      font-weight: 600;
      color: #303133;
    }
  }

  .recent-records {
    .record-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 0;
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: all 0.3s ease;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: #f8f9fa;
        border-radius: 8px;
        margin: 0 -12px;
        padding: 16px 12px;
      }

      .record-time {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 100px;
        font-size: 12px;
        color: #909399;

        .time-icon {
          color: #409eff;
        }
      }

      .record-content {
        flex: 1;

        .record-title {
          font-size: 14px;
          font-weight: 500;
          color: #303133;
          margin-bottom: 4px;
        }

        .record-elderly {
          font-size: 12px;
          color: #909399;
        }
      }

      .record-type,
      .record-urgency {
        flex-shrink: 0;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .quick-record-container {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
    }
  }

  .task-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;

    .task-content {
      width: 100%;
    }

    .task-actions {
      width: 100%;

      .el-button {
        width: 100%;
      }
    }
  }

  .record-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;

    .record-time,
    .record-content,
    .record-type,
    .record-urgency {
      width: 100%;
    }
  }

  .form-actions {
    flex-direction: column;

    .el-button {
      width: 100%;
    }
  }
}
</style>
