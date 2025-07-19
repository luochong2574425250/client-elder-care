<template>
  <div class="check-in-container">
    <!-- 步骤条 -->
    <el-steps :active="activeStep" finish-status="success" class="steps">
      <el-step title="基本信息" description="填写老人基本信息" />
      <el-step title="房间选择" description="选择合适的房间" />
      <el-step title="护工分配" description="分配专属护工" />
      <el-step title="费用确认" description="确认费用明细" />
      <el-step title="完成入住" description="生成入住档案" />
    </el-steps>

    <!-- 表单区域 -->
    <el-form 
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="check-in-form"
    >
      <!-- 第一步：基本信息 -->
      <div v-show="activeStep === 0">
        <h3>基本信息</h3>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" />
        </el-form-item>
        
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="formData.gender">
            <el-radio :label="0">女</el-radio>
            <el-radio :label="1">男</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="年龄" prop="age">
          <el-input-number 
            v-model="formData.age" 
            :min="18" 
            :max="120" 
            controls-position="right" 
          />
        </el-form-item>
        
        <el-form-item label="身份证号" prop="idCard">
          <el-input 
            v-model="formData.idCard" 
            placeholder="请输入身份证号"
            @blur="handleIdCardBlur"
          />
        </el-form-item>
        
        <el-form-item label="联系电话" prop="phone">
          <el-input 
            v-model="formData.phone" 
            placeholder="请输入手机号"
            @input="formatPhoneNumber"
          />
        </el-form-item>
      </div>

      <!-- 第二步：健康信息 -->
      <div v-show="activeStep === 1">
        <h3>健康信息</h3>
        <el-form-item label="健康状况" prop="healthStatus">
          <el-select
            v-model="formData.healthTags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="请选择或输入健康状况"
          >
            <el-option
              v-for="tag in healthTags"
              :key="tag.value"
              :label="tag.label"
              :value="tag.value"
            />
          </el-select>
          <el-input
            v-model="formData.healthNote"
            type="textarea"
            placeholder="请输入详细健康说明"
            :rows="3"
            class="mt-10"
          />
        </el-form-item>
        
        <el-form-item label="护理等级" prop="careLevel">
          <el-select v-model="formData.careLevel" placeholder="请选择护理等级">
            <el-option label="轻度护理" :value="1" />
            <el-option label="中度护理" :value="2" />
            <el-option label="重度护理" :value="3" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="紧急联系人">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item prop="emergencyContact">
                <el-input 
                  v-model="formData.emergencyContact" 
                  placeholder="联系人姓名"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item prop="emergencyPhone">
                <el-input 
                  v-model="formData.emergencyPhone" 
                  placeholder="联系人电话"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form-item>
      </div>

      <!-- 第二步：房间选择 -->
      <div v-show="activeStep === 1">
        <RoomSelection
          :elderly-info="formData"
          @room-selected="handleRoomSelected"
        />
      </div>

      <!-- 第三步：护工分配 -->
      <div v-show="activeStep === 2">
        <CaregiverAssignment
          v-if="selectedRoom"
          :selected-room="selectedRoom"
          :elderly-info="formData"
          @caregiver-selected="handleCaregiverSelected"
          @change-room="changeRoom"
        />
      </div>

      <!-- 第四步：费用确认 -->
      <div v-show="activeStep === 3">
        <FeeConfirmation
          v-if="selectedRoom && selectedCaregiver"
          :elderly-info="formData"
          :selected-room="selectedRoom"
          :selected-caregiver="selectedCaregiver"
          @confirm-admission="handleConfirmAdmission"
          @go-back="goBack"
        />
      </div>

      <!-- 第五步：完成入住 -->
      <div v-show="activeStep === 4">
        <div class="completion-step">
          <div class="success-icon">
            <el-icon class="check-icon"><CircleCheckFilled /></el-icon>
          </div>
          <h2 class="success-title">入住登记完成</h2>
          <div class="admission-summary">
            <p><strong>老人姓名：</strong>{{ formData.name }}</p>
            <p><strong>房间号：</strong>{{ selectedRoom?.roomNumber }}号房</p>
            <p><strong>护工：</strong>{{ selectedCaregiver?.name }}</p>
            <p><strong>入住日期：</strong>{{ formatDate(new Date()) }}</p>
          </div>
          <div class="next-steps">
            <h4>后续安排：</h4>
            <ul>
              <li>护工将在今日内与您联系</li>
              <li>房间钥匙请到前台领取</li>
              <li>入住档案已生成，可在系统中查看</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 原有的房间分配内容（暂时保留但隐藏） -->
      <div v-show="false" style="display: none;">
        <h3>房间分配</h3>
        <el-form-item label="选择楼层">
          <el-radio-group v-model="currentFloor" @change="handleFloorChange">
            <el-radio-button 
              v-for="floor in floors" 
              :key="floor" 
              :label="floor"
            >
              {{ floor }}F
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <!-- 房间地图 -->
        <div class="room-map">
          <el-tooltip
            v-for="room in rooms"
            :key="room.id"
            :content="getRoomTooltip(room)"
            placement="top"
            :disabled="room.status !== 0"
          >
            <div
              class="room-cell"
              :class="getRoomClass(room)"
              @click="handleRoomSelect(room)"
            >
              {{ room.roomNumber }}
            </div>
          </el-tooltip>
        </div>

        <el-form-item label="已选房间" prop="roomId">
          <el-descriptions v-if="selectedRoom" border>
            <el-descriptions-item label="房间号">
              {{ selectedRoom.roomNumber }}
            </el-descriptions-item>
            <el-descriptions-item label="房型">
              {{ getRoomTypeText(selectedRoom.roomType) }}
            </el-descriptions-item>
            <el-descriptions-item label="价格">
              {{ selectedRoom.monthlyPrice }}元/月
            </el-descriptions-item>
            <el-descriptions-item label="设施">
              {{ selectedRoom.facilities }}
            </el-descriptions-item>
            <el-descriptions-item label="护理等级">
              {{ selectedRoom.careLevel === 1 ? '轻度护理' : 
                 selectedRoom.careLevel === 2 ? '中度护理' : '重度护理' }}
            </el-descriptions-item>
            <el-descriptions-item label="性别限制">
              {{ selectedRoom.genderRestriction === 0 ? '不限' : 
                 selectedRoom.genderRestriction === 1 ? '仅限男性' : '仅限女性' }}
            </el-descriptions-item>
          </el-descriptions>
          <div v-else class="no-room-selected">
            请选择一个房间
          </div>
        </el-form-item>
      </div>

      <!-- 第四步：护工分配 -->
      <div v-show="activeStep === 3">
        <h3>护工分配</h3>
        <el-form-item label="选择护工" prop="caregiverId">
          <div class="caregiver-selection">
            <el-input
              v-model="caregiverSearchKeyword"
              placeholder="搜索护工姓名..."
              class="search-input"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            
            <el-button type="primary" @click="handleRandomAssign">
              随机分配
            </el-button>
          </div>

          <div class="caregiver-list">
            <el-card 
              v-for="caregiver in filteredCaregivers" 
              :key="caregiver.id"
              class="caregiver-card"
              :class="{ 'selected': formData.caregiverId === caregiver.id }"
              @click="selectCaregiver(caregiver)"
            >
              <div class="card-content">
                <div class="caregiver-header">
                  <el-avatar :size="50" :src="caregiver.avatar" />
                  <div class="basic-info">
                    <div class="name-row">
                      <span class="name">{{ caregiver.name }}</span>
                      <el-tag 
                        size="small" 
                        :type="getCaregiverStatusType(caregiver.status)"
                      >
                        {{ getCaregiverStatusText(caregiver.status) }}
                      </el-tag>
                    </div>
                    <div class="employee-id">工号：{{ caregiver.employeeId }}</div>
                  </div>
                </div>
                
                <div class="caregiver-details">
                  <div class="detail-item">
                    <span class="label">护理等级：</span>
                    <el-tag 
                      size="small" 
                      :type="caregiver.careLevel === formData.careLevel ? 'success' : 'info'"
                    >
                      {{ getCareLevelText(caregiver.careLevel) }}
                    </el-tag>
                  </div>
                  <div class="detail-item">
                    <span class="label">工作年限：</span>
                    <span>{{ caregiver.workYears }}年</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">评分：</span>
                    <el-rate
                      v-model="caregiver.rating"
                      disabled
                      show-score
                      text-color="#ff9900"
                    />
                  </div>
                  <div class="detail-item">
                    <span class="label">专长：</span>
                    <el-tag 
                      v-for="specialty in caregiver.specialties" 
                      :key="specialty"
                      size="small"
                      class="specialty-tag"
                    >
                      {{ specialty }}
                    </el-tag>
                  </div>
                  <div class="detail-item">
                    <span class="label">已分配：</span>
                    <el-progress 
                      :percentage="(caregiver.assignedCount / caregiver.maxAssignments) * 100"
                      :status="caregiver.assignedCount >= caregiver.maxAssignments ? 'exception' : ''"
                    >
                      {{ caregiver.assignedCount }}/{{ caregiver.maxAssignments }}
                    </el-progress>
                  </div>
                </div>

                <div class="match-score" v-if="getCaregiverMatchScore(caregiver) > 0">
                  <el-tag type="success">
                    匹配度：{{ getCaregiverMatchScore(caregiver) }}/4
                  </el-tag>
                </div>
              </div>
            </el-card>
          </div>
        </el-form-item>
      </div>

      <!-- 操作按钮 -->
      <div class="form-buttons">
        <el-button 
          v-if="activeStep > 0" 
          @click="prevStep"
        >
          上一步
        </el-button>
        <el-button 
          type="primary" 
          @click="nextStep"
        >
          {{ activeStep === 3 ? '提交' : '下一步' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { validateIdCard, formatPhone, parseIdCard } from '@/utils/validate'
import { submitCheckIn, checkIdCardUnique } from '@/api/elderly'
import { getRoomByNumber, getRoomsByFloor, getFloorList, updateRoomOccupancy, updateRoomStatus } from '@/api/room'
import { Search, CircleCheckFilled } from '@element-plus/icons-vue'
import { getCaregiverList } from '@/api/staff'
import RoomSelection from '@/components/RoomSelection.vue'
import CaregiverAssignment from '@/components/CaregiverAssignment.vue'
import FeeConfirmation from '@/components/FeeConfirmation.vue'

// 当前步骤
const activeStep = ref(0)
const formRef = ref(null)

// 新增的状态数据
const selectedRoom = ref(null)
const selectedCaregiver = ref(null)
const admissionData = ref(null)

// 表单数据
const formData = reactive({
  name: '',
  gender: 1,
  age: null,
  idCard: '',
  phone: '',
  healthTags: [],
  healthNote: '',
  careLevel: null,
  emergencyContact: '',
  emergencyPhone: '',
  roomId: null,
  caregiverId: null
})

// 表单验证规则
const rules = computed(() => {
  const baseRules = {
    name: [{ required: true, message: '请输入姓名' }],
    gender: [{ required: true, message: '请选择性别' }],
    idCard: [
      { required: true, message: '请输入身份证号' },
      { pattern: /^\d{17}[\dXx]$/, message: '请输入18位身份证号' }
    ],
    phone: [
      { required: true, message: '请输入联系电话' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
    ],
    age: [
      { required: true, message: '请输入年龄' },
      { type: 'number', min: 18, max: 120, message: '年龄在18-120岁之间' }
    ]
  }

  // 只在第四步（护工分配）时添加护工验证规则
  if (activeStep.value === 3) {
    return {
      ...baseRules,
      caregiverId: [
        { required: true, message: '请选择护工', trigger: 'change' }
      ]
    }
  }

  return baseRules
})

// 健康状况标签
const healthTags = [
  { label: '高血压', value: 'hypertension' },
  { label: '糖尿病', value: 'diabetes' },
  { label: '心脏病', value: 'heart' },
  { label: '关节炎', value: 'arthritis' }
]

// 楼层和房间数据
const currentFloor = ref(1)
const floors = ref([])
const rooms = ref([])

// 护工相关数据
const caregiverSearchKeyword = ref('')
const caregivers = ref([
  {
    id: 1,
    name: '张护士',
    employeeId: 'CG001',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    assignedCount: 2,
    maxAssignments: 5,
    status: 1, // 1: 在职, 2: 休假, 3: 离职
    careLevel: 2, // 1: 轻度, 2: 中度, 3: 重度
    gender: 0, // 0: 女, 1: 男
    rating: 4.8,
    workYears: 5,
    specialties: ['老年护理', '康复护理'],
    currentFloor: 1
  },
  {
    id: 2,
    name: '李护工',
    employeeId: 'CG002',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    assignedCount: 3,
    maxAssignments: 5,
    status: 1,
    careLevel: 3,
    gender: 1,
    rating: 4.9,
    workYears: 8,
    specialties: ['重症护理', '急救护理'],
    currentFloor: 2
  },
  {
    id: 3,
    name: '王护工',
    employeeId: 'CG003',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    assignedCount: 1,
    maxAssignments: 5,
    status: 1,
    careLevel: 1,
    gender: 0,
    rating: 4.7,
    workYears: 3,
    specialties: ['基础护理', '心理护理'],
    currentFloor: 1
  }
])

// 计算护工匹配度
const getCaregiverMatchScore = (caregiver) => {
  let score = 0

  // 如果没有选择房间，返回0分
  if (!selectedRoom.value) {
    return score
  }

  // 护理等级匹配
  if (caregiver.careLevel === formData.careLevel) {
    score += 2
  }

  // 性别匹配（如果房间有性别限制）
  if (selectedRoom.value.genderRestriction && selectedRoom.value.genderRestriction !== 0) {
    if (caregiver.gender === selectedRoom.value.genderRestriction) {
      score += 1
    }
  }

  // 同楼层加分
  if (selectedRoom.value.floor && caregiver.currentFloor === selectedRoom.value.floor) {
    score += 1
  }

  return score
}

// 获取护工状态文本
const getCaregiverStatusText = (status) => {
  const statusMap = {
    1: '在职',
    2: '休假',
    3: '离职'
  }
  return statusMap[status] || '未知'
}

// 获取护工状态类型
const getCaregiverStatusType = (status) => {
  const typeMap = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  }
  return typeMap[status] || 'info'
}

// 过滤护工列表
const filteredCaregivers = computed(() => {
  let result = caregivers.value

  // 按搜索关键词过滤
  if (caregiverSearchKeyword.value) {
    const keyword = caregiverSearchKeyword.value.toLowerCase()
    result = result.filter(caregiver => 
      caregiver.name.toLowerCase().includes(keyword) ||
      caregiver.employeeId.toLowerCase().includes(keyword)
    )
  }

  // 只显示在职护工
  result = result.filter(caregiver => caregiver.status === 1)

  // 按匹配度排序
  result.sort((a, b) => getCaregiverMatchScore(b) - getCaregiverMatchScore(a))

  return result
})

// 获取楼层列表
const fetchFloorList = async () => {
  try {
    const { data } = await getFloorList()
    floors.value = data
    // 如果有楼层数据，默认选择第一层
    if (data.length > 0) {
      currentFloor.value = data[0]
      handleFloorChange(data[0])
    }
  } catch (error) {
    ElMessage.error('获取楼层列表失败')
    console.error('获取楼层列表失败:', error)
  }
}

// 在组件挂载时获取楼层列表
onMounted(() => {
  fetchFloorList()
})

// 获取房间类型文本
const getRoomTypeText = (type) => {
  const types = {
    1: '单人间',
    2: '双人间',
    3: '三人间',
    4: '四人间'
  }
  return types[type] || '未知'
}

// 获取房间状态文本
const getStatusText = (status) => {
  const statusMap = {
    0: '已停用',
    1: '可入住',
    2: '维护中',
    3: '已住满'
  }
  return statusMap[status] || '未知'
}

// 获取房间状态对应的样式
const getStatusType = (status) => {
  const typeMap = {
    0: 'danger',
    1: 'success',
    2: 'warning',
    3: 'primary'
  }
  return typeMap[status] || 'info'
}

// 获取房间提示信息
const getRoomTooltip = (room) => {
  const baseInfo = `
    房间号：${room.roomNumber}
    类型：${getRoomTypeText(room.roomType)}
    价格：${room.monthlyPrice}元/月
    设施：${room.facilities}
    护理等级：${getCareLevelText(room.careLevel)}
  `

  // 检查护理等级是否匹配
  const careLevelMismatch = formData.careLevel && room.careLevel !== formData.careLevel

  // 根据不同状态显示不同提示
  switch (room.status) {
    case 1:
      if (careLevelMismatch) {
        return baseInfo + '\n状态：可入住（不可选 - 护理等级不匹配）'
      }
      return baseInfo + '\n状态：可入住（可选）'
    case 0:
      return baseInfo + '\n状态：已停用（不可选）'
    case 2:
      return baseInfo + '\n状态：维护中（不可选）'
    case 3:
      return baseInfo + '\n状态：已住满（不可选）'
    default:
      return baseInfo + '\n状态：未知'
  }
}

// 获取护理等级文本
const getCareLevelText = (level) => {
  const levels = {
    1: '轻度护理',
    2: '中度护理',
    3: '重度护理'
  }
  return levels[level] || '未知'
}

// 获取房间样式类
const getRoomClass = (room) => {
  const careLevelMismatch = formData.careLevel && room.careLevel !== formData.careLevel
  return {
    'room-available': room.status === 1 && !careLevelMismatch,
    'room-occupied': room.status === 3,
    'room-maintenance': room.status === 2,
    'room-disabled': room.status === 0,
    'room-selected': selectedRoom.value?.id === room.id,
    'room-care-level-mismatch': careLevelMismatch
  }
}

// 处理楼层变化
const handleFloorChange = async (floor) => {
  currentFloor.value = floor
  try {
    const { data } = await getRoomsByFloor(floor)
    rooms.value = data
  } catch (error) {
    ElMessage.error('获取房间列表失败')
    console.error('获取房间列表失败:', error)
  }
}

// 处理房间选择
const handleRoomSelect = async (room) => {
  if (room.status !== 1) {
    ElMessage.warning('该房间不可选')
    return
  }

  // 检查护理等级是否匹配
  if (formData.careLevel && room.careLevel !== formData.careLevel) {
    ElMessage.warning('该房间的护理等级与需求不匹配')
    return
  }

  try {
    const res = await getRoomByNumber(room.roomNumber)
    selectedRoom.value = res.data
    formData.roomId = res.data.id
  } catch (error) {
    ElMessage.error('获取房间信息失败')
  }
}

// 处理身份证号失去焦点
const handleIdCardBlur = async () => {
  if (formData.idCard) {
    try {
      // 解析身份证信息
      const info = parseIdCard(formData.idCard)
      formData.age = info.age
      formData.gender = info.gender
      
      // 检查唯一性
      const { data } = await checkIdCardUnique(formData.idCard)
      if (!data.unique) {
        ElMessage.warning('该身份证号已存在登记记录')
      }
    } catch (error) {
      // 移除错误提示
    }
  }
}

// 格式化手机号
const formatPhoneNumber = (value) => {
  // 只保留数字
  const numbers = value.replace(/\D/g, '')
  // 如果长度超过11位，截取前11位
  formData.phone = numbers.slice(0, 11)
}

// 选择护工
const selectCaregiver = (caregiver) => {
  if (caregiver.assignedCount >= caregiver.maxAssignments) {
    ElMessage.warning('该护工已达到最大分配人数')
    return
  }
  formData.caregiverId = caregiver.id
}

// 获取护工列表
const fetchCaregivers = async () => {
  try {
    const { data } = await getCaregiverList()
    if (data && data.items) {
      caregivers.value = data.items
    }
  } catch (error) {
    console.error('获取护工列表失败:', error)
    ElMessage.error('获取护工列表失败')
  }
}

// 随机分配护工
const handleRandomAssign = () => {
  const availableCaregivers = caregivers.value.filter(
    c => c.assignedCount < c.maxAssignments
  )
  if (availableCaregivers.length === 0) {
    ElMessage.warning('当前没有可分配的护工')
    return
  }
  const randomIndex = Math.floor(Math.random() * availableCaregivers.length)
  selectCaregiver(availableCaregivers[randomIndex])
}

// 在房间选择后获取护工列表
watch(selectedRoom, (newRoom) => {
  if (newRoom) {
    fetchCaregivers()
  }
})

// 下一步
const nextStep = async () => {
  if (activeStep.value === 3) {
    // 提交表单
    await submitForm()
  } else {
    // 验证当前步骤
    await formRef.value.validate()
    activeStep.value++
  }
}

// 上一步
const prevStep = () => {
  activeStep.value--
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate()

  // 检查是否选择了房间
  if (!selectedRoom.value) {
    ElMessage.error('请先选择房间')
    return
  }

  try {
    // 先获取房间信息
    const roomRes = await getRoomByNumber(selectedRoom.value.roomNumber)
    if (!roomRes.data) {
      ElMessage.error('获取房间信息失败')
      return
    }

    // 准备老人数据，同时包含房间ID和护工ID
    const elderlyData = {
      ...formData,
      roomId: roomRes.data.id,
      roomNumber: roomRes.data.roomNumber,
      caregiverId: formData.caregiverId
    }

    // 提交入住信息
    const res = await submitCheckIn(elderlyData)
    if (res.code === 0) {
      // 确保occupancy是一个有效的数字
      const currentOccupancy = parseInt(roomRes.data.currentOccupancy || 0)
      const newOccupancy = currentOccupancy + 1

      // 更新房间入住人数
      await updateRoomOccupancy(roomRes.data.id, newOccupancy)
      
      // 检查房间是否已满
      if (newOccupancy === roomRes.data.capacity) {
        // 更新房间状态为已住满
        await updateRoomStatus(roomRes.data.id, 3)
        ElMessage.success('房间已住满，状态已更新为已住满')
      }
      
      ElMessage.success('入住登记成功')
      // 重置表单
      resetForm()
    } else {
      ElMessage.error(res.message || '入住登记失败')
    }
  } catch (error) {
    console.error('入住登记失败:', error)
    ElMessage.error('入住登记失败')
  }
}

// 重置表单
const resetForm = () => {
  activeStep.value = 0
  formData.name = ''
  formData.gender = 1
  formData.age = null
  formData.idCard = ''
  formData.phone = ''
  formData.healthTags = []
  formData.healthNote = ''
  formData.careLevel = null
  formData.emergencyContact = ''
  formData.emergencyPhone = ''
  formData.roomId = null
  formData.caregiverId = null
  selectedRoom.value = null
  caregiverSearchKeyword.value = ''
  caregivers.value = []
}

// 新增方法
const handleRoomSelected = (room) => {
  selectedRoom.value = room
  formData.roomId = room.id
  ElMessage.success(`已选择${room.roomNumber}号房`)
  nextStep()
}

const handleCaregiverSelected = (caregiver) => {
  selectedCaregiver.value = caregiver
  formData.caregiverId = caregiver.id
  ElMessage.success(`已分配护工：${caregiver.name}`)
  nextStep()
}

const changeRoom = () => {
  activeStep.value = 1 // 返回房间选择步骤
  selectedRoom.value = null
  formData.roomId = null
}

const handleConfirmAdmission = (data) => {
  admissionData.value = data
  // 这里可以调用API提交入住数据
  console.log('入住数据：', data)
  ElMessage.success('入住登记成功！')
  nextStep()
}

const goBack = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const formatDate = (date) => {
  return date.toLocaleDateString('zh-CN')
}

// 完成入住后的操作
const completeAdmission = () => {
  // 重置表单或跳转到其他页面
  ElMessage.success('入住流程已完成')
}
</script>

<style lang="scss" scoped>
.check-in-container {
  padding: 20px;

  .steps {
    margin-bottom: 30px;
  }

  .check-in-form {
    max-width: 800px;
    margin: 0 auto;

    h3 {
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid #eee;
    }
  }

  .room-map {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
    margin: 20px 0;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 4px;
  }

    .room-cell {
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    background: #fff;
    border: 1px solid #dcdfe6;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s;
    font-weight: bold;
  }

  .room-cell:hover {
          transform: scale(1.05);
    box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
      }

  .room-available {
    background: #f0f9eb;
    border-color: #67c23a;
    color: #67c23a;
  }

  .room-occupied {
    background: #f4f4f5;
    border-color: #909399;
    color: #909399;
    cursor: not-allowed;
  }

  .room-maintenance {
    background: #fdf6ec;
    border-color: #e6a23c;
    color: #e6a23c;
        cursor: not-allowed;
      }

  .room-disabled {
    background: #fef0f0;
    border-color: #f56c6c;
    color: #f56c6c;
    cursor: not-allowed;
  }

  .room-selected {
    background: #ecf5ff;
    border-color: #409eff;
    color: #409eff;
    transform: scale(1.05);
    box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
      }

  .no-room-selected {
    color: #909399;
    text-align: center;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 4px;
  }

  .form-buttons {
    display: flex;
    justify-content: center;
    gap: 20px;
    margin-top: 30px;
  }

  .mt-10 {
    margin-top: 10px;
  }

  .room-care-level-mismatch {
    background: #fdf6ec;
    border-color: #e6a23c;
    color: #e6a23c;
    cursor: not-allowed;
    opacity: 0.7;
  }

  .caregiver-selection {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;

    .search-input {
      width: 300px;
    }
  }

  .caregiver-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    margin-top: 20px;

    .caregiver-card {
      cursor: pointer;
      transition: all 0.3s;
      margin-bottom: 20px;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      &.selected {
        border: 2px solid #409eff;
      }

      .card-content {
        padding: 15px;
      }

      .caregiver-header {
        display: flex;
        align-items: center;
        margin-bottom: 15px;

        .basic-info {
          margin-left: 15px;
          flex: 1;

          .name-row {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 5px;

            .name {
              font-size: 18px;
              font-weight: bold;
            }
          }

          .employee-id {
            color: #909399;
            font-size: 14px;
          }
        }
      }

      .caregiver-details {
        .detail-item {
          margin-bottom: 10px;
          display: flex;
          align-items: center;

          .label {
            width: 80px;
            color: #606266;
          }

          .specialty-tag {
            margin-right: 5px;
          }
        }
      }

      .match-score {
        margin-top: 15px;
        text-align: right;
      }
    }
  }
}

// 完成入住样式
.completion-step {
  text-align: center;
  padding: 40px 20px;

  .success-icon {
    margin-bottom: 20px;

    .check-icon {
      font-size: 64px;
      color: #67c23a;
    }
  }

  .success-title {
    color: #303133;
    margin-bottom: 24px;
  }

  .admission-summary {
    background: #f5f7fa;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 24px;

    p {
      margin: 8px 0;
      font-size: 16px;
      color: #606266;
    }
  }

  .next-steps {
    text-align: left;
    max-width: 400px;
    margin: 0 auto;

    h4 {
      color: #303133;
      margin-bottom: 12px;
    }

    ul {
      color: #606266;

      li {
        margin-bottom: 8px;
        line-height: 1.5;
      }
    }
  }
}
</style>