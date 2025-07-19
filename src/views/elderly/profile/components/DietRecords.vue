<template>
  <div class="diet-records">
    <!-- 今日饮食概览 -->
    <div class="today-diet">
      <el-card class="today-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><Food /></el-icon>
            <span class="header-title">今日饮食概览</span>
            <span class="today-date">{{ formatDate(new Date()) }}</span>
          </div>
        </template>
        <div class="meal-overview">
          <div class="meal-item" :class="{ completed: todayMeals.breakfast.completed }">
            <div class="meal-icon breakfast">
              <el-icon><Sunrise /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">早餐</div>
              <div class="meal-status">
                {{ todayMeals.breakfast.completed ? '已用餐' : '未用餐' }}
              </div>
              <div class="meal-details" v-if="todayMeals.breakfast.completed">
                <span class="appetite">食量：{{ getAppetiteText(todayMeals.breakfast.appetite) }}</span>
                <span class="water">饮水：{{ todayMeals.breakfast.water }}ml</span>
              </div>
            </div>
            <div class="meal-time">{{ todayMeals.breakfast.time || '07:30' }}</div>
          </div>
          
          <div class="meal-item" :class="{ completed: todayMeals.lunch.completed }">
            <div class="meal-icon lunch">
              <el-icon><Sunny /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">午餐</div>
              <div class="meal-status">
                {{ todayMeals.lunch.completed ? '已用餐' : '未用餐' }}
              </div>
              <div class="meal-details" v-if="todayMeals.lunch.completed">
                <span class="appetite">食量：{{ getAppetiteText(todayMeals.lunch.appetite) }}</span>
                <span class="water">饮水：{{ todayMeals.lunch.water }}ml</span>
              </div>
            </div>
            <div class="meal-time">{{ todayMeals.lunch.time || '12:00' }}</div>
          </div>
          
          <div class="meal-item" :class="{ completed: todayMeals.dinner.completed }">
            <div class="meal-icon dinner">
              <el-icon><Moon /></el-icon>
            </div>
            <div class="meal-content">
              <div class="meal-title">晚餐</div>
              <div class="meal-status">
                {{ todayMeals.dinner.completed ? '已用餐' : '未用餐' }}
              </div>
              <div class="meal-details" v-if="todayMeals.dinner.completed">
                <span class="appetite">食量：{{ getAppetiteText(todayMeals.dinner.appetite) }}</span>
                <span class="water">饮水：{{ todayMeals.dinner.water }}ml</span>
              </div>
            </div>
            <div class="meal-time">{{ todayMeals.dinner.time || '18:00' }}</div>
          </div>
        </div>
        
        <!-- 今日统计 -->
        <div class="daily-stats">
          <div class="stat-item">
            <div class="stat-label">总饮水量</div>
            <div class="stat-value">{{ dailyWaterIntake }}ml</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">用餐次数</div>
            <div class="stat-value">{{ completedMeals }}/3</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">平均食量</div>
            <div class="stat-value">{{ averageAppetite }}</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 饮食记录历史 -->
    <div class="diet-history">
      <el-card class="history-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-title">饮食记录历史</span>
            <div class="header-actions">
              <el-select v-model="mealTypeFilter" placeholder="餐次筛选" size="small" clearable>
                <el-option label="早餐" value="breakfast" />
                <el-option label="午餐" value="lunch" />
                <el-option label="晚餐" value="dinner" />
                <el-option label="加餐" value="snack" />
              </el-select>
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                size="small"
                @change="filterRecords"
              />
              <el-button type="primary" size="small" @click="addRecord" :icon="icons.Plus">
                新增记录
              </el-button>
            </div>
          </div>
        </template>
        
        <div class="records-list">
          <div 
            v-for="record in filteredRecords" 
            :key="record.id"
            class="diet-record-item"
          >
            <div class="record-date">
              <div class="date-text">{{ formatDate(record.mealDate) }}</div>
              <div class="weekday">{{ getWeekday(record.mealDate) }}</div>
            </div>
            
            <div class="record-content">
              <div class="meal-info">
                <div class="meal-header">
                  <div class="meal-type-icon" :class="record.mealType">
                    <el-icon v-if="record.mealType === 'breakfast'"><Sunrise /></el-icon>
                    <el-icon v-else-if="record.mealType === 'lunch'"><Sunny /></el-icon>
                    <el-icon v-else-if="record.mealType === 'dinner'"><Moon /></el-icon>
                    <el-icon v-else><Coffee /></el-icon>
                  </div>
                  <div class="meal-title">
                    <span class="meal-name">{{ getMealTypeName(record.mealType) }}</span>
                    <span class="meal-time">{{ record.mealTime }}</span>
                  </div>
                  <div class="meal-actions">
                    <el-button type="text" @click="viewDetail(record)" :icon="icons.View">
                      详情
                    </el-button>
                    <el-button type="text" @click="editRecord(record)" :icon="icons.Edit">
                      编辑
                    </el-button>
                  </div>
                </div>
                
                <div class="meal-details">
                  <div class="detail-grid">
                    <div class="detail-item">
                      <span class="detail-label">食量：</span>
                      <el-tag :type="getAppetiteTag(record.appetite)" size="small">
                        {{ getAppetiteText(record.appetite) }}
                      </el-tag>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">饮水：</span>
                      <span class="detail-value">{{ record.waterIntake }}ml</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">协助：</span>
                      <span class="detail-value">{{ record.needAssistance ? '需要' : '独立' }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">记录人：</span>
                      <span class="detail-value">{{ record.operatorName }}</span>
                    </div>
                  </div>
                  
                  <div class="special-situations" v-if="record.specialSituations && record.specialSituations.length">
                    <div class="situations-label">特殊情况：</div>
                    <div class="situations-tags">
                      <el-tag 
                        v-for="situation in record.specialSituations" 
                        :key="situation"
                        type="warning" 
                        size="small"
                      >
                        {{ situation }}
                      </el-tag>
                    </div>
                  </div>
                  
                  <div class="meal-remarks" v-if="record.remarks">
                    <div class="remarks-label">备注：</div>
                    <div class="remarks-content">{{ record.remarks }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { getDietRecordsByElderlyId } from '@/data/healthRecords.js'
import { 
  Food,
  Sunrise,
  Sunny,
  Moon,
  Coffee,
  Document,
  Plus,
  View,
  Edit
} from '@element-plus/icons-vue'

// Props
const props = defineProps({
  elderlyId: {
    type: String,
    required: true
  },
  elderlyName: {
    type: String,
    required: true
  }
})

// 将图标组件标记为非响应式
const icons = {
  Plus: markRaw(Plus),
  View: markRaw(View),
  Edit: markRaw(Edit)
}

// 响应式数据
const dateRange = ref([])
const mealTypeFilter = ref('')
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 今日饮食数据
const todayMeals = ref({
  breakfast: {
    completed: true,
    time: '07:45',
    appetite: 'good',
    water: 200
  },
  lunch: {
    completed: true,
    time: '12:15',
    appetite: 'normal',
    water: 300
  },
  dinner: {
    completed: false,
    time: null,
    appetite: null,
    water: 0
  }
})

// 饮食记录数据
const dietRecords = ref([])

// 计算属性
const dailyWaterIntake = computed(() => {
  return Object.values(todayMeals.value).reduce((total, meal) => total + (meal.water || 0), 0)
})

const completedMeals = computed(() => {
  return Object.values(todayMeals.value).filter(meal => meal.completed).length
})

const averageAppetite = computed(() => {
  const completed = Object.values(todayMeals.value).filter(meal => meal.completed)
  if (completed.length === 0) return '无数据'
  
  const appetiteScores = { poor: 1, normal: 2, good: 3 }
  const totalScore = completed.reduce((sum, meal) => sum + (appetiteScores[meal.appetite] || 0), 0)
  const avgScore = totalScore / completed.length
  
  if (avgScore >= 2.5) return '良好'
  if (avgScore >= 1.5) return '一般'
  return '较差'
})

const filteredRecords = computed(() => {
  let filtered = [...dietRecords.value]
  
  if (mealTypeFilter.value) {
    filtered = filtered.filter(record => record.mealType === mealTypeFilter.value)
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    const [startDate, endDate] = dateRange.value
    filtered = filtered.filter(record => {
      const recordDate = new Date(record.mealDate)
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  return filtered
})

// 方法
const getAppetiteText = (appetite) => {
  const texts = {
    'poor': '较差',
    'normal': '正常',
    'good': '良好',
    'refuse': '拒食'
  }
  return texts[appetite] || '未知'
}

const getAppetiteTag = (appetite) => {
  const tags = {
    'poor': 'danger',
    'normal': 'info',
    'good': 'success',
    'refuse': 'danger'
  }
  return tags[appetite] || 'info'
}

const getMealTypeName = (type) => {
  const names = {
    'breakfast': '早餐',
    'lunch': '午餐',
    'dinner': '晚餐',
    'snack': '加餐'
  }
  return names[type] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit'
  })
}

const getWeekday = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `周${weekdays[date.getDay()]}`
}

const filterRecords = () => {
  pagination.page = 1
}

const addRecord = () => {
  ElMessage.info('新增饮食记录功能')
}

const viewDetail = (record) => {
  ElMessage.info(`查看${props.elderlyName}的饮食记录详情`)
}

const editRecord = (record) => {
  ElMessage.info(`编辑${props.elderlyName}的饮食记录`)
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
}

const handleCurrentChange = (val) => {
  pagination.page = val
}

onMounted(() => {
  // 加载饮食记录数据
  const records = getDietRecordsByElderlyId(props.elderlyId)
  dietRecords.value = records
  pagination.total = records.length

  // 更新今日饮食数据
  const today = new Date().toISOString().split('T')[0]
  const todayRecords = records.filter(record => record.mealDate === today)

  // 重置今日饮食状态
  todayMeals.value = {
    breakfast: { completed: false, time: null, appetite: null, water: 0 },
    lunch: { completed: false, time: null, appetite: null, water: 0 },
    dinner: { completed: false, time: null, appetite: null, water: 0 }
  }

  // 更新今日饮食状态
  todayRecords.forEach(record => {
    if (todayMeals.value[record.mealType]) {
      todayMeals.value[record.mealType] = {
        completed: true,
        time: record.mealTime,
        appetite: record.appetite,
        water: record.waterIntake
      }
    }
  })
})
</script>

<style lang="scss" scoped>
.diet-records {
  .today-diet {
    margin-bottom: 24px;
    
    .today-card {
      border-radius: 12px;
      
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
        
        .today-date {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .meal-overview {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 16px;
        margin-bottom: 24px;
        
        .meal-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          border: 2px solid #ebeef5;
          border-radius: 8px;
          transition: all 0.3s ease;
          
          &.completed {
            border-color: #67c23a;
            background: #f0f9ff;
          }
          
          .meal-icon {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            
            &.breakfast {
              background: linear-gradient(135deg, #e6a23c, #ffb74d);
              color: white;
            }
            
            &.lunch {
              background: linear-gradient(135deg, #409eff, #64b5f6);
              color: white;
            }
            
            &.dinner {
              background: linear-gradient(135deg, #909399, #b0b3b8);
              color: white;
            }
          }
          
          .meal-content {
            flex: 1;
            
            .meal-title {
              font-size: 16px;
              font-weight: 500;
              color: #303133;
              margin-bottom: 4px;
            }
            
            .meal-status {
              font-size: 12px;
              color: #909399;
              margin-bottom: 8px;
            }
            
            .meal-details {
              display: flex;
              gap: 12px;
              font-size: 12px;
              color: #606266;
            }
          }
          
          .meal-time {
            font-size: 14px;
            font-weight: 500;
            color: #409eff;
          }
        }
      }
      
      .daily-stats {
        display: flex;
        justify-content: space-around;
        padding: 16px 0;
        border-top: 1px solid #ebeef5;
        
        .stat-item {
          text-align: center;
          
          .stat-label {
            font-size: 12px;
            color: #909399;
            margin-bottom: 4px;
          }
          
          .stat-value {
            font-size: 18px;
            font-weight: 600;
            color: #303133;
          }
        }
      }
    }
  }
  
  .diet-history {
    .history-card {
      border-radius: 12px;
      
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
          flex: 1;
        }
        
        .header-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }
      }
      
      .records-list {
        .diet-record-item {
          display: flex;
          gap: 20px;
          padding: 20px 0;
          border-bottom: 1px solid #f0f0f0;
          
          &:last-child {
            border-bottom: none;
          }
          
          .record-date {
            flex-shrink: 0;
            text-align: center;
            min-width: 60px;
            
            .date-text {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              margin-bottom: 4px;
            }
            
            .weekday {
              font-size: 12px;
              color: #909399;
            }
          }
          
          .record-content {
            flex: 1;
            
            .meal-info {
              .meal-header {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 16px;
                
                .meal-type-icon {
                  width: 32px;
                  height: 32px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 16px;
                  
                  &.breakfast {
                    background: linear-gradient(135deg, #e6a23c, #ffb74d);
                    color: white;
                  }
                  
                  &.lunch {
                    background: linear-gradient(135deg, #409eff, #64b5f6);
                    color: white;
                  }
                  
                  &.dinner {
                    background: linear-gradient(135deg, #909399, #b0b3b8);
                    color: white;
                  }
                  
                  &.snack {
                    background: linear-gradient(135deg, #67c23a, #81c784);
                    color: white;
                  }
                }
                
                .meal-title {
                  flex: 1;
                  
                  .meal-name {
                    font-size: 16px;
                    font-weight: 500;
                    color: #303133;
                    margin-right: 8px;
                  }
                  
                  .meal-time {
                    font-size: 12px;
                    color: #909399;
                  }
                }
                
                .meal-actions {
                  display: flex;
                  gap: 8px;
                }
              }
              
              .meal-details {
                .detail-grid {
                  display: grid;
                  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                  gap: 12px;
                  margin-bottom: 12px;
                  
                  .detail-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    
                    .detail-label {
                      font-size: 12px;
                      color: #909399;
                    }
                    
                    .detail-value {
                      font-size: 12px;
                      color: #303133;
                      font-weight: 500;
                    }
                  }
                }
                
                .special-situations {
                  margin-bottom: 12px;
                  
                  .situations-label {
                    font-size: 12px;
                    color: #606266;
                    margin-bottom: 6px;
                  }
                  
                  .situations-tags {
                    display: flex;
                    gap: 6px;
                    flex-wrap: wrap;
                  }
                }
                
                .meal-remarks {
                  padding: 12px;
                  background: #f0f9ff;
                  border-radius: 6px;
                  border-left: 4px solid #409eff;
                  
                  .remarks-label {
                    font-size: 12px;
                    color: #606266;
                    font-weight: 600;
                    margin-bottom: 4px;
                  }
                  
                  .remarks-content {
                    font-size: 14px;
                    color: #303133;
                    line-height: 1.5;
                  }
                }
              }
            }
          }
        }
      }
      
      .pagination-container {
        margin-top: 24px;
        display: flex;
        justify-content: center;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .meal-overview {
    grid-template-columns: 1fr !important;
  }
  
  .detail-grid {
    grid-template-columns: 1fr !important;
  }
  
  .diet-record-item {
    flex-direction: column;
    gap: 12px;
    
    .record-date {
      text-align: left;
    }
  }
  
  .meal-header {
    flex-wrap: wrap;
    gap: 8px;
    
    .meal-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }
  
  .header-actions {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
