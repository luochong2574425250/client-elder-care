<template>
  <div class="fee-standards-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><PriceTag /></el-icon>
            费用标准设置
          </h2>
          <p class="page-description">设置住宿费、护理费、餐饮费等各项收费标准</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showAddDialog" :icon="icons.Plus">
            新增费用标准
          </el-button>
        </div>
      </div>
    </div>

    <!-- 费用类别卡片 -->
    <div class="fee-categories">
      <el-row :gutter="20">
        <!-- 住宿费标准 -->
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <div class="category-card accommodation">
            <div class="card-header">
              <div class="card-icon">
                <el-icon><House /></el-icon>
              </div>
              <div class="card-title">
                <h4>住宿费标准</h4>
                <span>按房间类型和护理等级</span>
              </div>
            </div>
            <div class="card-content">
              <div class="fee-item">
                <span class="fee-label">单人间(轻度)</span>
                <span class="fee-value">¥3,000/月</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">双人间(中度)</span>
                <span class="fee-value">¥2,500/月</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">多人间(重度)</span>
                <span class="fee-value">¥2,500/月</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="primary" size="small" @click="editCategory('accommodation')">
                编辑标准
              </el-button>
            </div>
          </div>
        </el-col>

        <!-- 餐饮费标准 -->
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <div class="category-card dining">
            <div class="card-header">
              <div class="card-icon">
                <el-icon><Food /></el-icon>
              </div>
              <div class="card-title">
                <h4>餐饮费标准</h4>
                <span>按套餐类型收费</span>
              </div>
            </div>
            <div class="card-content">
              <div class="fee-item">
                <span class="fee-label">基础营养餐</span>
                <span class="fee-value">¥600/月</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">均衡营养餐</span>
                <span class="fee-value">¥800/月</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">精品营养餐</span>
                <span class="fee-value">¥1,200/月</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="success" size="small" @click="editCategory('dining')">
                编辑标准
              </el-button>
            </div>
          </div>
        </el-col>

        <!-- 医疗费标准 -->
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <div class="category-card medical">
            <div class="card-header">
              <div class="card-icon">
                <el-icon><FirstAidKit /></el-icon>
              </div>
              <div class="card-title">
                <h4>医疗费标准</h4>
                <span>按服务项目收费</span>
              </div>
            </div>
            <div class="card-content">
              <div class="fee-item">
                <span class="fee-label">常规体检</span>
                <span class="fee-value">¥200/次</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">专项检查</span>
                <span class="fee-value">¥300-500/次</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">药品费用</span>
                <span class="fee-value">按实际成本</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="warning" size="small" @click="editCategory('medical')">
                编辑标准
              </el-button>
            </div>
          </div>
        </el-col>

        <!-- 增值服务费标准 -->
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <div class="category-card service">
            <div class="card-header">
              <div class="card-icon">
                <el-icon><Service /></el-icon>
              </div>
              <div class="card-title">
                <h4>增值服务费</h4>
                <span>可选服务项目</span>
              </div>
            </div>
            <div class="card-content">
              <div class="fee-item">
                <span class="fee-label">洗衣服务</span>
                <span class="fee-value">¥5/件</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">理发服务</span>
                <span class="fee-value">¥30/次</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">娱乐活动</span>
                <span class="fee-value">¥20-50/次</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button type="info" size="small" @click="editCategory('service')">
                编辑标准
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 费用标准列表 -->
    <el-card class="standards-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><Document /></el-icon>
            <span class="table-title">详细费用标准</span>
          </div>
          <div class="header-right">
            <el-button type="primary" @click="batchEdit" :icon="icons.EditPen">
              批量编辑
            </el-button>
            <el-button type="success" @click="exportStandards" :icon="icons.Download">
              导出标准
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="standardsList"
        class="standards-table"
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
        
        <el-table-column label="费用类别" width="120">
          <template #default="scope">
            <el-tag :type="getCategoryType(scope.row.category)" effect="dark">
              {{ getCategoryName(scope.row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="费用项目" min-width="200">
          <template #default="scope">
            <div class="fee-project">
              <div class="project-name">{{ scope.row.name }}</div>
              <div class="project-desc">{{ scope.row.description }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="收费标准" width="150" align="center">
          <template #default="scope">
            <div class="fee-amount">
              <span class="amount">¥{{ scope.row.amount }}</span>
              <span class="unit">/{{ scope.row.unit }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              @change="toggleStatus(scope.row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="更新时间" width="160" align="center">
          <template #default="scope">
            <div class="update-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.updateTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="editStandard(scope.row)"
                :icon="icons.EditPen"
              >
                编辑
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                @click="deleteStandard(scope.row)"
                :icon="icons.Delete"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  PriceTag, 
  House, 
  Food, 
  FirstAidKit, 
  Service, 
  Document, 
  Plus,
  EditPen,
  Download,
  Clock,
  Delete
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  PriceTag: markRaw(PriceTag),
  House: markRaw(House),
  Food: markRaw(Food),
  FirstAidKit: markRaw(FirstAidKit),
  Service: markRaw(Service),
  Document: markRaw(Document),
  Plus: markRaw(Plus),
  EditPen: markRaw(EditPen),
  Download: markRaw(Download),
  Clock: markRaw(Clock),
  Delete: markRaw(Delete)
}

// 页面状态
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 模拟费用标准数据
const mockStandardsData = [
  {
    id: 1,
    category: 'accommodation',
    name: '单人间住宿费(轻度护理)',
    description: '独立卫生间，24小时护理服务',
    amount: 3000,
    unit: '月',
    status: 1,
    updateTime: '2024-01-15 10:30:00'
  },
  {
    id: 2,
    category: 'accommodation',
    name: '双人间住宿费(中度护理)',
    description: '共享卫生间，专业护理服务',
    amount: 2500,
    unit: '月',
    status: 1,
    updateTime: '2024-01-15 10:30:00'
  },
  {
    id: 3,
    category: 'dining',
    name: '基础营养餐',
    description: '三餐营养搭配，经济实惠',
    amount: 600,
    unit: '月',
    status: 1,
    updateTime: '2024-01-15 10:30:00'
  },
  {
    id: 4,
    category: 'dining',
    name: '均衡营养餐',
    description: '营养师配餐，营养均衡',
    amount: 800,
    unit: '月',
    status: 1,
    updateTime: '2024-01-15 10:30:00'
  },
  {
    id: 5,
    category: 'medical',
    name: '常规体检',
    description: '基础健康检查项目',
    amount: 200,
    unit: '次',
    status: 1,
    updateTime: '2024-01-15 10:30:00'
  },
  {
    id: 6,
    category: 'service',
    name: '洗衣服务',
    description: '专业洗衣，按件收费',
    amount: 5,
    unit: '件',
    status: 1,
    updateTime: '2024-01-15 10:30:00'
  }
]

const standardsList = ref([])

// 获取费用标准列表
const getStandardsList = async () => {
  loading.value = true
  
  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 500))
  
  try {
    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value
    
    standardsList.value = mockStandardsData.slice(startIndex, endIndex)
    total.value = mockStandardsData.length
    
  } catch (error) {
    console.error('获取费用标准失败:', error)
    standardsList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取类别名称
const getCategoryName = (category) => {
  const categoryMap = {
    'accommodation': '住宿费',
    'dining': '餐饮费',
    'medical': '医疗费',
    'service': '增值服务'
  }
  return categoryMap[category] || '其他'
}

// 获取类别标签类型
const getCategoryType = (category) => {
  const typeMap = {
    'accommodation': 'primary',
    'dining': 'success',
    'medical': 'warning',
    'service': 'info'
  }
  return typeMap[category] || ''
}

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 显示添加对话框
const showAddDialog = () => {
  ElMessage.info('添加费用标准功能演示')
}

// 编辑类别
const editCategory = (category) => {
  ElMessage.info(`编辑${getCategoryName(category)}标准功能演示`)
}

// 批量编辑
const batchEdit = () => {
  ElMessage.info('批量编辑功能演示')
}

// 导出标准
const exportStandards = () => {
  ElMessage.success('费用标准导出功能演示：已生成Excel文件')
}

// 切换状态
const toggleStatus = (row) => {
  ElMessage.success(`${row.name} 状态已${row.status ? '启用' : '禁用'}`)
}

// 编辑标准
const editStandard = (row) => {
  ElMessage.info(`编辑 ${row.name} 功能演示`)
}

// 删除标准
const deleteStandard = (row) => {
  ElMessageBox.confirm(
    `确定要删除费用标准"${row.name}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    ElMessage.success('删除成功（演示模式）')
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getStandardsList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getStandardsList()
}

onMounted(() => {
  getStandardsList()
})
</script>

<style lang="scss" scoped>
.fee-standards-container {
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
          color: #409eff;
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

// 费用类别卡片样式
.fee-categories {
  margin-bottom: 24px;

  .category-card {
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
      margin-bottom: 16px;

      .card-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 12px;
        font-size: 20px;
      }

      .card-title {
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
    }

    .card-content {
      margin-bottom: 16px;

      .fee-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .fee-label {
          font-size: 13px;
          color: #606266;
        }

        .fee-value {
          font-size: 14px;
          font-weight: 600;
          color: #303133;
        }
      }
    }

    .card-actions {
      text-align: center;
    }

    // 不同类别的主题色
    &.accommodation {
      .card-icon {
        background: linear-gradient(135deg, #409eff 0%, #66b3ff 100%);
        color: white;
      }
    }

    &.dining {
      .card-icon {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
        color: white;
      }
    }

    &.medical {
      .card-icon {
        background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
        color: white;
      }
    }

    &.service {
      .card-icon {
        background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
        color: white;
      }
    }
  }
}

// 表格卡片样式
.standards-table-card {
  border: none;

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;

      .table-icon {
        margin-right: 8px;
        color: #409eff;
        font-size: 18px;
      }

      .table-title {
        font-weight: 600;
        color: #303133;
      }
    }

    .header-right {
      display: flex;
      gap: 12px;
    }
  }
}

// 表格样式
.standards-table {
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

  .fee-project {
    .project-name {
      font-weight: 600;
      color: #303133;
      margin-bottom: 4px;
    }

    .project-desc {
      font-size: 12px;
      color: #909399;
    }
  }

  .fee-amount {
    text-align: center;

    .amount {
      font-size: 16px;
      font-weight: 600;
      color: #f56c6c;
    }

    .unit {
      font-size: 12px;
      color: #909399;
      margin-left: 2px;
    }
  }

  .update-time {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 12px;
    color: #606266;

    .time-icon {
      color: #909399;
      font-size: 12px;
    }
  }

  .action-buttons {
    display: flex;
    gap: 8px;
    justify-content: center;
  }
}

// 分页样式
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding: 20px 0;
}

// 响应式设计
@media (max-width: 768px) {
  .fee-standards-container {
    padding: 12px;
  }

  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;

      .header-right {
        width: 100%;

        .el-button {
          width: 100%;
        }
      }
    }
  }

  .category-card {
    margin-bottom: 16px;
  }

  .table-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;

    .header-right {
      justify-content: center;
    }
  }
}
</style>
