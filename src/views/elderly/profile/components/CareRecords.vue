<template>
  <div class="care-records">
    <!-- 护理统计概览 -->
    <div class="care-overview">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="stat-card daily-care">
            <div class="stat-icon">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">日常护理</div>
              <div class="stat-value">{{ careStats.dailyCare }}</div>
              <div class="stat-desc">本月次数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="stat-card medical-care">
            <div class="stat-icon">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">医疗护理</div>
              <div class="stat-value">{{ careStats.medicalCare }}</div>
              <div class="stat-desc">本月次数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="stat-card rehabilitation">
            <div class="stat-icon">
              <el-icon><Trophy /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">康复护理</div>
              <div class="stat-value">{{ careStats.rehabilitation }}</div>
              <div class="stat-desc">本月次数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="stat-card total-hours">
            <div class="stat-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-title">护理时长</div>
              <div class="stat-value">{{ careStats.totalHours }}</div>
              <div class="stat-desc">本月小时</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 护理记录列表 -->
    <div class="care-list">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-title">护理记录历史</span>
            <div class="header-actions">
              <el-select v-model="careTypeFilter" placeholder="护理类型" size="small" clearable>
                <el-option label="日常护理" value="daily" />
                <el-option label="医疗护理" value="medical" />
                <el-option label="康复护理" value="rehabilitation" />
                <el-option label="心理护理" value="psychological" />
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
        
        <div class="records-timeline">
          <el-timeline>
            <el-timeline-item
              v-for="record in filteredRecords"
              :key="record.id"
              :timestamp="formatDateTime(record.careTime)"
              placement="top"
              :type="getCareTypeColor(record.careType)"
            >
              <el-card class="record-item" shadow="hover">
                <div class="record-header">
                  <div class="record-info">
                    <div class="care-type-icon" :class="record.careType">
                      <el-icon v-if="record.careType === 'daily'"><UserFilled /></el-icon>
                      <el-icon v-else-if="record.careType === 'medical'"><FirstAidKit /></el-icon>
                      <el-icon v-else-if="record.careType === 'rehabilitation'"><Trophy /></el-icon>
                      <el-icon v-else><Heart /></el-icon>
                    </div>
                    <div class="care-details">
                      <h4 class="care-title">{{ getCareTypeName(record.careType) }}</h4>
                      <div class="care-meta">
                        <el-tag :type="getUrgencyTag(record.urgency)" size="small">
                          {{ getUrgencyText(record.urgency) }}
                        </el-tag>
                        <span class="duration">时长：{{ record.duration }}分钟</span>
                        <span class="operator">护理人：{{ record.operatorName }}</span>
                      </div>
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
                  <div class="care-items" v-if="record.careItems && record.careItems.length">
                    <div class="items-label">护理内容：</div>
                    <div class="items-tags">
                      <el-tag 
                        v-for="item in record.careItems" 
                        :key="item"
                        type="info" 
                        size="small"
                      >
                        {{ item }}
                      </el-tag>
                    </div>
                  </div>
                  
                  <div class="elderly-status" v-if="record.elderlyStatus">
                    <div class="status-label">老人状态：</div>
                    <el-tag :type="getStatusTag(record.elderlyStatus)" size="small">
                      {{ getStatusText(record.elderlyStatus) }}
                    </el-tag>
                  </div>
                  
                  <div class="care-description" v-if="record.description">
                    <div class="desc-label">详细描述：</div>
                    <div class="desc-content">{{ record.description }}</div>
                  </div>
                  
                  <div class="care-remarks" v-if="record.remarks">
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
import { getCareRecordsByElderlyId } from '@/data/healthRecords.js'
import { 
  UserFilled,
  FirstAidKit,
  Trophy,
  Clock,
  Document,
  Plus,
  View,
  Edit,
  Heart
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
const careTypeFilter = ref('')
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 护理统计数据
const careStats = ref({
  dailyCare: 45,
  medicalCare: 12,
  rehabilitation: 8,
  totalHours: 156
})

// 护理记录数据
const careRecords = ref([])

// 计算属性
const filteredRecords = computed(() => {
  let filtered = [...careRecords.value]
  
  if (careTypeFilter.value) {
    filtered = filtered.filter(record => record.careType === careTypeFilter.value)
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    const [startDate, endDate] = dateRange.value
    filtered = filtered.filter(record => {
      const recordDate = new Date(record.careTime)
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  return filtered
})

// 方法
const getCareTypeName = (type) => {
  const names = {
    'daily': '日常护理',
    'medical': '医疗护理',
    'rehabilitation': '康复护理',
    'psychological': '心理护理'
  }
  return names[type] || '其他护理'
}

const getCareTypeColor = (type) => {
  const colors = {
    'daily': 'primary',
    'medical': 'danger',
    'rehabilitation': 'success',
    'psychological': 'warning'
  }
  return colors[type] || 'info'
}

const getUrgencyTag = (urgency) => {
  const tags = {
    'normal': 'info',
    'urgent': 'warning',
    'emergency': 'danger'
  }
  return tags[urgency] || 'info'
}

const getUrgencyText = (urgency) => {
  const texts = {
    'normal': '正常',
    'urgent': '紧急',
    'emergency': '非常紧急'
  }
  return texts[urgency] || '正常'
}

const getStatusTag = (status) => {
  const tags = {
    'good': 'success',
    'normal': 'info',
    'attention': 'warning',
    'poor': 'danger'
  }
  return tags[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'good': '良好',
    'normal': '一般',
    'attention': '需关注',
    'poor': '较差'
  }
  return texts[status] || '未知'
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const filterRecords = () => {
  pagination.page = 1
}

const addRecord = () => {
  ElMessage.info('新增护理记录功能')
}

const viewDetail = (record) => {
  ElMessage.info(`查看${props.elderlyName}的护理记录详情`)
}

const editRecord = (record) => {
  ElMessage.info(`编辑${props.elderlyName}的护理记录`)
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
}

const handleCurrentChange = (val) => {
  pagination.page = val
}

onMounted(() => {
  // 加载护理记录数据
  const records = getCareRecordsByElderlyId(props.elderlyId)
  careRecords.value = records
  pagination.total = records.length
})
</script>

<style lang="scss" scoped>
.care-records {
  .care-overview {
    margin-bottom: 24px;
    
    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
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
      
      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
      }
      
      .stat-content {
        flex: 1;
        
        .stat-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 8px;
        }
        
        .stat-value {
          font-size: 24px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }
        
        .stat-desc {
          font-size: 12px;
          color: #c0c4cc;
        }
      }
      
      &.daily-care .stat-icon {
        background: linear-gradient(135deg, #409eff, #64b5f6);
        color: white;
      }
      
      &.medical-care .stat-icon {
        background: linear-gradient(135deg, #f56c6c, #ff8a80);
        color: white;
      }
      
      &.rehabilitation .stat-icon {
        background: linear-gradient(135deg, #67c23a, #81c784);
        color: white;
      }
      
      &.total-hours .stat-icon {
        background: linear-gradient(135deg, #e6a23c, #ffb74d);
        color: white;
      }
    }
  }
  
  .care-list {
    .list-card {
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
              display: flex;
              gap: 16px;
              align-items: center;
              
              .care-type-icon {
                width: 48px;
                height: 48px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
                
                &.daily {
                  background: linear-gradient(135deg, #409eff, #64b5f6);
                  color: white;
                }
                
                &.medical {
                  background: linear-gradient(135deg, #f56c6c, #ff8a80);
                  color: white;
                }
                
                &.rehabilitation {
                  background: linear-gradient(135deg, #67c23a, #81c784);
                  color: white;
                }
                
                &.psychological {
                  background: linear-gradient(135deg, #e6a23c, #ffb74d);
                  color: white;
                }
              }
              
              .care-details {
                .care-title {
                  margin: 0 0 8px 0;
                  font-size: 16px;
                  color: #303133;
                }
                
                .care-meta {
                  display: flex;
                  gap: 12px;
                  align-items: center;
                  
                  .duration,
                  .operator {
                    font-size: 12px;
                    color: #909399;
                  }
                }
              }
            }
            
            .record-actions {
              display: flex;
              gap: 8px;
            }
          }
          
          .record-content {
            .care-items {
              margin-bottom: 12px;
              
              .items-label {
                font-size: 12px;
                color: #606266;
                margin-bottom: 6px;
              }
              
              .items-tags {
                display: flex;
                gap: 6px;
                flex-wrap: wrap;
              }
            }
            
            .elderly-status {
              margin-bottom: 12px;
              display: flex;
              align-items: center;
              gap: 8px;
              
              .status-label {
                font-size: 12px;
                color: #606266;
              }
            }
            
            .care-description {
              margin-bottom: 12px;
              
              .desc-label {
                font-size: 12px;
                color: #606266;
                font-weight: 600;
                margin-bottom: 6px;
              }
              
              .desc-content {
                font-size: 14px;
                color: #303133;
                line-height: 1.5;
                padding: 8px 12px;
                background: #f8f9fa;
                border-radius: 4px;
              }
            }
            
            .care-remarks {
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
  .care-overview {
    .stat-card {
      margin-bottom: 16px;
    }
  }
  
  .record-header {
    flex-direction: column;
    gap: 12px;
    
    .record-info {
      width: 100%;
    }
    
    .record-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }
  
  .care-meta {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 6px !important;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
