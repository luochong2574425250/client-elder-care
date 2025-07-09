<template>
  <div class="checkout-container">
    <!-- 1. 退住流程导航 -->
    <div class="process-nav">
      <el-steps :active="currentStep" finish-status="success">
        <el-step 
          v-for="(step, index) in processSteps" 
          :key="index"
          :title="step.title"
          :description="step.description"
          :status="step.status"
        />
      </el-steps>
    </div>

    <el-row :gutter="20" class="main-content">
      <!-- 2. 退住申请登记区 -->
      <el-col :span="8">
        <div class="register-panel">
          <div class="search-box">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索姓名/房间号/身份证号"
              prefix-icon="el-icon-search"
              clearable
            />
          </div>

          <div class="elderly-card" v-if="selectedElderly">
            <el-card>
              <div class="elderly-info">
                <el-avatar :size="64" :src="selectedElderly.avatar"></el-avatar>
                <div class="info-content">
                  <h3>{{ selectedElderly.name }}</h3>
                  <p>房间号：{{ selectedElderly.roomNumber }}</p>
                  <p>入住时长：{{ selectedElderly.stayDuration }}</p>
                </div>
              </div>

              <el-form :model="checkoutForm" label-width="100px">
                <el-form-item label="退住类型">
                  <el-radio-group v-model="checkoutForm.type">
                    <el-radio :label="1">正常退住</el-radio>
                    <el-radio :label="2">医疗转院</el-radio>
                    <el-radio :label="3">特殊原因</el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="退住原因">
                  <el-input
                    type="textarea"
                    v-model="checkoutForm.reason"
                    rows="3"
                  />
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </div>
      </el-col>

      <!-- 3. 多维度信息处理面板 -->
      <el-col :span="16">
        <div class="process-panel">
          <!-- 健康评估模块 -->
          <el-collapse v-model="activeCollapse">
            <el-collapse-item title="健康评估" name="health">
              <div class="health-assessment">
                <el-upload
                  action="/api/upload"
                  :file-list="healthFiles"
                  list-type="picture-card"
                >
                  <i class="el-icon-plus"></i>
                </el-upload>
                
                <el-form label-width="120px">
                  <el-form-item label="护理评估意见">
                    <el-input type="textarea" v-model="healthForm.assessment"/>
                  </el-form-item>
                  <el-form-item label="药品交接清单">
                    <el-table :data="healthForm.medicines">
                      <el-table-column prop="name" label="药品名称"/>
                      <el-table-column prop="quantity" label="剩余数量"/>
                      <el-table-column prop="status" label="处理状态"/>
                    </el-table>
                  </el-form-item>
                </el-form>
              </div>
            </el-collapse-item>

            <!-- 财务结算模块 -->
            <el-collapse-item title="财务结算" name="finance">
              <div class="finance-settlement">
                <el-descriptions title="费用清单" :column="2" border>
                  <el-descriptions-item label="押金金额">
                    {{ financeForm.deposit }}
                  </el-descriptions-item>
                  <el-descriptions-item label="未结费用">
                    <span class="warning-text">{{ financeForm.unpaid }}</span>
                  </el-descriptions-item>
                  <el-descriptions-item label="退还金额">
                    {{ financeForm.refund }}
                  </el-descriptions-item>
                </el-descriptions>

                <div class="chart-container">
                  <div ref="feeChart" style="height: 300px"></div>
                </div>
              </div>
            </el-collapse-item>

            <!-- 物品清点模块 -->
            <el-collapse-item title="物品清点" name="items">
              <div class="items-check">
                <el-table :data="itemsForm.checkList">
                  <el-table-column prop="name" label="物品名称"/>
                  <el-table-column prop="inStatus" label="入住时状态"/>
                  <el-table-column prop="outStatus" label="当前状态"/>
                  <el-table-column prop="damage" label="损坏赔偿"/>
                  <el-table-column label="操作">
                    <template #default="scope">
                      <el-button 
                        type="text"
                        @click="handleItemPhoto(scope.row)"
                      >
                        拍照记录
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>

        <!-- 4. 审批流程面板 -->
        <div class="approval-panel">
          <el-steps :active="approvalStep" direction="vertical">
            <el-step 
              v-for="(step, index) in approvalSteps"
              :key="index"
              :title="step.title"
              :description="step.description"
              :status="step.status"
            >
              <template #icon>
                <el-avatar 
                  v-if="step.avatar"
                  :size="24"
                  :src="step.avatar"
                ></el-avatar>
              </template>
            </el-step>
          </el-steps>
        </div>
      </el-col>
    </el-row>

    <!-- 底部操作栏 -->
    <div class="action-bar">
      <el-button @click="prevStep">上一步</el-button>
      <el-button type="primary" @click="nextStep">下一步</el-button>
      <el-button type="success" @click="completeCheckout">完成退住</el-button>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'ElderlyCheckout',
  data() {
    return {
      currentStep: 0,
      processSteps: [
        { title: '申请登记', description: '填写基本信息', status: 'process' },
        { title: '健康评估', description: '评估健康状况', status: 'wait' },
        { title: '财务结算', description: '费用结算确认', status: 'wait' },
        { title: '物品清点', description: '物品交接确认', status: 'wait' },
        { title: '完成退住', description: '档案状态变更', status: 'wait' }
      ],
      searchKeyword: '',
      selectedElderly: null,
      checkoutForm: {
        type: 1,
        reason: ''
      },
      activeCollapse: ['health'],
      healthFiles: [],
      healthForm: {
        assessment: '',
        medicines: []
      },
      financeForm: {
        deposit: '¥5000.00',
        unpaid: '¥1280.00',
        refund: '¥3720.00'
      },
      itemsForm: {
        checkList: []
      },
      approvalStep: 1,
      approvalSteps: [
        {
          title: '护理部审核',
          description: '张护士长 2024-01-20 10:00',
          status: 'finish',
          avatar: ''
        },
        {
          title: '财务部审核',
          description: '待审核',
          status: 'process',
          avatar: ''
        }
      ]
    }
  },
  mounted() {
    this.initFeeChart()
  },
  methods: {
    initFeeChart() {
      const chart = echarts.init(this.$refs.feeChart)
      const option = {
        title: {
          text: '费用构成分析'
        },
        tooltip: {
          trigger: 'item'
        },
        series: [
          {
            name: '费用构成',
            type: 'pie',
            radius: ['40%', '70%'],
            data: [
              { value: 3000, name: '住宿费' },
              { value: 2000, name: '护理费' },
              { value: 1000, name: '餐饮费' },
              { value: 500, name: '医疗费' }
            ]
          }
        ]
      }
      chart.setOption(option)
    },
    prevStep() {
      if (this.currentStep > 0) {
        this.currentStep--
      }
    },
    nextStep() {
      if (this.currentStep < this.processSteps.length - 1) {
        this.currentStep++
      }
    },
    completeCheckout() {
      // TODO: 完成退住流程
    },
    handleItemPhoto(item) {
      // TODO: 处理物品拍照
    }
  }
}
</script>

<style scoped>
.checkout-container {
  padding: 20px;
}

.process-nav {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
}

.main-content {
  margin-bottom: 20px;
}

.register-panel, .process-panel {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
}

.elderly-info {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.info-content {
  margin-left: 20px;
}

.info-content h3 {
  margin: 0 0 10px 0;
}

.info-content p {
  margin: 5px 0;
  color: #666;
}

.warning-text {
  color: #f56c6c;
  font-weight: bold;
}

.chart-container {
  margin-top: 20px;
}

.approval-panel {
  margin-top: 20px;
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: #fff;
  box-shadow: 0 -2px 12px 0 rgba(0,0,0,0.1);
  text-align: center;
  z-index: 100;
}
</style> 