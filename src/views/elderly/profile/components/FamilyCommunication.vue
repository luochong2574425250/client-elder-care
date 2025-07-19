<template>
  <div class="family-communication">
    <!-- 家属信息 -->
    <div class="family-info">
      <el-card class="info-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><UserFilled /></el-icon>
            <span class="header-title">家属联系信息</span>
            <el-button type="primary" size="small" @click="editFamilyInfo" :icon="icons.Edit">
              编辑
            </el-button>
          </div>
        </template>
        <div class="family-list">
          <div 
            v-for="family in familyMembers" 
            :key="family.id"
            class="family-member"
          >
            <div class="member-avatar">
              <el-avatar :size="48">
                <el-icon><User /></el-icon>
              </el-avatar>
            </div>
            <div class="member-info">
              <div class="member-name">{{ family.name }}</div>
              <div class="member-relation">{{ family.relation }}</div>
              <div class="member-contact">
                <span class="phone">{{ family.phone }}</span>
                <span class="address" v-if="family.address">{{ family.address }}</span>
              </div>
            </div>
            <div class="member-actions">
              <el-button type="text" @click="callFamily(family)" :icon="icons.Phone">
                拨打
              </el-button>
              <el-button type="text" @click="sendMessage(family)" :icon="icons.Message">
                发送消息
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 沟通记录 -->
    <div class="communication-records">
      <el-card class="records-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><ChatDotRound /></el-icon>
            <span class="header-title">沟通记录</span>
            <div class="header-actions">
              <el-select v-model="communicationTypeFilter" placeholder="沟通类型" size="small" clearable>
                <el-option label="电话沟通" value="phone" />
                <el-option label="微信沟通" value="wechat" />
                <el-option label="面访" value="visit" />
                <el-option label="邮件" value="email" />
              </el-select>
              <el-button type="primary" size="small" @click="addCommunication" :icon="icons.Plus">
                新增记录
              </el-button>
            </div>
          </div>
        </template>
        
        <div class="records-timeline">
          <el-timeline>
            <el-timeline-item
              v-for="record in filteredCommunications"
              :key="record.id"
              :timestamp="formatDateTime(record.communicationTime)"
              placement="top"
              :type="getCommunicationTypeColor(record.type)"
            >
              <el-card class="communication-item" shadow="hover">
                <div class="communication-header">
                  <div class="communication-info">
                    <div class="type-icon" :class="record.type">
                      <el-icon v-if="record.type === 'phone'"><Phone /></el-icon>
                      <el-icon v-else-if="record.type === 'wechat'"><ChatDotRound /></el-icon>
                      <el-icon v-else-if="record.type === 'visit'"><User /></el-icon>
                      <el-icon v-else><Message /></el-icon>
                    </div>
                    <div class="communication-details">
                      <h4 class="communication-title">{{ getCommunicationTypeName(record.type) }}</h4>
                      <div class="communication-meta">
                        <span class="family-member">{{ record.familyMemberName }}</span>
                        <span class="duration" v-if="record.duration">时长：{{ record.duration }}分钟</span>
                        <span class="operator">记录人：{{ record.operatorName }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="communication-actions">
                    <el-button type="text" @click="viewDetail(record)" :icon="icons.View">
                      详情
                    </el-button>
                    <el-button type="text" @click="editRecord(record)" :icon="icons.Edit">
                      编辑
                    </el-button>
                  </div>
                </div>
                
                <div class="communication-content">
                  <div class="communication-topic" v-if="record.topic">
                    <div class="topic-label">沟通主题：</div>
                    <div class="topic-content">{{ record.topic }}</div>
                  </div>
                  
                  <div class="communication-summary">
                    <div class="summary-label">沟通内容：</div>
                    <div class="summary-content">{{ record.summary }}</div>
                  </div>
                  
                  <div class="family-feedback" v-if="record.familyFeedback">
                    <div class="feedback-label">家属反馈：</div>
                    <div class="feedback-content">{{ record.familyFeedback }}</div>
                  </div>
                  
                  <div class="follow-up" v-if="record.followUpRequired">
                    <div class="follow-up-label">后续跟进：</div>
                    <div class="follow-up-content">
                      <el-tag type="warning" size="small">需要跟进</el-tag>
                      <span class="follow-up-desc">{{ record.followUpDescription }}</span>
                    </div>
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
import { getCommunicationRecordsByElderlyId } from '@/data/healthRecords.js'
import { getElderlyById } from '@/data/elderlyData.js'
import { 
  UserFilled,
  User,
  Edit,
  Phone,
  Message,
  ChatDotRound,
  Plus,
  View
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
  Edit: markRaw(Edit),
  Phone: markRaw(Phone),
  Message: markRaw(Message),
  Plus: markRaw(Plus),
  View: markRaw(View)
}

// 响应式数据
const communicationTypeFilter = ref('')
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 家属成员信息
const familyMembers = ref([])

// 沟通记录数据
const communicationRecords = ref([])

// 计算属性
const filteredCommunications = computed(() => {
  let filtered = [...communicationRecords.value]
  
  if (communicationTypeFilter.value) {
    filtered = filtered.filter(record => record.type === communicationTypeFilter.value)
  }
  
  return filtered
})

// 方法
const getCommunicationTypeName = (type) => {
  const names = {
    'phone': '电话沟通',
    'wechat': '微信沟通',
    'visit': '面访',
    'email': '邮件沟通'
  }
  return names[type] || '其他沟通'
}

const getCommunicationTypeColor = (type) => {
  const colors = {
    'phone': 'primary',
    'wechat': 'success',
    'visit': 'warning',
    'email': 'info'
  }
  return colors[type] || 'primary'
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const editFamilyInfo = () => {
  ElMessage.info('编辑家属信息功能')
}

const callFamily = (family) => {
  ElMessage.info(`拨打${family.name}的电话：${family.phone}`)
}

const sendMessage = (family) => {
  ElMessage.info(`发送消息给${family.name}`)
}

const addCommunication = () => {
  ElMessage.info('新增沟通记录功能')
}

const viewDetail = (record) => {
  ElMessage.info(`查看与${record.familyMemberName}的沟通记录详情`)
}

const editRecord = (record) => {
  ElMessage.info(`编辑与${record.familyMemberName}的沟通记录`)
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
}

const handleCurrentChange = (val) => {
  pagination.page = val
}

onMounted(() => {
  // 加载老人信息和家属信息
  const elderly = getElderlyById(props.elderlyId)
  if (elderly && elderly.familyMembers) {
    familyMembers.value = elderly.familyMembers
  }

  // 加载沟通记录数据
  const records = getCommunicationRecordsByElderlyId(props.elderlyId)
  communicationRecords.value = records
  pagination.total = records.length
})
</script>

<style lang="scss" scoped>
.family-communication {
  .family-info {
    margin-bottom: 24px;
    
    .info-card {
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
      }
      
      .family-list {
        .family-member {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 0;
          border-bottom: 1px solid #f0f0f0;
          
          &:last-child {
            border-bottom: none;
          }
          
          .member-avatar {
            flex-shrink: 0;
          }
          
          .member-info {
            flex: 1;
            
            .member-name {
              font-size: 16px;
              font-weight: 500;
              color: #303133;
              margin-bottom: 4px;
            }
            
            .member-relation {
              font-size: 12px;
              color: #909399;
              margin-bottom: 8px;
            }
            
            .member-contact {
              display: flex;
              flex-direction: column;
              gap: 4px;
              
              .phone {
                font-size: 14px;
                color: #409eff;
                font-weight: 500;
              }
              
              .address {
                font-size: 12px;
                color: #606266;
              }
            }
          }
          
          .member-actions {
            display: flex;
            gap: 8px;
          }
        }
      }
    }
  }
  
  .communication-records {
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
        .communication-item {
          margin-bottom: 0;
          
          .communication-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 16px;
            
            .communication-info {
              display: flex;
              gap: 16px;
              align-items: center;
              
              .type-icon {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 18px;
                
                &.phone {
                  background: linear-gradient(135deg, #409eff, #64b5f6);
                  color: white;
                }
                
                &.wechat {
                  background: linear-gradient(135deg, #67c23a, #81c784);
                  color: white;
                }
                
                &.visit {
                  background: linear-gradient(135deg, #e6a23c, #ffb74d);
                  color: white;
                }
                
                &.email {
                  background: linear-gradient(135deg, #909399, #b0b3b8);
                  color: white;
                }
              }
              
              .communication-details {
                .communication-title {
                  margin: 0 0 8px 0;
                  font-size: 16px;
                  color: #303133;
                }
                
                .communication-meta {
                  display: flex;
                  gap: 12px;
                  align-items: center;
                  
                  .family-member,
                  .duration,
                  .operator {
                    font-size: 12px;
                    color: #909399;
                  }
                }
              }
            }
            
            .communication-actions {
              display: flex;
              gap: 8px;
            }
          }
          
          .communication-content {
            .communication-topic {
              margin-bottom: 12px;
              
              .topic-label {
                font-size: 12px;
                color: #606266;
                font-weight: 600;
                margin-bottom: 6px;
              }
              
              .topic-content {
                font-size: 14px;
                color: #303133;
                font-weight: 500;
                padding: 8px 12px;
                background: #f0f9ff;
                border-radius: 4px;
                border-left: 4px solid #409eff;
              }
            }
            
            .communication-summary {
              margin-bottom: 12px;
              
              .summary-label {
                font-size: 12px;
                color: #606266;
                font-weight: 600;
                margin-bottom: 6px;
              }
              
              .summary-content {
                font-size: 14px;
                color: #303133;
                line-height: 1.6;
                padding: 12px;
                background: #f8f9fa;
                border-radius: 6px;
              }
            }
            
            .family-feedback {
              margin-bottom: 12px;
              
              .feedback-label {
                font-size: 12px;
                color: #606266;
                font-weight: 600;
                margin-bottom: 6px;
              }
              
              .feedback-content {
                font-size: 14px;
                color: #303133;
                line-height: 1.6;
                padding: 12px;
                background: #f0f9ff;
                border-radius: 6px;
                border-left: 4px solid #67c23a;
              }
            }
            
            .follow-up {
              .follow-up-label {
                font-size: 12px;
                color: #606266;
                font-weight: 600;
                margin-bottom: 6px;
              }
              
              .follow-up-content {
                display: flex;
                align-items: center;
                gap: 8px;
                
                .follow-up-desc {
                  font-size: 12px;
                  color: #e6a23c;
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
  .family-member {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    
    .member-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }
  
  .communication-header {
    flex-direction: column;
    gap: 12px;
    
    .communication-info {
      width: 100%;
    }
    
    .communication-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }
  
  .communication-meta {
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
