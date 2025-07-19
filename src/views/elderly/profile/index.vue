<template>
  <div class="elderly-profile-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <el-button @click="goBack" :icon="icons.ArrowLeft" circle />
          <div class="header-info">
            <h2 class="page-title">
              <el-icon class="title-icon"><User /></el-icon>
              {{ elderlyInfo.name }} 的档案
            </h2>
            <p class="page-description">查看老人的详细信息、健康记录和护理历史</p>
          </div>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="editProfile" :icon="icons.Edit">
            编辑档案
          </el-button>
          <el-button type="success" @click="generateReport" :icon="icons.Document">
            生成报告
          </el-button>
        </div>
      </div>
    </div>

    <!-- 老人基本信息卡片 -->
    <div class="profile-overview">
      <el-card class="profile-card" shadow="never">
        <div class="profile-content">
          <div class="profile-avatar">
            <el-avatar :size="120" class="elderly-avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
            <div class="avatar-info">
              <h3 class="elderly-name">{{ elderlyInfo.name }}</h3>
              <div class="elderly-meta">
                <el-tag :type="getGenderTag(elderlyInfo.gender)" size="small">
                  {{ elderlyInfo.gender === 1 ? '男' : '女' }}
                </el-tag>
                <el-tag type="info" size="small">{{ elderlyInfo.age }}岁</el-tag>
                <el-tag :type="getCareTag(elderlyInfo.careLevel)" size="small">
                  {{ getCareLevel(elderlyInfo.careLevel) }}
                </el-tag>
              </div>
            </div>
          </div>
          
          <div class="profile-details">
            <div class="detail-section">
              <h4 class="section-title">基本信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="detail-label">身份证号：</span>
                  <span class="detail-value">{{ elderlyInfo.idCard }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">联系电话：</span>
                  <span class="detail-value">{{ elderlyInfo.phone }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">入住日期：</span>
                  <span class="detail-value">{{ formatDate(elderlyInfo.admissionDate) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">房间号：</span>
                  <span class="detail-value">{{ elderlyInfo.roomNumber }}号房</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">负责护工：</span>
                  <span class="detail-value">{{ elderlyInfo.caregiverName }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">紧急联系人：</span>
                  <span class="detail-value">{{ elderlyInfo.emergencyContact }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4 class="section-title">健康状况</h4>
              <div class="health-summary">
                <div class="health-item">
                  <span class="health-label">血型：</span>
                  <span class="health-value">{{ elderlyInfo.bloodType }}</span>
                </div>
                <div class="health-item">
                  <span class="health-label">过敏史：</span>
                  <span class="health-value">{{ elderlyInfo.allergies || '无' }}</span>
                </div>
                <div class="health-item">
                  <span class="health-label">既往病史：</span>
                  <span class="health-value">{{ elderlyInfo.medicalHistory || '无' }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="profile-status">
            <div class="status-item">
              <div class="status-icon health">
                <el-icon><FirstAidKit /></el-icon>
              </div>
              <div class="status-content">
                <div class="status-title">健康状态</div>
                <div class="status-value" :class="elderlyInfo.healthStatus">
                  {{ getHealthStatusText(elderlyInfo.healthStatus) }}
                </div>
              </div>
            </div>
            
            <div class="status-item">
              <div class="status-icon care">
                <el-icon><UserFilled /></el-icon>
              </div>
              <div class="status-content">
                <div class="status-title">护理状态</div>
                <div class="status-value">正常护理中</div>
              </div>
            </div>
            
            <div class="status-item">
              <div class="status-icon room">
                <el-icon><House /></el-icon>
              </div>
              <div class="status-content">
                <div class="status-title">居住状态</div>
                <div class="status-value">在住</div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 记录导航标签 -->
    <div class="record-tabs">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane label="健康记录" name="health">
          <HealthRecords :elderly-id="elderlyId" :elderly-name="elderlyInfo.name" />
        </el-tab-pane>
        <el-tab-pane label="饮食记录" name="diet">
          <DietRecords :elderly-id="elderlyId" :elderly-name="elderlyInfo.name" />
        </el-tab-pane>
        <el-tab-pane label="护理记录" name="care">
          <CareRecords :elderly-id="elderlyId" :elderly-name="elderlyInfo.name" />
        </el-tab-pane>
        <el-tab-pane label="健康趋势" name="trend">
          <HealthTrend :elderly-id="elderlyId" :elderly-name="elderlyInfo.name" />
        </el-tab-pane>
        <el-tab-pane label="家属沟通" name="family">
          <FamilyCommunication :elderly-id="elderlyId" :elderly-name="elderlyInfo.name" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getElderlyById } from '@/data/elderlyData.js'
import { 
  ArrowLeft,
  Edit,
  Document,
  User,
  FirstAidKit,
  UserFilled,
  House
} from '@element-plus/icons-vue'

// 导入子组件
import HealthRecords from './components/HealthRecords.vue'
import DietRecords from './components/DietRecords.vue'
import CareRecords from './components/CareRecords.vue'
import HealthTrend from './components/HealthTrend.vue'
import FamilyCommunication from './components/FamilyCommunication.vue'

// 将图标组件标记为非响应式
const icons = {
  ArrowLeft: markRaw(ArrowLeft),
  Edit: markRaw(Edit),
  Document: markRaw(Document),
  User: markRaw(User),
  FirstAidKit: markRaw(FirstAidKit),
  UserFilled: markRaw(UserFilled),
  House: markRaw(House)
}

const route = useRoute()
const router = useRouter()

// 获取老人ID
const elderlyId = ref(route.params.id || '1')
const activeTab = ref('health')

// 老人信息
const elderlyInfo = ref({})

// 方法
const goBack = () => {
  router.go(-1)
}

const editProfile = () => {
  ElMessage.info('编辑档案功能')
}

const generateReport = () => {
  ElMessage.info('生成健康报告功能')
}

const handleTabClick = (tab) => {
  console.log('切换到标签:', tab.props.name)
}

const getGenderTag = (gender) => {
  return gender === 1 ? 'primary' : 'danger'
}

const getCareTag = (level) => {
  const tags = { 1: 'success', 2: 'warning', 3: 'danger' }
  return tags[level] || 'info'
}

const getCareLevel = (level) => {
  const levels = { 1: '轻度护理', 2: '中度护理', 3: '重度护理' }
  return levels[level] || '未知'
}

const getHealthStatusText = (status) => {
  const texts = {
    'good': '健康',
    'stable': '稳定',
    'attention': '需关注',
    'poor': '较差'
  }
  return texts[status] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

onMounted(() => {
  // 根据路由参数加载老人信息
  const elderly = getElderlyById(elderlyId.value)
  if (elderly) {
    elderlyInfo.value = elderly
  } else {
    ElMessage.error('未找到该老人信息')
    router.push('/dashboard/elderly/manage')
  }
})
</script>

<style lang="scss" scoped>
.elderly-profile-page {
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
      display: flex;
      align-items: center;
      gap: 16px;
      
      .header-info {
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
    
    .header-right {
      display: flex;
      gap: 12px;
    }
  }
}

// 档案概览样式
.profile-overview {
  margin-bottom: 24px;
  
  .profile-card {
    border-radius: 12px;
    overflow: hidden;
    
    .profile-content {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 32px;
      align-items: start;
      
      .profile-avatar {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        
        .elderly-avatar {
          background: linear-gradient(135deg, #67c23a, #81c784);
        }
        
        .avatar-info {
          text-align: center;
          
          .elderly-name {
            margin: 0 0 12px 0;
            font-size: 20px;
            font-weight: 600;
            color: #303133;
          }
          
          .elderly-meta {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
        }
      }
      
      .profile-details {
        .detail-section {
          margin-bottom: 24px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .section-title {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin-bottom: 16px;
            padding-bottom: 8px;
            border-bottom: 2px solid #409eff;
          }
          
          .detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 12px;
            
            .detail-item {
              display: flex;
              justify-content: space-between;
              padding: 8px 12px;
              background: #f8f9fa;
              border-radius: 6px;
              
              .detail-label {
                color: #606266;
                font-size: 14px;
              }
              
              .detail-value {
                color: #303133;
                font-weight: 500;
                font-size: 14px;
              }
            }
          }
          
          .health-summary {
            .health-item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;
              padding: 8px 0;
              border-bottom: 1px solid #ebeef5;
              
              &:last-child {
                border-bottom: none;
                margin-bottom: 0;
              }
              
              .health-label {
                color: #606266;
                font-size: 14px;
              }
              
              .health-value {
                color: #303133;
                font-weight: 500;
                font-size: 14px;
              }
            }
          }
        }
      }
      
      .profile-status {
        display: flex;
        flex-direction: column;
        gap: 16px;
        
        .status-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: #f8f9fa;
          border-radius: 8px;
          
          .status-icon {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            
            &.health {
              background: linear-gradient(135deg, #67c23a, #81c784);
              color: white;
            }
            
            &.care {
              background: linear-gradient(135deg, #409eff, #64b5f6);
              color: white;
            }
            
            &.room {
              background: linear-gradient(135deg, #e6a23c, #ffb74d);
              color: white;
            }
          }
          
          .status-content {
            .status-title {
              font-size: 12px;
              color: #909399;
              margin-bottom: 4px;
            }
            
            .status-value {
              font-size: 14px;
              font-weight: 500;
              
              &.good {
                color: #67c23a;
              }
              
              &.stable {
                color: #409eff;
              }
              
              &.attention {
                color: #e6a23c;
              }
              
              &.poor {
                color: #f56c6c;
              }
            }
          }
        }
      }
    }
  }
}

// 记录标签样式
.record-tabs {
  .el-tabs {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .elderly-profile-page {
    padding: 12px;
  }
  
  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
    }
  }
  
  .profile-content {
    grid-template-columns: 1fr !important;
    gap: 24px;
    text-align: center;
    
    .profile-avatar {
      .elderly-meta {
        flex-direction: row;
        justify-content: center;
        flex-wrap: wrap;
      }
    }
    
    .detail-grid {
      grid-template-columns: 1fr !important;
    }
  }
}
</style>
