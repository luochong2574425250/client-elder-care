<template>
  <div class="navigation-test">
    <h1>系统导航测试</h1>
    
    <div class="role-section">
      <h2>角色设置</h2>
      <el-button @click="setAdmin">设置为管理员</el-button>
      <el-button @click="setCaregiver">设置为护工</el-button>
      <el-button @click="setSupervisor">设置为护理主管</el-button>
      <el-button @click="logout" type="danger">退出登录</el-button>
      <p>当前角色: {{ currentRole }}</p>
      <p>用户信息: {{ JSON.stringify(userInfo) }}</p>
    </div>
    
    <div class="navigation-section">
      <h2>页面导航</h2>
      <div class="nav-grid">
        <el-card class="nav-card" @click="navigateTo('/dashboard')">
          <h3>主仪表盘</h3>
          <p>/dashboard</p>
        </el-card>
        
        <el-card class="nav-card" @click="navigateTo('/dashboard/elderly/manage')">
          <h3>老人管理</h3>
          <p>/dashboard/elderly/manage</p>
        </el-card>
        
        <el-card class="nav-card" @click="navigateTo('/dashboard/elderly/profile/1')">
          <h3>老人档案(ID:1)</h3>
          <p>/dashboard/elderly/profile/1</p>
        </el-card>
        
        <el-card class="nav-card" @click="navigateTo('/dashboard/admin/data-analysis')">
          <h3>数据分析中心</h3>
          <p>/dashboard/admin/data-analysis</p>
        </el-card>

        <el-card class="nav-card" @click="navigateTo('/dashboard/supervisor')">
          <h3>护理主管工作台</h3>
          <p>/dashboard/supervisor</p>
        </el-card>
        
        <el-card class="nav-card" @click="navigateTo('/dashboard/healthRecord')">
          <h3>健康记录</h3>
          <p>/dashboard/healthRecord</p>
        </el-card>
        
        <el-card class="nav-card" @click="navigateTo('/dashboard/dietRecord')">
          <h3>饮食记录</h3>
          <p>/dashboard/dietRecord</p>
        </el-card>
      </div>
    </div>
    
    <div class="store-section">
      <h2>Store状态</h2>
      <pre>{{ JSON.stringify(store.state, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'

const router = useRouter()
const store = useStore()

const currentRole = ref(localStorage.getItem('userRole') || '未设置')
const userInfo = computed(() => store.state.userInfo)

const setAdmin = () => {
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
  
  currentRole.value = 'admin'
  ElMessage.success('已设置为管理员')
}

const setCaregiver = () => {
  localStorage.setItem('token', 'caregiver-token-123')
  localStorage.setItem('userRole', 'caregiver')
  localStorage.setItem('userId', '2')
  
  // 更新store
  store.dispatch('loginSuccess', {
    id: '2',
    token: 'caregiver-token-123',
    role: 'caregiver',
    realName: '护工',
    username: 'caregiver'
  })
  
  currentRole.value = 'caregiver'
  ElMessage.success('已设置为护工')
}

const setSupervisor = () => {
  localStorage.setItem('token', 'supervisor-token-123')
  localStorage.setItem('userRole', 'care_supervisor')
  localStorage.setItem('userId', '3')

  // 更新store
  store.dispatch('loginSuccess', {
    id: '3',
    token: 'supervisor-token-123',
    role: 'care_supervisor',
    realName: '护理主管',
    username: 'supervisor'
  })

  currentRole.value = 'care_supervisor'
  ElMessage.success('已设置为护理主管')
}

const logout = () => {
  // 清除所有登录信息
  localStorage.removeItem('token')
  localStorage.removeItem('userRole')
  localStorage.removeItem('userId')

  // 清除store状态
  store.dispatch('logout')

  currentRole.value = '未登录'
  ElMessage.success('已退出登录')

  // 重定向到登录页
  router.push('/login')
}

const navigateTo = (path) => {
  router.push(path)
}
</script>

<style lang="scss" scoped>
.navigation-test {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  
  .role-section {
    margin-bottom: 32px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;
    
    h2 {
      margin-bottom: 16px;
      color: #303133;
    }
    
    .el-button {
      margin-right: 12px;
    }
    
    p {
      margin: 8px 0;
      color: #606266;
    }
  }
  
  .navigation-section {
    margin-bottom: 32px;
    
    h2 {
      margin-bottom: 16px;
      color: #303133;
    }
    
    .nav-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
      
      .nav-card {
        cursor: pointer;
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        h3 {
          margin: 0 0 8px 0;
          color: #303133;
          font-size: 16px;
        }
        
        p {
          margin: 0;
          color: #909399;
          font-size: 12px;
          font-family: monospace;
        }
      }
    }
  }
  
  .store-section {
    h2 {
      margin-bottom: 16px;
      color: #303133;
    }
    
    pre {
      background: #f5f7fa;
      padding: 16px;
      border-radius: 8px;
      font-size: 12px;
      overflow-x: auto;
    }
  }
}
</style>
