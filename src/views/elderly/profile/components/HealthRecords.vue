<template>
  <div class="health-records">
    <!-- 最新健康状况 -->
    <div class="latest-health">
      <el-card class="latest-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><FirstAidKit /></el-icon>
            <span class="header-title">最新健康状况</span>
            <span class="update-time">{{ formatDateTime(latestRecord.checkTime) }}</span>
          </div>
        </template>
        <div class="vital-signs">
          <div class="vital-item">
            <div class="vital-icon blood-pressure">
              <el-icon><Monitor /></el-icon>
            </div>
            <div class="vital-content">
              <div class="vital-label">血压</div>
              <div class="vital-value" :class="getVitalStatus(latestRecord.bloodPressure, 'bp')">
                {{ latestRecord.bloodPressure }}
              </div>
              <div class="vital-unit">mmHg</div>
            </div>
          </div>
          
          <div class="vital-item">
            <div class="vital-icon heart-rate">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="vital-content">
              <div class="vital-label">心率</div>
              <div class="vital-value" :class="getVitalStatus(latestRecord.heartRate, 'hr')">
                {{ latestRecord.heartRate }}
              </div>
              <div class="vital-unit">次/分</div>
            </div>
          </div>
          
          <div class="vital-item">
            <div class="vital-icon temperature">
              <el-icon><Sunny /></el-icon>
            </div>
            <div class="vital-content">
              <div class="vital-label">体温</div>
              <div class="vital-value" :class="getVitalStatus(latestRecord.temperature, 'temp')">
                {{ latestRecord.temperature }}
              </div>
              <div class="vital-unit">℃</div>
            </div>
          </div>
          
          <div class="vital-item">
            <div class="vital-icon blood-sugar">
              <el-icon><DataLine /></el-icon>
            </div>
            <div class="vital-content">
              <div class="vital-label">血糖</div>
              <div class="vital-value" :class="getVitalStatus(latestRecord.bloodSugar, 'bs')">
                {{ latestRecord.bloodSugar }}
              </div>
              <div class="vital-unit">mmol/L</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 健康记录列表 -->
    <div class="records-list">
      <el-card class="records-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-title">健康记录历史</span>
            <div class="header-actions">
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
        
        <div class="records-timeline">
          <el-timeline>
            <el-timeline-item
              v-for="record in filteredRecords"
              :key="record.id"
              :timestamp="formatDateTime(record.checkTime)"
              placement="top"
              :type="getTimelineType(record.status)"
            >
              <el-card class="record-item" shadow="hover">
                <div class="record-header">
                  <div class="record-info">
                    <h4 class="record-title">健康检测记录</h4>
                    <div class="record-meta">
                      <el-tag :type="getStatusTag(record.status)" size="small">
                        {{ getStatusText(record.status) }}
                      </el-tag>
                      <span class="operator">检测人：{{ record.operatorName }}</span>
                    </div>
                  </div>
                  <div class="record-actions">
                    <el-button type="text" @click="viewDetail(record)" :icon="icons.View">
                      详情
                    </el-button>
                    <el-button type="text" @click="editRecord(record)" :icon="icons.Edit">
                      编辑
                    </el-button>
                  </div>
                </div>
                
                <div class="record-content">
                  <div class="vital-grid">
                    <div class="vital-cell">
                      <span class="cell-label">血压：</span>
                      <span class="cell-value" :class="getVitalStatus(record.bloodPressure, 'bp')">
                        {{ record.bloodPressure }}
                      </span>
                    </div>
                    <div class="vital-cell">
                      <span class="cell-label">心率：</span>
                      <span class="cell-value" :class="getVitalStatus(record.heartRate, 'hr')">
                        {{ record.heartRate }}
                      </span>
                    </div>
                    <div class="vital-cell">
                      <span class="cell-label">体温：</span>
                      <span class="cell-value" :class="getVitalStatus(record.temperature, 'temp')">
                        {{ record.temperature }}℃
                      </span>
                    </div>
                    <div class="vital-cell">
                      <span class="cell-label">血糖：</span>
                      <span class="cell-value" :class="getVitalStatus(record.bloodSugar, 'bs')">
                        {{ record.bloodSugar }}
                      </span>
                    </div>
                    <div class="vital-cell">
                      <span class="cell-label">血氧：</span>
                      <span class="cell-value" :class="getVitalStatus(record.oxygenSaturation, 'oxygen')">
                        {{ record.oxygenSaturation }}%
                      </span>
                    </div>
                  </div>
                  
                  <div class="record-remarks" v-if="record.remarks">
                    <div class="remarks-label">备注：</div>
                    <div class="remarks-content">{{ record.remarks }}</div>
                  </div>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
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
import { getHealthRecordsByElderlyId } from '@/data/healthRecords.js'
import { 
  FirstAidKit,
  Monitor,
  Timer,
  Sunny,
  DataLine,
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
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 最新记录
const latestRecord = ref({
  checkTime: '2024-01-15 14:30:00',
  bloodPressure: '125/82',
  heartRate: '75',
  temperature: '36.6',
  bloodSugar: '6.2',
  oxygenSaturation: '98'
})

// 健康记录数据
const healthRecords = ref([])

// 过滤后的记录
const filteredRecords = computed(() => {
  let filtered = [...healthRecords.value]
  
  if (dateRange.value && dateRange.value.length === 2) {
    const [startDate, endDate] = dateRange.value
    filtered = filtered.filter(record => {
      const recordDate = new Date(record.checkTime)
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  return filtered
})

// 方法
const getVitalStatus = (value, type) => {
  // 简化的状态判断逻辑
  if (type === 'bp') {
    const [systolic] = value.split('/').map(Number)
    if (systolic > 140) return 'danger'
    if (systolic > 130) return 'warning'
    return 'normal'
  }
  if (type === 'hr') {
    const rate = Number(value)
    if (rate > 100 || rate < 60) return 'warning'
    return 'normal'
  }
  if (type === 'temp') {
    const temp = Number(value)
    if (temp > 37.5 || temp < 36) return 'warning'
    return 'normal'
  }
  if (type === 'bs') {
    const sugar = Number(value)
    if (sugar > 7.0) return 'warning'
    return 'normal'
  }
  if (type === 'oxygen') {
    const oxygen = Number(value)
    if (oxygen < 95) return 'warning'
    return 'normal'
  }
  return 'normal'
}

const getStatusTag = (status) => {
  const tags = {
    'normal': 'success',
    'attention': 'warning',
    'abnormal': 'danger'
  }
  return tags[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'normal': '正常',
    'attention': '需关注',
    'abnormal': '异常'
  }
  return texts[status] || '未知'
}

const getTimelineType = (status) => {
  const types = {
    'normal': 'success',
    'attention': 'warning',
    'abnormal': 'danger'
  }
  return types[status] || 'primary'
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const filterRecords = () => {
  pagination.page = 1
  // 重新计算分页
}

const addRecord = () => {
  ElMessage.info('新增健康记录功能')
}

const viewDetail = (record) => {
  ElMessage.info(`查看${props.elderlyName}的健康记录详情`)
}

const editRecord = (record) => {
  ElMessage.info(`编辑${props.elderlyName}的健康记录`)
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
}

const handleCurrentChange = (val) => {
  pagination.page = val
}

onMounted(() => {
  // 加载健康记录数据
  const records = getHealthRecordsByElderlyId(props.elderlyId)
  healthRecords.value = records
  pagination.total = records.length

  // 设置最新记录
  if (records.length > 0) {
    const latest = records[0]
    latestRecord.value = {
      checkTime: latest.checkTime,
      bloodPressure: latest.bloodPressure,
      heartRate: latest.heartRate,
      temperature: latest.temperature,
      bloodSugar: latest.bloodSugar,
      oxygenSaturation: latest.oxygenSaturation
    }
  }
})
</script>

<style lang="scss" scoped>
.health-records {
  .latest-health {
    margin-bottom: 24px;
    
    .latest-card {
      border-radius: 12px;
      
      .card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .header-icon {
          color: #67c23a;
        }
        
        .header-title {
          font-weight: 600;
          color: #303133;
          flex: 1;
        }
        
        .update-time {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .vital-signs {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        
        .vital-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: #f8f9fa;
          border-radius: 8px;
          
          .vital-icon {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            
            &.blood-pressure {
              background: linear-gradient(135deg, #f56c6c, #ff8a80);
              color: white;
            }
            
            &.heart-rate {
              background: linear-gradient(135deg, #e6a23c, #ffb74d);
              color: white;
            }
            
            &.temperature {
              background: linear-gradient(135deg, #409eff, #64b5f6);
              color: white;
            }
            
            &.blood-sugar {
              background: linear-gradient(135deg, #67c23a, #81c784);
              color: white;
            }
          }
          
          .vital-content {
            .vital-label {
              font-size: 12px;
              color: #909399;
              margin-bottom: 4px;
            }
            
            .vital-value {
              font-size: 20px;
              font-weight: 600;
              margin-bottom: 2px;
              
              &.normal {
                color: #67c23a;
              }
              
              &.warning {
                color: #e6a23c;
              }
              
              &.danger {
                color: #f56c6c;
              }
            }
            
            .vital-unit {
              font-size: 12px;
              color: #c0c4cc;
            }
          }
        }
      }
    }
  }
  
  .records-list {
    .records-card {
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
      
      .records-timeline {
        .record-item {
          margin-bottom: 0;
          
          .record-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 16px;
            
            .record-info {
              .record-title {
                margin: 0 0 8px 0;
                font-size: 16px;
                color: #303133;
              }
              
              .record-meta {
                display: flex;
                gap: 12px;
                align-items: center;
                
                .operator {
                  font-size: 12px;
                  color: #909399;
                }
              }
            }
            
            .record-actions {
              display: flex;
              gap: 8px;
            }
          }
          
          .record-content {
            .vital-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
              gap: 12px;
              margin-bottom: 16px;
              
              .vital-cell {
                display: flex;
                justify-content: space-between;
                padding: 8px 12px;
                background: #f5f7fa;
                border-radius: 4px;
                
                .cell-label {
                  font-size: 12px;
                  color: #909399;
                }
                
                .cell-value {
                  font-size: 12px;
                  font-weight: 500;
                  
                  &.normal {
                    color: #67c23a;
                  }
                  
                  &.warning {
                    color: #e6a23c;
                  }
                  
                  &.danger {
                    color: #f56c6c;
                  }
                }
              }
            }
            
            .record-remarks {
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
  .vital-signs {
    grid-template-columns: 1fr !important;
  }
  
  .vital-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }
  
  .record-header {
    flex-direction: column;
    gap: 12px;
    
    .record-actions {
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
