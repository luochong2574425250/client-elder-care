<template>
  <div class="care-templates-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Collection /></el-icon>
            护理方案模板
          </h2>
          <p class="page-description">管理标准化护理方案模板，提高护理方案制定效率</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="showCreateTemplate" :icon="icons.Plus">
            新建模板
          </el-button>
        </div>
      </div>
    </div>

    <!-- 模板分类 -->
    <div class="template-categories">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="category-card daily-care">
            <div class="category-header">
              <div class="category-icon">
                <el-icon><Sunny /></el-icon>
              </div>
              <div class="category-info">
                <h4>日常护理</h4>
                <span>基础生活照料模板</span>
              </div>
              <div class="category-count">
                <el-tag type="success">{{ templateStats.dailyCare }}个</el-tag>
              </div>
            </div>
            <div class="category-desc">
              包含洗漱、用餐、如厕、休息等日常生活护理标准流程
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="category-card medical-care">
            <div class="category-header">
              <div class="category-icon">
                <el-icon><FirstAidKit /></el-icon>
              </div>
              <div class="category-info">
                <h4>医疗护理</h4>
                <span>专业医疗护理模板</span>
              </div>
              <div class="category-count">
                <el-tag type="warning">{{ templateStats.medicalCare }}个</el-tag>
              </div>
            </div>
            <div class="category-desc">
              包含用药管理、体征监测、伤口护理等医疗护理标准流程
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="category-card rehabilitation">
            <div class="category-header">
              <div class="category-icon">
                <el-icon><Trophy /></el-icon>
              </div>
              <div class="category-info">
                <h4>康复训练</h4>
                <span>康复护理模板</span>
              </div>
              <div class="category-count">
                <el-tag type="info">{{ templateStats.rehabilitation }}个</el-tag>
              </div>
            </div>
            <div class="category-desc">
              包含物理治疗、功能训练、认知训练等康复护理标准流程
            </div>
          </div>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <div class="category-card emergency">
            <div class="category-header">
              <div class="category-icon">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="category-info">
                <h4>应急处理</h4>
                <span>紧急情况处理模板</span>
              </div>
              <div class="category-count">
                <el-tag type="danger">{{ templateStats.emergency }}个</el-tag>
              </div>
            </div>
            <div class="category-desc">
              包含跌倒处理、急救措施、紧急联系等应急护理标准流程
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 模板列表 -->
    <el-card class="templates-list-card" shadow="never">
      <template #header>
        <div class="list-header">
          <div class="header-left">
            <el-icon class="list-icon"><List /></el-icon>
            <span class="list-title">护理模板列表</span>
            <el-tag class="total-tag" type="info">共 {{ total }} 个模板</el-tag>
          </div>
          <div class="header-right">
            <el-select 
              v-model="selectedCategory" 
              placeholder="选择分类" 
              @change="handleCategoryChange"
              style="width: 150px; margin-right: 12px;"
            >
              <el-option label="全部分类" value="" />
              <el-option label="日常护理" value="daily" />
              <el-option label="医疗护理" value="medical" />
              <el-option label="康复训练" value="rehabilitation" />
              <el-option label="应急处理" value="emergency" />
            </el-select>
            <el-button type="success" @click="exportTemplates" :icon="icons.Download">
              导出模板
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="templatesList"
        class="templates-table"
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
        
        <el-table-column label="模板名称" min-width="200">
          <template #default="scope">
            <div class="template-name">
              <div class="name-text">{{ scope.row.templateName }}</div>
              <div class="name-desc">{{ scope.row.description }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="分类" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getCategoryTag(scope.row.category)">
              {{ getCategoryText(scope.row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="护理步骤" width="100" align="center">
          <template #default="scope">
            <div class="steps-count">
              <el-icon class="steps-icon"><List /></el-icon>
              <span>{{ scope.row.stepsCount }}步</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="使用次数" width="100" align="center">
          <template #default="scope">
            <div class="usage-count">
              <span class="count-number">{{ scope.row.usageCount }}</span>
              <span class="count-unit">次</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              @change="toggleTemplateStatus(scope.row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="创建时间" width="160" align="center">
          <template #default="scope">
            <div class="create-time">
              <el-icon class="time-icon"><Clock /></el-icon>
              <span>{{ formatDateTime(scope.row.createTime) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="250" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewTemplate(scope.row)"
                :icon="icons.View"
              >
                查看
              </el-button>
              <el-button 
                type="warning" 
                size="small" 
                @click="editTemplate(scope.row)"
                :icon="icons.EditPen"
              >
                编辑
              </el-button>
              <el-button 
                type="success" 
                size="small" 
                @click="copyTemplate(scope.row)"
                :icon="icons.CopyDocument"
              >
                复制
              </el-button>
              <el-button 
                type="info" 
                size="small" 
                @click="useTemplate(scope.row)"
                :icon="icons.Magic"
              >
                使用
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
import { ElMessage } from 'element-plus'
import { 
  Collection,
  Plus,
  Sunny,
  FirstAidKit,
  Trophy,
  Warning,
  List,
  Download,
  Clock,
  View,
  EditPen,
  CopyDocument,
  Magic
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  Collection: markRaw(Collection),
  Plus: markRaw(Plus),
  Sunny: markRaw(Sunny),
  FirstAidKit: markRaw(FirstAidKit),
  Trophy: markRaw(Trophy),
  Warning: markRaw(Warning),
  List: markRaw(List),
  Download: markRaw(Download),
  Clock: markRaw(Clock),
  View: markRaw(View),
  EditPen: markRaw(EditPen),
  CopyDocument: markRaw(CopyDocument),
  Magic: markRaw(Magic)
}

// 页面状态
const loading = ref(false)
const selectedCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 模板统计数据
const templateStats = ref({
  dailyCare: 8,
  medicalCare: 6,
  rehabilitation: 4,
  emergency: 3
})

// 模拟模板数据
const mockTemplatesData = [
  {
    id: 1,
    templateName: '晨间护理标准流程',
    description: '老人晨间起床、洗漱、穿衣等日常护理标准化流程',
    category: 'daily',
    stepsCount: 8,
    usageCount: 156,
    status: 1,
    createTime: '2024-01-05 09:00:00',
    steps: [
      { order: 1, name: '问候老人，询问睡眠情况', duration: 2 },
      { order: 2, name: '协助老人起床', duration: 5 },
      { order: 3, name: '测量体温、血压', duration: 10 },
      { order: 4, name: '协助洗漱', duration: 15 },
      { order: 5, name: '协助穿衣', duration: 10 },
      { order: 6, name: '整理床铺', duration: 5 },
      { order: 7, name: '准备早餐', duration: 8 },
      { order: 8, name: '记录护理情况', duration: 3 }
    ]
  },
  {
    id: 2,
    templateName: '用药管理流程',
    description: '老人日常用药的标准化管理和监督流程',
    category: 'medical',
    stepsCount: 6,
    usageCount: 89,
    status: 1,
    createTime: '2024-01-06 14:30:00',
    steps: [
      { order: 1, name: '核对医嘱和用药清单', duration: 5 },
      { order: 2, name: '准备药物，检查有效期', duration: 8 },
      { order: 3, name: '向老人说明药物作用', duration: 3 },
      { order: 4, name: '监督老人服药', duration: 5 },
      { order: 5, name: '观察用药后反应', duration: 15 },
      { order: 6, name: '记录用药情况', duration: 3 }
    ]
  },
  {
    id: 3,
    templateName: '跌倒应急处理',
    description: '老人发生跌倒时的紧急处理标准化流程',
    category: 'emergency',
    stepsCount: 10,
    usageCount: 23,
    status: 1,
    createTime: '2024-01-08 10:15:00',
    steps: [
      { order: 1, name: '立即赶到现场', duration: 1 },
      { order: 2, name: '评估老人意识状态', duration: 2 },
      { order: 3, name: '检查是否有外伤', duration: 3 },
      { order: 4, name: '测量生命体征', duration: 5 },
      { order: 5, name: '判断是否需要急救', duration: 2 },
      { order: 6, name: '联系医生或急救', duration: 3 },
      { order: 7, name: '安抚老人情绪', duration: 5 },
      { order: 8, name: '协助老人到安全位置', duration: 8 },
      { order: 9, name: '通知家属', duration: 5 },
      { order: 10, name: '详细记录事件经过', duration: 10 }
    ]
  }
]

const templatesList = ref([])

// 获取模板列表
const getTemplatesList = async () => {
  loading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 500))
  
  try {
    let filteredData = [...mockTemplatesData]
    
    // 按分类筛选
    if (selectedCategory.value) {
      filteredData = filteredData.filter(item => item.category === selectedCategory.value)
    }
    
    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value
    
    templatesList.value = filteredData.slice(startIndex, endIndex)
    total.value = filteredData.length
    
  } catch (error) {
    console.error('获取模板列表失败:', error)
    templatesList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取分类标签类型
const getCategoryTag = (category) => {
  const tagMap = {
    'daily': 'success',
    'medical': 'warning',
    'rehabilitation': 'info',
    'emergency': 'danger'
  }
  return tagMap[category] || 'primary'
}

// 获取分类文本
const getCategoryText = (category) => {
  const textMap = {
    'daily': '日常护理',
    'medical': '医疗护理',
    'rehabilitation': '康复训练',
    'emergency': '应急处理'
  }
  return textMap[category] || '未知'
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

// 显示创建模板对话框
const showCreateTemplate = () => {
  ElMessage.info('新建护理模板功能演示')
}

// 处理分类变化
const handleCategoryChange = () => {
  currentPage.value = 1
  getTemplatesList()
}

// 导出模板
const exportTemplates = () => {
  ElMessage.success('护理模板导出功能演示：已生成Excel文件')
}

// 切换模板状态
const toggleTemplateStatus = (template) => {
  ElMessage.success(`${template.templateName} 状态已${template.status ? '启用' : '禁用'}`)
}

// 查看模板
const viewTemplate = (template) => {
  ElMessage.info(`查看 ${template.templateName} 详情功能演示`)
}

// 编辑模板
const editTemplate = (template) => {
  ElMessage.info(`编辑 ${template.templateName} 功能演示`)
}

// 复制模板
const copyTemplate = (template) => {
  ElMessage.success(`${template.templateName} 已复制，可以基于此模板创建新模板`)
}

// 使用模板
const useTemplate = (template) => {
  ElMessage.success(`已选择 ${template.templateName} 模板，可以基于此模板创建护理方案`)
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getTemplatesList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getTemplatesList()
}

onMounted(() => {
  getTemplatesList()
})
</script>
