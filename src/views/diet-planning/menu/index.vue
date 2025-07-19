<template>
  <div class="diet-planning-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Food /></el-icon>
            膳食管理
          </h2>
          <p class="page-description">制定营养均衡的菜单，为老人提供健康美味的饮食</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showCreateMenu" :icon="icons.Plus">
            新建菜单
          </el-button>
        </div>
      </div>
    </div>

    <!-- 膳食类型概览 -->
    <div class="diet-types-overview">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="diet-card basic">
            <div class="card-header">
              <div class="diet-icon">
                <el-icon><Food /></el-icon>
              </div>
              <div class="diet-info">
                <h4>基础营养餐</h4>
                <span>经济实惠，营养均衡</span>
              </div>
              <div class="diet-price">
                <span class="price">¥600</span>
                <span class="unit">/月</span>
              </div>
            </div>
            <div class="card-content">
              <div class="diet-feature">
                <span class="feature-label">适用人群:</span>
                <span class="feature-value">一般老人</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">热量标准:</span>
                <span class="feature-value">1800-2000卡</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">用餐人数:</span>
                <span class="feature-value">{{ dietStats.basic }}人</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="success" size="small" @click="editDietType('basic')">
                编辑菜单
              </el-button>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="diet-card balanced">
            <div class="card-header">
              <div class="diet-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="diet-info">
                <h4>均衡营养餐</h4>
                <span>营养师配餐</span>
              </div>
              <div class="diet-price">
                <span class="price">¥800</span>
                <span class="unit">/月</span>
              </div>
            </div>
            <div class="card-content">
              <div class="diet-feature">
                <span class="feature-label">适用人群:</span>
                <span class="feature-value">注重营养</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">热量标准:</span>
                <span class="feature-value">2000-2200卡</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">用餐人数:</span>
                <span class="feature-value">{{ dietStats.balanced }}人</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="warning" size="small" @click="editDietType('balanced')">
                编辑菜单
              </el-button>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="diet-card premium">
            <div class="card-header">
              <div class="diet-icon">
                <el-icon><Star /></el-icon>
              </div>
              <div class="diet-info">
                <h4>精品营养餐</h4>
                <span>高端定制</span>
              </div>
              <div class="diet-price">
                <span class="price">¥1200</span>
                <span class="unit">/月</span>
              </div>
            </div>
            <div class="card-content">
              <div class="diet-feature">
                <span class="feature-label">适用人群:</span>
                <span class="feature-value">高端需求</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">热量标准:</span>
                <span class="feature-value">2200-2400卡</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">用餐人数:</span>
                <span class="feature-value">{{ dietStats.premium }}人</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="danger" size="small" @click="editDietType('premium')">
                编辑菜单
              </el-button>
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="diet-card special">
            <div class="card-header">
              <div class="diet-icon">
                <el-icon><FirstAidKit /></el-icon>
              </div>
              <div class="diet-info">
                <h4>特殊饮食</h4>
                <span>疾病专用</span>
              </div>
              <div class="diet-price">
                <span class="price">定制</span>
                <span class="unit">价格</span>
              </div>
            </div>
            <div class="card-content">
              <div class="diet-feature">
                <span class="feature-label">适用人群:</span>
                <span class="feature-value">特殊疾病</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">类型:</span>
                <span class="feature-value">糖尿病、高血压等</span>
              </div>
              <div class="diet-feature">
                <span class="feature-label">用餐人数:</span>
                <span class="feature-value">{{ dietStats.special }}人</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="info" size="small" @click="editDietType('special')">
                编辑菜单
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 本周菜单预览 -->
    <el-card class="weekly-menu-card" shadow="never">
      <template #header>
        <div class="menu-header">
          <div class="header-left">
            <el-icon class="menu-icon"><Calendar /></el-icon>
            <span class="menu-title">本周菜单预览</span>
            <el-tag class="week-tag" type="primary">{{ currentWeek }}</el-tag>
          </div>
          <div class="header-right">
            <el-button-group>
              <el-button @click="previousWeek" :icon="icons.ArrowLeft">上周</el-button>
              <el-button @click="nextWeek" :icon="icons.ArrowRight">下周</el-button>
            </el-button-group>
          </div>
        </div>
      </template>

      <div class="weekly-menu-content">
        <el-row :gutter="16">
          <el-col 
            v-for="(day, index) in weeklyMenu" 
            :key="index"
            :xs="24" 
            :sm="12" 
            :md="8" 
            :lg="3.4"
            class="day-menu-col"
          >
            <div class="day-menu-card">
              <div class="day-header">
                <h4 class="day-name">{{ day.dayName }}</h4>
                <span class="day-date">{{ day.date }}</span>
              </div>
              
              <div class="meals-content">
                <div class="meal-section">
                  <div class="meal-title">
                    <el-icon class="meal-icon"><Sunrise /></el-icon>
                    <span>早餐</span>
                  </div>
                  <div class="meal-items">
                    <div v-for="item in day.breakfast" :key="item" class="meal-item">
                      {{ item }}
                    </div>
                  </div>
                </div>
                
                <div class="meal-section">
                  <div class="meal-title">
                    <el-icon class="meal-icon"><Sunny /></el-icon>
                    <span>午餐</span>
                  </div>
                  <div class="meal-items">
                    <div v-for="item in day.lunch" :key="item" class="meal-item">
                      {{ item }}
                    </div>
                  </div>
                </div>
                
                <div class="meal-section">
                  <div class="meal-title">
                    <el-icon class="meal-icon"><Moon /></el-icon>
                    <span>晚餐</span>
                  </div>
                  <div class="meal-items">
                    <div v-for="item in day.dinner" :key="item" class="meal-item">
                      {{ item }}
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="day-actions">
                <el-button type="primary" size="small" @click="editDayMenu(day)">
                  编辑
                </el-button>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 特殊饮食管理 -->
    <el-card class="special-diet-card" shadow="never">
      <template #header>
        <div class="special-header">
          <div class="header-left">
            <el-icon class="special-icon"><FirstAidKit /></el-icon>
            <span class="special-title">特殊饮食管理</span>
          </div>
          <div class="header-right">
            <el-button type="warning" @click="showSpecialDietDialog" :icon="icons.Plus">
              添加特殊饮食
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="specialDietList"
        class="special-diet-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="序号" width="70" align="center">
          <template #default="scope">
            <div class="index-cell">
              {{ scope.$index + 1 }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="老人姓名" width="120">
          <template #default="scope">
            <div class="elderly-name">{{ scope.row.elderlyName }}</div>
          </template>
        </el-table-column>
        
        <el-table-column label="疾病类型" width="120">
          <template #default="scope">
            <el-tag :type="getDiseaseTypeTag(scope.row.diseaseType)">
              {{ scope.row.diseaseType }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="饮食要求" min-width="200">
          <template #default="scope">
            <div class="diet-requirements">
              <div v-for="req in scope.row.requirements" :key="req" class="requirement-item">
                • {{ req }}
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="制定时间" width="160" align="center">
          <template #default="scope">
            <div class="create-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.createTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="150" align="center">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="editSpecialDiet(scope.row)"
                :icon="icons.EditPen"
              >
                编辑
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                @click="deleteSpecialDiet(scope.row)"
                :icon="icons.Delete"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Food,
  Plus,
  TrendCharts,
  Star,
  FirstAidKit,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Sunrise,
  Sunny,
  Moon,
  Clock,
  EditPen,
  Delete
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Food: markRaw(Food),
  Plus: markRaw(Plus),
  TrendCharts: markRaw(TrendCharts),
  Star: markRaw(Star),
  FirstAidKit: markRaw(FirstAidKit),
  Calendar: markRaw(Calendar),
  ArrowLeft: markRaw(ArrowLeft),
  ArrowRight: markRaw(ArrowRight),
  Sunrise: markRaw(Sunrise),
  Sunny: markRaw(Sunny),
  Moon: markRaw(Moon),
  Clock: markRaw(Clock),
  EditPen: markRaw(EditPen),
  Delete: markRaw(Delete)
}

// 页面状态
const currentWeek = ref('2024年第3周 (1月15日 - 1月21日)')

// 膳食统计数据
const dietStats = ref({
  basic: 15,
  balanced: 8,
  premium: 3,
  special: 6
})

// 本周菜单数据
const weeklyMenu = ref([
  {
    dayName: '周一',
    date: '01/15',
    breakfast: ['小米粥', '煮鸡蛋', '咸菜'],
    lunch: ['米饭', '红烧肉', '青菜', '汤'],
    dinner: ['面条', '西红柿鸡蛋', '凉菜']
  },
  {
    dayName: '周二',
    date: '01/16',
    breakfast: ['豆浆', '包子', '咸菜'],
    lunch: ['米饭', '糖醋里脊', '豆腐', '汤'],
    dinner: ['粥', '炒菜', '小菜']
  },
  {
    dayName: '周三',
    date: '01/17',
    breakfast: ['牛奶', '面包', '水果'],
    lunch: ['米饭', '清蒸鱼', '蔬菜', '汤'],
    dinner: ['饺子', '凉菜', '汤']
  },
  {
    dayName: '周四',
    date: '01/18',
    breakfast: ['八宝粥', '花卷', '咸菜'],
    lunch: ['米饭', '宫保鸡丁', '青菜', '汤'],
    dinner: ['面条', '卤蛋', '小菜']
  },
  {
    dayName: '周五',
    date: '01/19',
    breakfast: ['豆浆', '油条', '咸菜'],
    lunch: ['米饭', '红烧鱼', '豆角', '汤'],
    dinner: ['粥', '炒菜', '凉菜']
  },
  {
    dayName: '周六',
    date: '01/20',
    breakfast: ['牛奶', '蛋糕', '水果'],
    lunch: ['米饭', '糖醋排骨', '菠菜', '汤'],
    dinner: ['包子', '小菜', '汤']
  },
  {
    dayName: '周日',
    date: '01/21',
    breakfast: ['小米粥', '煎蛋', '咸菜'],
    lunch: ['米饭', '白切鸡', '蔬菜', '汤'],
    dinner: ['面条', '炒蛋', '凉菜']
  }
])

// 特殊饮食数据
const specialDietList = ref([
  {
    id: 1,
    elderlyName: '张奶奶',
    diseaseType: '糖尿病',
    requirements: ['低糖饮食', '控制碳水化合物', '增加膳食纤维'],
    createTime: '2024-01-10 10:00:00'
  },
  {
    id: 2,
    elderlyName: '王爷爷',
    diseaseType: '高血压',
    requirements: ['低盐饮食', '少油腻', '多蔬菜水果'],
    createTime: '2024-01-12 14:30:00'
  },
  {
    id: 3,
    elderlyName: '刘奶奶',
    diseaseType: '肾病',
    requirements: ['低蛋白饮食', '限制磷钾摄入', '控制水分'],
    createTime: '2024-01-14 09:15:00'
  }
])

// 获取疾病类型标签
const getDiseaseTypeTag = (type) => {
  const tagMap = {
    '糖尿病': 'warning',
    '高血压': 'danger',
    '肾病': 'info',
    '心脏病': 'danger'
  }
  return tagMap[type] || 'primary'
}

// 格式化日期时间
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

// 显示创建菜单对话框
const showCreateMenu = () => {
  ElMessage.info('新建菜单功能演示')
}

// 编辑膳食类型
const editDietType = (type) => {
  const typeMap = {
    'basic': '基础营养餐',
    'balanced': '均衡营养餐',
    'premium': '精品营养餐',
    'special': '特殊饮食'
  }
  ElMessage.info(`编辑${typeMap[type]}菜单功能演示`)
}

// 上一周
const previousWeek = () => {
  ElMessage.info('切换到上周菜单')
  currentWeek.value = '2024年第2周 (1月8日 - 1月14日)'
}

// 下一周
const nextWeek = () => {
  ElMessage.info('切换到下周菜单')
  currentWeek.value = '2024年第4周 (1月22日 - 1月28日)'
}

// 编辑每日菜单
const editDayMenu = (day) => {
  ElMessage.info(`编辑${day.dayName}菜单功能演示`)
}

// 显示特殊饮食对话框
const showSpecialDietDialog = () => {
  ElMessage.info('添加特殊饮食功能演示')
}

// 编辑特殊饮食
const editSpecialDiet = (row) => {
  ElMessage.info(`编辑 ${row.elderlyName} 的特殊饮食要求功能演示`)
}

// 删除特殊饮食
const deleteSpecialDiet = (row) => {
  ElMessage.warning(`删除 ${row.elderlyName} 的特殊饮食要求功能演示`)
}

onMounted(() => {
  // 初始化数据
})
</script>

<style lang="scss" scoped>
.diet-planning-container {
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

// 膳食类型概览样式
.diet-types-overview {
  margin-bottom: 24px;

  .diet-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    height: 100%;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;

      .diet-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        color: white;
        margin-right: 12px;
      }

      .diet-info {
        flex: 1;

        h4 {
          margin: 0 0 4px 0;
          font-size: 16px;
          font-weight: 600;
          color: #303133;
        }

        span {
          font-size: 12px;
          color: #909399;
        }
      }

      .diet-price {
        text-align: right;

        .price {
          font-size: 18px;
          font-weight: 600;
          color: #f56c6c;
        }

        .unit {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .card-content {
      margin-bottom: 16px;

      .diet-feature {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        font-size: 13px;

        .feature-label {
          color: #909399;
        }

        .feature-value {
          color: #303133;
          font-weight: 600;
        }
      }
    }

    .card-actions {
      text-align: center;
    }

    // 不同膳食类型的主题色
    &.basic {
      .diet-icon {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      }
    }

    &.balanced {
      .diet-icon {
        background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
      }
    }

    &.premium {
      .diet-icon {
        background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
      }
    }

    &.special {
      .diet-icon {
        background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
      }
    }
  }
}
</style>
