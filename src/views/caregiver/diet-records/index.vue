<template>
  <div class="diet-records-container">
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Food /></el-icon>
            饮食记录
          </h2>
          <p class="page-description">记录老人的饮食情况，监控营养摄入和食欲变化</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showAddDietRecord">
            新增饮食记录
          </el-button>
        </div>
      </div>
    </div>

    <div class="diet-overview">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card breakfast">
            <div class="meal-icon">
              <el-icon><Sunrise /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">早餐</div>
              <div class="meal-stats">
                <span class="completed">{{ dietStats.breakfast.completed }}</span>
                <span class="separator">/</span>
                <span class="total">{{ dietStats.breakfast.total }}</span>
              </div>
              <div class="meal-rate">完成率 {{ Math.round((dietStats.breakfast.completed / dietStats.breakfast.total) * 100) }}%</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card lunch">
            <div class="meal-icon">
              <el-icon><Sunny /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">午餐</div>
              <div class="meal-stats">
                <span class="completed">{{ dietStats.lunch.completed }}</span>
                <span class="separator">/</span>
                <span class="total">{{ dietStats.lunch.total }}</span>
              </div>
              <div class="meal-rate">完成率 {{ Math.round((dietStats.lunch.completed / dietStats.lunch.total) * 100) }}%</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card dinner">
            <div class="meal-icon">
              <el-icon><Moon /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">晚餐</div>
              <div class="meal-stats">
                <span class="completed">{{ dietStats.dinner.completed }}</span>
                <span class="separator">/</span>
                <span class="total">{{ dietStats.dinner.total }}</span>
              </div>
              <div class="meal-rate">完成率 {{ Math.round((dietStats.dinner.completed / dietStats.dinner.total) * 100) }}%</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="overview-card water">
            <div class="meal-icon">
              <el-icon><Grape /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">饮水量</div>
              <div class="meal-stats">
                <span class="completed">{{ dietStats.water.total }}</span>
                <span class="unit">ml</span>
              </div>
              <div class="meal-rate">平均每人 {{ Math.round(dietStats.water.total / dietStats.breakfast.total) }}ml</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <el-card class="diet-records-card" shadow="never">
      <template #header>
        <div class="records-header">
          <div class="header-left">
            <el-icon class="records-icon"><Document /></el-icon>
            <span class="records-title">饮食记录</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 条记录</el-tag>
          </div>
          <div class="header-right">
            <el-select 
              v-model="selectedMealType" 
              placeholder="选择餐次" 
              @change="handleMealTypeChange"
              style="width: 120px; margin-right: 12px;"
            >
              <el-option label="全部餐次" value="" />
              <el-option label="早餐" value="breakfast" />
              <el-option label="午餐" value="lunch" />
              <el-option label="晚餐" value="dinner" />
              <el-option label="加餐" value="snack" />
            </el-select>
            <el-date-picker
              v-model="selectedDate"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              @change="handleDateChange"
              style="margin-right: 12px;"
            />
            <el-button type="success" @click="exportDietRecords">
              导出记录
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="dietRecordsList"
        class="diet-records-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="序号" width="70" align="center">
          <template #default="scope">
            <div class="index-cell">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="用餐时间" width="160" align="center">
          <template #default="scope">
            <div class="meal-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.mealTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="老人信息" min-width="150">
          <template #default="scope">
            <div class="elderly-info">
              <el-avatar :size="32" class="elderly-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="elderly-details">
                <div class="elderly-name">{{ scope.row.elderlyName }}</div>
                <div class="room-info">{{ scope.row.roomNumber }}号房</div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="餐次" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getMealTypeTag(scope.row.mealType)">
              {{ getMealTypeText(scope.row.mealType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="食欲状况" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getAppetiteTag(scope.row.appetite)" size="small">
              {{ getAppetiteText(scope.row.appetite) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="进食量" width="100" align="center">
          <template #default="scope">
            <div class="intake-info">
              <div class="intake-percentage">{{ scope.row.intakePercentage }}%</div>
              <el-progress 
                :percentage="scope.row.intakePercentage" 
                :show-text="false"
                :color="getIntakeColor(scope.row.intakePercentage)"
                size="small"
              />
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="饮水量" width="100" align="center">
          <template #default="scope">
            <div class="water-intake">
              <span class="water-amount">{{ scope.row.waterIntake }}</span>
              <span class="water-unit">ml</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="记录护工" width="120" align="center">
          <template #default="scope">
            <div class="caregiver-info">
              <span>{{ scope.row.caregiverName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="备注" min-width="200">
          <template #default="scope">
            <div class="diet-notes">
              {{ scope.row.notes || '-' }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewDietDetail(scope.row)"
              >
                查看
              </el-button>
              <el-button 
                type="warning" 
                size="small" 
                @click="editDietRecord(scope.row)"
              >
                编辑
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          background
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Food,
  Sunrise,
  Sunny,
  Moon,
  Grape,
  Document,
  Clock,
  User
} from '@element-plus/icons-vue'

const loading = ref(false)
const selectedMealType = ref('')
const selectedDate = ref('2024-01-15')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const dietStats = ref({
  breakfast: { completed: 7, total: 8 },
  lunch: { completed: 6, total: 8 },
  dinner: { completed: 8, total: 8 },
  water: { total: 1600 }
})

const mockDietRecordsData = [
  {
    id: 1,
    elderlyName: '张奶奶',
    roomNumber: '101',
    mealType: 'breakfast',
    mealTime: '2024-01-15 08:00:00',
    appetite: 'good',
    intakePercentage: 85,
    waterIntake: 200,
    caregiverName: '李护工',
    notes: '食欲良好，进食正常'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    roomNumber: '102',
    mealType: 'lunch',
    mealTime: '2024-01-15 12:00:00',
    appetite: 'normal',
    intakePercentage: 70,
    waterIntake: 150,
    caregiverName: '张护工',
    notes: '需要协助进食'
  }
]

const dietRecordsList = ref([])

const getDietRecordsList = async () => {
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 500))
  try {
    let filteredData = [...mockDietRecordsData]
    if (selectedMealType.value) {
      filteredData = filteredData.filter(item => item.mealType === selectedMealType.value)
    }
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value
    dietRecordsList.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length
  } catch (error) {
    console.error('获取饮食记录失败:', error)
    dietRecordsList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const getMealTypeTag = (type) => {
  const tagMap = {
    'breakfast': 'danger',
    'lunch': 'warning',
    'dinner': 'primary',
    'snack': 'info'
  }
  return tagMap[type] || 'info'
}

const getMealTypeText = (type) => {
  const textMap = {
    'breakfast': '早餐',
    'lunch': '午餐',
    'dinner': '晚餐',
    'snack': '加餐'
  }
  return textMap[type] || '未知'
}

const getAppetiteTag = (appetite) => {
  const tagMap = {
    'good': 'success',
    'normal': 'warning',
    'poor': 'danger',
    'refuse': 'danger'
  }
  return tagMap[appetite] || 'info'
}

const getAppetiteText = (appetite) => {
  const textMap = {
    'good': '良好',
    'normal': '一般',
    'poor': '较差',
    'refuse': '拒食'
  }
  return textMap[appetite] || '未知'
}

const getIntakeColor = (percentage) => {
  if (percentage >= 80) return '#67c23a'
  if (percentage >= 60) return '#e6a23c'
  return '#f56c6c'
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const showAddDietRecord = () => {
  ElMessage.info('新增饮食记录功能演示')
}

const handleMealTypeChange = () => {
  currentPage.value = 1
  getDietRecordsList()
}

const handleDateChange = (date) => {
  ElMessage.info(`切换到 ${date} 的饮食记录`)
  getDietRecordsList()
}

const exportDietRecords = () => {
  ElMessage.success('饮食记录导出功能演示：已生成Excel文件')
}

const viewDietDetail = (row) => {
  ElMessage.info(`查看 ${row.elderlyName} 的饮食记录详情`)
}

const editDietRecord = (row) => {
  ElMessage.info(`编辑 ${row.elderlyName} 的饮食记录`)
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getDietRecordsList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getDietRecordsList()
}

onMounted(() => {
  getDietRecordsList()
})
</script>

<style lang="scss" scoped>
.diet-records-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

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
  }
}

.diet-overview {
  margin-bottom: 24px;
  
  .overview-card {
    display: flex;
    align-items: center;
    padding: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    height: 100%;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }
    
    .meal-icon {
      margin-right: 16px;
      font-size: 32px;
    }
    
    .meal-content {
      .meal-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 8px;
      }
      
      .meal-stats {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: 4px;
        
        .completed {
          color: #67c23a;
        }
        
        .separator {
          color: #909399;
          margin: 0 4px;
        }
        
        .total {
          color: #606266;
        }
        
        .unit {
          color: #409eff;
          margin-left: 4px;
        }
      }
      
      .meal-rate {
        font-size: 12px;
        color: #909399;
      }
    }
    
    &.breakfast .meal-icon { color: #f56c6c; }
    &.lunch .meal-icon { color: #e6a23c; }
    &.dinner .meal-icon { color: #409eff; }
    &.water .meal-icon { color: #67c23a; }
  }
}

.diet-records-table {
  .index-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    background: #f0f9ff;
    color: #409eff;
    border-radius: 50%;
    font-size: 12px;
    font-weight: 600;
  }
  
  .meal-time {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 12px;
    color: #606266;
    
    .time-icon {
      color: #409eff;
      font-size: 12px;
    }
  }
  
  .elderly-info {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .elderly-details {
      .elderly-name {
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }
      
      .room-info {
        font-size: 12px;
        color: #909399;
      }
    }
  }
  
  .intake-info {
    text-align: center;
    
    .intake-percentage {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 4px;
    }
  }
  
  .water-intake {
    text-align: center;
    
    .water-amount {
      font-size: 16px;
      font-weight: 600;
      color: #409eff;
    }
    
    .water-unit {
      font-size: 12px;
      color: #909399;
      margin-left: 2px;
    }
  }
  
  .action-buttons {
    display: flex;
    gap: 8px;
    justify-content: center;
  }
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding: 20px 0;
}
</style>
