<template>
  <div class="elderly-profiles-test">
    <div class="page-header">
      <h1>老人档案测试页面</h1>
      <p>点击下方卡片查看不同老人的详细档案</p>
    </div>
    
    <div class="elderly-grid">
      <div 
        v-for="elderly in elderlyList" 
        :key="elderly.id"
        class="elderly-card"
        @click="viewProfile(elderly.id)"
      >
        <div class="card-header">
          <div class="elderly-avatar">
            <el-icon><User /></el-icon>
          </div>
          <div class="elderly-info">
            <h3 class="elderly-name">{{ elderly.name }}</h3>
            <div class="elderly-meta">
              <el-tag :type="getGenderTag(elderly.gender)" size="small">
                {{ elderly.gender === 1 ? '男' : '女' }}
              </el-tag>
              <el-tag type="info" size="small">{{ elderly.age }}岁</el-tag>
              <el-tag :type="getCareTag(elderly.careLevel)" size="small">
                {{ getCareLevel(elderly.careLevel) }}
              </el-tag>
            </div>
          </div>
        </div>
        
        <div class="card-content">
          <div class="info-item">
            <span class="label">房间号：</span>
            <span class="value">{{ elderly.roomNumber }}号房</span>
          </div>
          <div class="info-item">
            <span class="label">负责护工：</span>
            <span class="value">{{ elderly.caregiverName }}</span>
          </div>
          <div class="info-item">
            <span class="label">入住日期：</span>
            <span class="value">{{ formatDate(elderly.admissionDate) }}</span>
          </div>
          <div class="info-item">
            <span class="label">健康状态：</span>
            <el-tag :type="getHealthTag(elderly.healthStatus)" size="small">
              {{ getHealthStatusText(elderly.healthStatus) }}
            </el-tag>
          </div>
        </div>
        
        <div class="card-footer">
          <div class="data-summary">
            <div class="summary-item">
              <span class="summary-label">健康记录</span>
              <span class="summary-value">{{ getRecordCount(elderly.id, 'health') }}条</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">饮食记录</span>
              <span class="summary-value">{{ getRecordCount(elderly.id, 'diet') }}条</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">护理记录</span>
              <span class="summary-value">{{ getRecordCount(elderly.id, 'care') }}条</span>
            </div>
          </div>
          <el-button type="primary" size="small" @click.stop="viewProfile(elderly.id)">
            查看档案
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 快速导航 -->
    <div class="quick-nav">
      <h2>快速导航</h2>
      <div class="nav-buttons">
        <el-button @click="navigateTo('/dashboard/elderly/manage')">
          <el-icon><Management /></el-icon>
          老人管理
        </el-button>
        <el-button @click="navigateTo('/dashboard/admin/quick-access')">
          <el-icon><Setting /></el-icon>
          管理员入口
        </el-button>
        <el-button @click="navigateTo('/test')">
          <el-icon><Tools /></el-icon>
          系统测试
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getAllElderly, 
  getHealthRecordsByElderlyId, 
  getDietRecordsByElderlyId, 
  getCareRecordsByElderlyId 
} from '@/data/elderlyData.js'
import { 
  healthRecordsData, 
  dietRecordsData, 
  careRecordsData 
} from '@/data/healthRecords.js'
import { 
  User,
  Management,
  Setting,
  Tools
} from '@element-plus/icons-vue'

const router = useRouter()

// 获取所有老人数据
const elderlyList = computed(() => getAllElderly())

// 方法
const viewProfile = (elderlyId) => {
  router.push(`/dashboard/elderly/profile/${elderlyId}`)
}

const navigateTo = (path) => {
  router.push(path)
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

const getHealthTag = (status) => {
  const tags = {
    'good': 'success',
    'stable': 'info',
    'attention': 'warning',
    'poor': 'danger'
  }
  return tags[status] || 'info'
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

const getRecordCount = (elderlyId, type) => {
  switch (type) {
    case 'health':
      return healthRecordsData[elderlyId]?.length || 0
    case 'diet':
      return dietRecordsData[elderlyId]?.length || 0
    case 'care':
      return careRecordsData[elderlyId]?.length || 0
    default:
      return 0
  }
}
</script>

<style lang="scss" scoped>
.elderly-profiles-test {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
  
  .page-header {
    text-align: center;
    margin-bottom: 40px;
    
    h1 {
      font-size: 28px;
      color: #303133;
      margin-bottom: 8px;
    }
    
    p {
      font-size: 16px;
      color: #606266;
    }
  }
  
  .elderly-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 20px;
    margin-bottom: 40px;
    
    .elderly-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      }
      
      .card-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 16px;
        
        .elderly-avatar {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, #67c23a, #81c784);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 24px;
        }
        
        .elderly-info {
          flex: 1;
          
          .elderly-name {
            margin: 0 0 8px 0;
            font-size: 18px;
            color: #303133;
          }
          
          .elderly-meta {
            display: flex;
            gap: 6px;
            flex-wrap: wrap;
          }
        }
      }
      
      .card-content {
        margin-bottom: 16px;
        
        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          
          .label {
            font-size: 12px;
            color: #909399;
          }
          
          .value {
            font-size: 12px;
            color: #303133;
            font-weight: 500;
          }
        }
      }
      
      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .data-summary {
          display: flex;
          gap: 12px;
          
          .summary-item {
            text-align: center;
            
            .summary-label {
              display: block;
              font-size: 10px;
              color: #c0c4cc;
              margin-bottom: 2px;
            }
            
            .summary-value {
              font-size: 12px;
              color: #409eff;
              font-weight: 500;
            }
          }
        }
      }
    }
  }
  
  .quick-nav {
    text-align: center;
    
    h2 {
      font-size: 20px;
      color: #303133;
      margin-bottom: 20px;
    }
    
    .nav-buttons {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      
      .el-button {
        .el-icon {
          margin-right: 8px;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .elderly-profiles-test {
    padding: 12px;
    
    .elderly-grid {
      grid-template-columns: 1fr;
    }
    
    .nav-buttons {
      flex-direction: column;
      align-items: center;
      
      .el-button {
        width: 200px;
      }
    }
  }
}
</style>
