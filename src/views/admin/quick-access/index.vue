<template>
  <div class="admin-quick-access">
    <div class="page-header">
      <h1>管理员快速入口</h1>
      <p>快速访问系统各个功能模块</p>
    </div>
    
    <div class="access-grid">
      <!-- 老人管理 -->
      <div class="access-section">
        <h2>老人管理</h2>
        <div class="access-cards">
          <el-card class="access-card" @click="navigateTo('/dashboard/elderly/manage')">
            <div class="card-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="card-content">
              <h3>在住管理</h3>
              <p>查看和管理在住老人信息</p>
            </div>
          </el-card>
          
          <el-card class="access-card" @click="navigateTo('/dashboard/checkout/check-in')">
            <div class="card-icon">
              <el-icon><Plus /></el-icon>
            </div>
            <div class="card-content">
              <h3>老人入住</h3>
              <p>办理新老人入住手续</p>
            </div>
          </el-card>
          
          <el-card class="access-card" @click="navigateTo('/dashboard/elderly/profile/1')">
            <div class="card-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-content">
              <h3>老人档案</h3>
              <p>查看老人详细档案信息</p>
            </div>
          </el-card>
        </div>
      </div>
      
      <!-- 数据分析 -->
      <div class="access-section">
        <h2>数据分析</h2>
        <div class="access-cards">
          <el-card class="access-card" @click="navigateTo('/dashboard/admin/data-analysis')">
            <div class="card-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="card-content">
              <h3>数据分析中心</h3>
              <p>全院数据统计和分析</p>
            </div>
          </el-card>
          
          <el-card class="access-card" @click="navigateTo('/dashboard/healthRecord')">
            <div class="card-icon">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="card-content">
              <h3>健康记录</h3>
              <p>查看所有老人健康记录</p>
            </div>
          </el-card>
          
          <el-card class="access-card" @click="navigateTo('/dashboard/dietRecord')">
            <div class="card-icon">
              <el-icon><Food /></el-icon>
            </div>
            <div class="card-content">
              <h3>饮食记录</h3>
              <p>查看所有老人饮食记录</p>
            </div>
          </el-card>
        </div>
      </div>
      
      <!-- 系统管理 -->
      <div class="access-section">
        <h2>系统管理</h2>
        <div class="access-cards">
          <el-card class="access-card" @click="navigateTo('/dashboard/room/list')">
            <div class="card-icon">
              <el-icon><House /></el-icon>
            </div>
            <div class="card-content">
              <h3>房间管理</h3>
              <p>管理房间信息和状态</p>
            </div>
          </el-card>
          
          <el-card class="access-card" @click="navigateTo('/dashboard/caregiver/list')">
            <div class="card-icon">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="card-content">
              <h3>员工管理</h3>
              <p>管理护工和员工信息</p>
            </div>
          </el-card>
          
          <el-card class="access-card" @click="navigateTo('/dashboard/fee/standards')">
            <div class="card-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="card-content">
              <h3>费用管理</h3>
              <p>管理收费标准和账单</p>
            </div>
          </el-card>
        </div>
      </div>
    </div>
    
    <!-- 快速操作 -->
    <div class="quick-actions">
      <h2>快速操作</h2>
      <div class="action-buttons">
        <el-button type="primary" size="large" @click="setAdminRole">
          <el-icon><Setting /></el-icon>
          设置管理员角色
        </el-button>
        <el-button type="success" size="large" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
        <el-button type="warning" size="large" @click="viewSystemStatus">
          <el-icon><Monitor /></el-icon>
          系统状态
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { 
  User,
  Plus,
  Document,
  TrendCharts,
  FirstAidKit,
  Food,
  House,
  UserFilled,
  Money,
  Setting,
  Refresh,
  Monitor
} from '@element-plus/icons-vue'

const router = useRouter()
const store = useStore()

const navigateTo = (path) => {
  router.push(path)
}

const setAdminRole = () => {
  localStorage.setItem('token', 'admin-token-123')
  localStorage.setItem('userRole', 'admin')
  localStorage.setItem('userId', '1')
  
  // 更新store
  store.dispatch('loginSuccess', {
    id: '1',
    token: 'admin-token-123',
    role: 'admin',
    realName: '管理员',
    username: 'admin'
  })
  
  ElMessage.success('已设置为管理员角色')
  
  // 刷新页面以更新侧边栏
  setTimeout(() => {
    window.location.reload()
  }, 1000)
}

const refreshData = () => {
  ElMessage.info('数据刷新功能')
}

const viewSystemStatus = () => {
  ElMessage.info('系统状态检查功能')
}
</script>

<style lang="scss" scoped>
.admin-quick-access {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
  
  .page-header {
    text-align: center;
    margin-bottom: 40px;
    
    h1 {
      font-size: 32px;
      color: #303133;
      margin-bottom: 8px;
    }
    
    p {
      font-size: 16px;
      color: #606266;
    }
  }
  
  .access-grid {
    max-width: 1200px;
    margin: 0 auto;
    
    .access-section {
      margin-bottom: 40px;
      
      h2 {
        font-size: 20px;
        color: #303133;
        margin-bottom: 20px;
        padding-left: 12px;
        border-left: 4px solid #409eff;
      }
      
      .access-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 20px;
        
        .access-card {
          cursor: pointer;
          transition: all 0.3s ease;
          border-radius: 12px;
          
          &:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          }
          
          .el-card__body {
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 24px;
          }
          
          .card-icon {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            background: linear-gradient(135deg, #409eff, #64b5f6);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            flex-shrink: 0;
          }
          
          .card-content {
            flex: 1;
            
            h3 {
              margin: 0 0 8px 0;
              font-size: 16px;
              color: #303133;
            }
            
            p {
              margin: 0;
              font-size: 14px;
              color: #606266;
              line-height: 1.5;
            }
          }
        }
      }
    }
  }
  
  .quick-actions {
    max-width: 1200px;
    margin: 0 auto;
    text-align: center;
    
    h2 {
      font-size: 20px;
      color: #303133;
      margin-bottom: 20px;
    }
    
    .action-buttons {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      
      .el-button {
        padding: 12px 24px;
        
        .el-icon {
          margin-right: 8px;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .admin-quick-access {
    padding: 12px;
    
    .access-cards {
      grid-template-columns: 1fr !important;
    }
    
    .action-buttons {
      flex-direction: column;
      align-items: center;
      
      .el-button {
        width: 200px;
      }
    }
  }
}
</style>
