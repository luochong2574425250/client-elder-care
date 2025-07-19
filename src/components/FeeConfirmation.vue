<template>
  <div class="fee-confirmation">
    <!-- 入住信息摘要 -->
    <el-card class="admission-summary" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><InfoFilled /></el-icon>
          <span class="header-title">入住信息确认</span>
        </div>
      </template>
      <div class="summary-content">
        <div class="summary-section">
          <h4 class="section-title">老人信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">姓名：</span>
              <span class="info-value">{{ elderlyInfo.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">年龄：</span>
              <span class="info-value">{{ elderlyInfo.age }}岁</span>
            </div>
            <div class="info-item">
              <span class="info-label">护理等级：</span>
              <span class="info-value">{{ getCareLevel(elderlyInfo.careLevel) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">入住日期：</span>
              <span class="info-value">{{ formatDate(elderlyInfo.admissionDate) }}</span>
            </div>
          </div>
        </div>
        
        <div class="summary-section">
          <h4 class="section-title">房间信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">房间号：</span>
              <span class="info-value">{{ selectedRoom.roomNumber }}号房</span>
            </div>
            <div class="info-item">
              <span class="info-label">楼层：</span>
              <span class="info-value">{{ selectedRoom.floor }}楼</span>
            </div>
            <div class="info-item">
              <span class="info-label">房间类型：</span>
              <span class="info-value">{{ getRoomTypeText(selectedRoom.roomType) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">朝向：</span>
              <span class="info-value">{{ selectedRoom.orientation }}向</span>
            </div>
          </div>
        </div>
        
        <div class="summary-section">
          <h4 class="section-title">护工信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">护工姓名：</span>
              <span class="info-value">{{ selectedCaregiver.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">工号：</span>
              <span class="info-value">{{ selectedCaregiver.employeeId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">工作经验：</span>
              <span class="info-value">{{ selectedCaregiver.workYears }}年</span>
            </div>
            <div class="info-item">
              <span class="info-label">专业特长：</span>
              <span class="info-value">{{ selectedCaregiver.specialties.join('、') }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 费用明细 -->
    <el-card class="fee-details" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><Money /></el-icon>
          <span class="header-title">费用明细</span>
        </div>
      </template>
      
      <!-- 基础费用 -->
      <div class="fee-section">
        <h4 class="fee-section-title">基础费用</h4>
        <div class="fee-items">
          <div class="fee-item">
            <div class="fee-item-info">
              <span class="fee-name">住宿费</span>
              <span class="fee-desc">{{ getRoomTypeText(selectedRoom.roomType) }} · {{ selectedRoom.orientation }}向</span>
            </div>
            <div class="fee-amount">¥{{ selectedRoom.monthlyFee }}/月</div>
          </div>
          
          <div class="fee-item">
            <div class="fee-item-info">
              <span class="fee-name">护理费</span>
              <span class="fee-desc">{{ getCareLevel(elderlyInfo.careLevel) }}</span>
            </div>
            <div class="fee-amount">¥{{ careLevel.fee }}/月</div>
          </div>
          
          <div class="fee-item">
            <div class="fee-item-info">
              <span class="fee-name">餐费</span>
              <span class="fee-desc">标准三餐 + 营养加餐</span>
            </div>
            <div class="fee-amount">¥{{ mealFee }}/月</div>
          </div>
        </div>
      </div>
      
      <!-- 可选服务 -->
      <div class="fee-section">
        <h4 class="fee-section-title">可选服务</h4>
        <div class="optional-services">
          <div 
            v-for="service in optionalServices" 
            :key="service.id"
            class="service-item"
            :class="{ selected: service.selected }"
            @click="toggleService(service)"
          >
            <div class="service-info">
              <div class="service-header">
                <el-checkbox v-model="service.selected" @change="calculateTotal" />
                <span class="service-name">{{ service.name }}</span>
                <el-tag :type="service.type" size="small">{{ service.category }}</el-tag>
              </div>
              <div class="service-desc">{{ service.description }}</div>
            </div>
            <div class="service-fee">¥{{ service.fee }}/{{ service.unit }}</div>
          </div>
        </div>
      </div>
      
      <!-- 费用汇总 -->
      <div class="fee-summary">
        <div class="summary-items">
          <div class="summary-item">
            <span class="summary-label">基础费用小计：</span>
            <span class="summary-value">¥{{ basicTotal }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">可选服务小计：</span>
            <span class="summary-value">¥{{ optionalTotal }}</span>
          </div>
          <div class="summary-item discount" v-if="discount > 0">
            <span class="summary-label">优惠减免：</span>
            <span class="summary-value">-¥{{ discount }}</span>
          </div>
          <div class="summary-item deposit">
            <span class="summary-label">押金：</span>
            <span class="summary-value">¥{{ deposit }}</span>
          </div>
        </div>
        <div class="total-amount">
          <div class="monthly-total">
            <span class="total-label">月费用合计：</span>
            <span class="total-value">¥{{ monthlyTotal }}</span>
          </div>
          <div class="first-payment">
            <span class="total-label">首次缴费：</span>
            <span class="total-value highlight">¥{{ firstPayment }}</span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 缴费方式 -->
    <el-card class="payment-method" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><CreditCard /></el-icon>
          <span class="header-title">缴费方式</span>
        </div>
      </template>
      <el-radio-group v-model="selectedPaymentMethod" class="payment-options">
        <el-radio value="cash" class="payment-option">
          <div class="payment-info">
            <el-icon class="payment-icon"><Money /></el-icon>
            <div class="payment-details">
              <span class="payment-name">现金支付</span>
              <span class="payment-desc">前台现金缴费</span>
            </div>
          </div>
        </el-radio>
        <el-radio value="card" class="payment-option">
          <div class="payment-info">
            <el-icon class="payment-icon"><CreditCard /></el-icon>
            <div class="payment-details">
              <span class="payment-name">银行卡支付</span>
              <span class="payment-desc">刷卡或转账</span>
            </div>
          </div>
        </el-radio>
        <el-radio value="wechat" class="payment-option">
          <div class="payment-info">
            <el-icon class="payment-icon"><ChatDotRound /></el-icon>
            <div class="payment-details">
              <span class="payment-name">微信支付</span>
              <span class="payment-desc">扫码支付</span>
            </div>
          </div>
        </el-radio>
        <el-radio value="alipay" class="payment-option">
          <div class="payment-info">
            <el-icon class="payment-icon"><Wallet /></el-icon>
            <div class="payment-details">
              <span class="payment-name">支付宝</span>
              <span class="payment-desc">扫码支付</span>
            </div>
          </div>
        </el-radio>
      </el-radio-group>
    </el-card>

    <!-- 重要说明 -->
    <el-card class="important-notes" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><WarningFilled /></el-icon>
          <span class="header-title">重要说明</span>
        </div>
      </template>
      <div class="notes-content">
        <div class="note-item">
          <el-icon class="note-icon"><CircleCheck /></el-icon>
          <span>费用按月收取，每月1号自动扣费或提醒缴费</span>
        </div>
        <div class="note-item">
          <el-icon class="note-icon"><CircleCheck /></el-icon>
          <span>押金在退住时扣除相关费用后退还</span>
        </div>
        <div class="note-item">
          <el-icon class="note-icon"><CircleCheck /></el-icon>
          <span>可选服务可随时调整，按实际使用天数计费</span>
        </div>
        <div class="note-item">
          <el-icon class="note-icon"><CircleCheck /></el-icon>
          <span>如有费用调整，会提前一个月通知</span>
        </div>
      </div>
    </el-card>

    <!-- 确认按钮 -->
    <div class="confirmation-footer">
      <el-card class="confirmation-actions" shadow="never">
        <div class="actions-content">
          <div class="agreement-check">
            <el-checkbox v-model="agreedToTerms">
              我已阅读并同意《入住协议》和《收费标准》
            </el-checkbox>
          </div>
          <div class="action-buttons">
            <el-button size="large" @click="goBack">返回修改</el-button>
            <el-button 
              type="primary" 
              size="large" 
              @click="confirmAdmission"
              :disabled="!agreedToTerms || !selectedPaymentMethod"
            >
              确认入住并缴费
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  InfoFilled,
  Money,
  CreditCard,
  ChatDotRound,
  Wallet,
  WarningFilled,
  CircleCheck
} from '@element-plus/icons-vue'

// Props
const props = defineProps({
  elderlyInfo: {
    type: Object,
    required: true
  },
  selectedRoom: {
    type: Object,
    required: true
  },
  selectedCaregiver: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['confirm-admission', 'go-back'])

// 响应式数据
const selectedPaymentMethod = ref('cash')
const agreedToTerms = ref(false)

// 护理等级费用
const careLevel = computed(() => {
  const levels = {
    1: { name: '轻度护理', fee: 1200 },
    2: { name: '中度护理', fee: 1800 },
    3: { name: '重度护理', fee: 2500 }
  }
  return levels[props.elderlyInfo.careLevel] || levels[1]
})

// 餐费
const mealFee = ref(800)

// 可选服务
const optionalServices = ref([
  {
    id: 1,
    name: '康复理疗',
    description: '专业康复师指导的理疗服务',
    fee: 150,
    unit: '次',
    category: '医疗',
    type: 'warning',
    selected: false
  },
  {
    id: 2,
    name: '营养师咨询',
    description: '个性化营养方案制定',
    fee: 200,
    unit: '月',
    category: '营养',
    type: 'success',
    selected: false
  },
  {
    id: 3,
    name: '心理咨询',
    description: '专业心理健康服务',
    fee: 300,
    unit: '月',
    category: '心理',
    type: 'primary',
    selected: false
  },
  {
    id: 4,
    name: '洗衣服务',
    description: '专业洗衣和衣物护理',
    fee: 100,
    unit: '月',
    category: '生活',
    type: 'info',
    selected: true
  }
])

// 费用计算
const basicTotal = computed(() => {
  return props.selectedRoom.monthlyFee + careLevel.value.fee + mealFee.value
})

const optionalTotal = computed(() => {
  return optionalServices.value
    .filter(service => service.selected)
    .reduce((total, service) => total + service.fee, 0)
})

const discount = ref(0) // 优惠减免
const deposit = ref(2000) // 押金

const monthlyTotal = computed(() => {
  return basicTotal.value + optionalTotal.value - discount.value
})

const firstPayment = computed(() => {
  return monthlyTotal.value + deposit.value
})

// 方法
const getCareLevel = (level) => {
  const levels = { 1: '轻度护理', 2: '中度护理', 3: '重度护理' }
  return levels[level] || '未知'
}

const getRoomTypeText = (type) => {
  const types = { 1: '单人间', 2: '双人间', 3: '三人间' }
  return types[type] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const toggleService = (service) => {
  service.selected = !service.selected
  calculateTotal()
}

const calculateTotal = () => {
  // 计算逻辑已通过computed实现
}

const goBack = () => {
  emit('go-back')
}

const confirmAdmission = () => {
  if (!agreedToTerms.value) {
    ElMessage.warning('请先阅读并同意入住协议')
    return
  }
  
  if (!selectedPaymentMethod.value) {
    ElMessage.warning('请选择缴费方式')
    return
  }
  
  const admissionData = {
    elderlyInfo: props.elderlyInfo,
    selectedRoom: props.selectedRoom,
    selectedCaregiver: props.selectedCaregiver,
    feeDetails: {
      basicTotal: basicTotal.value,
      optionalTotal: optionalTotal.value,
      monthlyTotal: monthlyTotal.value,
      firstPayment: firstPayment.value,
      selectedServices: optionalServices.value.filter(s => s.selected)
    },
    paymentMethod: selectedPaymentMethod.value
  }
  
  emit('confirm-admission', admissionData)
}

onMounted(() => {
  calculateTotal()
})
</script>

<style lang="scss" scoped>
.fee-confirmation {
  padding: 20px 0;
}

// 卡片头部样式
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;

  .header-icon {
    color: #409eff;
  }

  .header-title {
    font-weight: 600;
    color: #303133;
  }
}

// 入住信息摘要
.admission-summary {
  margin-bottom: 24px;
  border-radius: 12px;

  .summary-content {
    .summary-section {
      margin-bottom: 24px;

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 2px solid #409eff;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 12px;

        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: #f5f7fa;
          border-radius: 6px;

          .info-label {
            color: #606266;
            font-size: 14px;
          }

          .info-value {
            color: #303133;
            font-weight: 500;
            font-size: 14px;
          }
        }
      }
    }
  }
}

// 费用明细
.fee-details {
  margin-bottom: 24px;
  border-radius: 12px;

  .fee-section {
    margin-bottom: 24px;

    &:last-child {
      margin-bottom: 0;
    }

    .fee-section-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #ebeef5;
    }

    .fee-items {
      .fee-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border: 1px solid #ebeef5;
        border-radius: 8px;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }

        .fee-item-info {
          .fee-name {
            display: block;
            font-size: 16px;
            font-weight: 500;
            color: #303133;
            margin-bottom: 4px;
          }

          .fee-desc {
            font-size: 14px;
            color: #909399;
          }
        }

        .fee-amount {
          font-size: 18px;
          font-weight: 600;
          color: #f56c6c;
        }
      }
    }

    .optional-services {
      .service-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border: 2px solid #ebeef5;
        border-radius: 8px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          border-color: #409eff;
        }

        &.selected {
          border-color: #67c23a;
          background: #f0f9ff;
        }

        &:last-child {
          margin-bottom: 0;
        }

        .service-info {
          flex: 1;

          .service-header {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;

            .service-name {
              font-size: 16px;
              font-weight: 500;
              color: #303133;
            }
          }

          .service-desc {
            font-size: 14px;
            color: #909399;
          }
        }

        .service-fee {
          font-size: 16px;
          font-weight: 600;
          color: #e6a23c;
        }
      }
    }
  }

  .fee-summary {
    border-top: 2px solid #ebeef5;
    padding-top: 20px;
    margin-top: 20px;

    .summary-items {
      margin-bottom: 16px;

      .summary-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        font-size: 14px;

        .summary-label {
          color: #606266;
        }

        .summary-value {
          color: #303133;
          font-weight: 500;
        }

        &.discount .summary-value {
          color: #67c23a;
        }

        &.deposit .summary-value {
          color: #e6a23c;
        }
      }
    }

    .total-amount {
      border-top: 1px solid #ebeef5;
      padding-top: 16px;

      .monthly-total, .first-payment {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .total-label {
          font-size: 16px;
          color: #606266;
          font-weight: 600;
        }

        .total-value {
          font-size: 20px;
          font-weight: 600;
          color: #303133;

          &.highlight {
            color: #f56c6c;
            font-size: 24px;
          }
        }
      }
    }
  }
}

// 缴费方式
.payment-method {
  margin-bottom: 24px;
  border-radius: 12px;

  .payment-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;

    .payment-option {
      border: 2px solid #ebeef5;
      border-radius: 8px;
      padding: 16px;
      margin: 0;
      transition: all 0.3s ease;

      &:hover {
        border-color: #409eff;
      }

      .payment-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .payment-icon {
          font-size: 24px;
          color: #409eff;
        }

        .payment-details {
          .payment-name {
            display: block;
            font-size: 16px;
            font-weight: 500;
            color: #303133;
            margin-bottom: 4px;
          }

          .payment-desc {
            font-size: 14px;
            color: #909399;
          }
        }
      }
    }
  }
}

// 重要说明
.important-notes {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 2px solid #e6a23c;

  .notes-content {
    .note-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .note-icon {
        color: #e6a23c;
        margin-top: 2px;
        flex-shrink: 0;
      }

      span {
        font-size: 14px;
        color: #606266;
        line-height: 1.5;
      }
    }
  }
}

// 确认按钮区域
.confirmation-footer {
  position: sticky;
  bottom: 0;
  z-index: 100;

  .confirmation-actions {
    border-radius: 12px;
    border: 2px solid #67c23a;

    .actions-content {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .agreement-check {
        .el-checkbox {
          font-size: 14px;
          color: #606266;
        }
      }

      .action-buttons {
        display: flex;
        gap: 12px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr !important;
  }

  .payment-options {
    grid-template-columns: 1fr !important;
  }

  .confirmation-actions .actions-content {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .fee-item, .service-item {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
