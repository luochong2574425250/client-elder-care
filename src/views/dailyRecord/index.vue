<template>
  <div class="daily-record-container">
    <!-- 左侧：日常记录列表 -->
    <div class="left-panel">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <span>日常记录列表</span>
            <el-button type="primary" @click="showCreateDialog">创建记录</el-button>
          </div>
        </template>

        <!-- 搜索区域 -->
        <div class="search-area">
          <el-form :inline="true" :model="searchForm" class="demo-form-inline">
            <el-form-item label="老人ID">
              <el-input v-model="searchForm.elderId" placeholder="请输入老人ID"></el-input>
            </el-form-item>
            <el-form-item label="日期">
              <el-date-picker
                v-model="searchForm.date"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 批量创建区域 -->
        <div class="batch-create-area">
          <el-form :inline="true" :model="batchForm" class="demo-form-inline">
            <el-form-item label="选择模板">
              <el-select v-model="batchForm.templateId" placeholder="请选择模板">
                <el-option
                  v-for="item in templates"
                  :key="item.id"
                  :label="item.templateName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="选择老人">
              <el-select
                v-model="batchForm.elderIds"
                multiple
                placeholder="请选择老人"
                style="width: 300px"
              >
                <el-option
                  v-for="item in elders"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleBatchCreate">批量创建</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 日常记录列表 -->
        <div class="daily-records-list">
          <el-table 
            :data="dailyRecords" 
            style="width: 100%" 
            @row-click="handleDailyRecordClick"
            highlight-current-row
          >
            <el-table-column prop="id" label="记录ID" width="100" />
            <el-table-column prop="elderId" label="老人ID" width="100" />
            <el-table-column prop="recordDate" label="记录日期" width="150" />
            <el-table-column prop="operatorName" label="操作人" width="120" />
            <el-table-column prop="createTime" label="创建时间" width="180" />
          </el-table>
        </div>
      </el-card>
    </div>

    <!-- 右侧：详细信息区域 -->
    <div class="right-panel">
      <!-- 当前记录信息 -->
      <el-card class="info-card" v-if="currentDailyRecordId">
        <template #header>
          <div class="card-header">
            <span>当前记录详情</span>
          </div>
        </template>
        <div class="record-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="记录ID">{{ currentDailyRecordId }}</el-descriptions-item>
            <el-descriptions-item label="老人ID">{{ searchForm.elderId }}</el-descriptions-item>
            <el-descriptions-item label="记录日期">{{ searchForm.date }}</el-descriptions-item>
            <el-descriptions-item label="操作人">{{ dailyRecords.find(r => r.id === currentDailyRecordId)?.operatorName }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </el-card>

      <!-- 饮食记录 -->
      <el-card class="diet-card">
        <template #header>
          <div class="card-header">
            <span>饮食记录</span>
            <el-button type="primary" size="small" @click="showCreateDialog">添加记录</el-button>
          </div>
        </template>
        <el-table :data="records" style="width: 100%" border>
          <el-table-column prop="elderId" label="老人ID" width="100" />
          <el-table-column prop="mealType" label="餐次" width="100">
            <template #default="scope">
              {{ getMealTypeText(scope.row.mealType) }}
            </template>
          </el-table-column>
          <el-table-column prop="foodItems" label="食物清单" min-width="300">
            <template #default="scope">
              <div class="food-items-container">
                <el-tag
                  v-for="(item, index) in formatFoodItems(scope.row.foodItems)"
                  :key="index"
                  class="food-tag"
                  :type="getFoodTagType(item)"
                  effect="light"
                  size="small"
                >
                  {{ item }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="appetite" label="食欲情况" width="100" />
          <el-table-column prop="notes" label="备注" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button size="small" type="primary" link @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" link @click="handleDelete(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 健康检测记录 -->
      <el-card class="health-card" v-if="healthCheckRecords.length > 0">
        <template #header>
          <div class="card-header">
            <span>健康检测记录</span>
          </div>
        </template>
        <el-table :data="healthCheckRecords" style="width: 100%" border>
          <el-table-column prop="checkTime" label="检测时间" width="180" />
          <el-table-column prop="bloodPressure" label="血压" width="120" />
          <el-table-column prop="heartRate" label="心率" width="100">
            <template #default="{ row }">
              {{ row.heartRate }} 次/分
            </template>
          </el-table-column>
          <el-table-column prop="temperature" label="体温" width="100">
            <template #default="{ row }">
              {{ row.temperature }} ℃
            </template>
          </el-table-column>
          <el-table-column prop="bloodSugar" label="血糖" width="100">
            <template #default="{ row }">
              {{ row.bloodSugar }} mmol/L
            </template>
          </el-table-column>
          <el-table-column prop="oxygenSaturation" label="血氧" width="100">
            <template #default="{ row }">
              {{ row.oxygenSaturation }}%
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 0 ? 'success' : 'danger'">
                {{ row.status === 0 ? '正常' : '异常' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" show-overflow-tooltip />
          <el-table-column prop="operatorName" label="操作人" width="120" />
        </el-table>
      </el-card>
    </div>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '创建记录' : '编辑记录'"
      width="50%"
    >
      <el-form :model="form" label-width="100px">
        <el-form-item label="老人ID">
          <el-input v-model="form.elderId" />
        </el-form-item>
        <el-form-item label="餐次">
          <el-select v-model="form.mealType">
            <el-option label="早餐" :value="1" />
            <el-option label="午餐" :value="2" />
            <el-option label="晚餐" :value="3" />
            <el-option label="加餐" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="食物清单">
          <el-select
            v-model="form.foodItems"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="请选择或输入食物"
          >
            <el-option
              v-for="item in foodOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="食欲情况">
          <el-select v-model="form.appetite">
            <el-option label="良好" value="良好" />
            <el-option label="一般" value="一般" />
            <el-option label="较差" value="较差" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.notes" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  createDietRecord, 
  getDietRecords, 
  updateDietRecord, 
  deleteDietRecord 
} from '@/api/dietRecord'
import { 
  getDietTemplates,
  getTemplatesByMealType
} from '@/api/dietTemplate'
import {
  getDailyRecords,
  getElders,
  getFoodOptions,
  getHealthCheckRecords
} from '@/api/dailyRecord'

// 当前选中的日常记录ID
const currentDailyRecordId = ref(null)

// 日常记录列表
const dailyRecords = ref([])

// 搜索表单
const searchForm = ref({
  elderId: '',
  date: ''
})

// 批量创建表单
const batchForm = ref({
  templateId: '',
  elderIds: []
})

// 模板列表
const templates = ref([])

// 老人列表
const elders = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' }
])

// 记录列表
const records = ref([])
const healthCheckRecords = ref([])

// 对话框控制
const dialogVisible = ref(false)
const dialogType = ref('create')

// 表单数据
const form = ref({
  elderId: '',
  mealType: 1,
  foodItems: [],
  appetite: '良好',
  notes: ''
})

// 食物选项
const foodOptions = ref([
  '米饭', '面条', '粥', '馒头', '包子',
  '鸡蛋', '牛奶', '豆浆', '面包', '水果',
  '青菜', '红烧肉', '鱼', '鸡肉', '牛肉'
])

// 获取餐次文本
const getMealTypeText = (type) => {
  const types = {
    1: '早餐',
    2: '午餐',
    3: '晚餐',
    4: '加餐'
  }
  return types[type] || '未知'
}

// 加载日常记录列表
const loadDailyRecords = async () => {
  try {
    const today = new Date().toISOString().split('T')[0] // 获取今天的日期
    console.log('请求日期:', today) // 添加日期日志
    
    const res = await getDailyRecords(today)
    console.log('日常记录响应:', res) // 添加响应日志
    
    // 直接使用返回的数组
    if (Array.isArray(res)) {
      dailyRecords.value = res
      console.log('设置后的日常记录:', dailyRecords.value) // 添加赋值日志
      
      // 如果有记录，自动选择第一条并触发搜索
      if (dailyRecords.value.length > 0) {
        const firstRecord = dailyRecords.value[0]
        console.log('第一条记录:', firstRecord) // 添加记录日志
        currentDailyRecordId.value = firstRecord.id
        console.log('设置当前记录ID:', currentDailyRecordId.value) // 添加ID日志
        
        // 设置搜索表单的默认值
        searchForm.value.elderId = firstRecord.elderlyId // 修改为 elderlyId
        searchForm.value.date = firstRecord.recordDate
        console.log('设置搜索表单:', searchForm.value) // 添加表单日志
        
        // 延迟执行搜索，确保数据已经设置完成
        setTimeout(async () => {
          console.log('开始执行搜索...') // 添加搜索日志
          await handleSearch()
        }, 100)
      } else {
        console.log('没有找到日常记录') // 添加空记录日志
      }
    } else {
      console.log('响应不是数组:', res) // 添加类型错误日志
      ElMessage.warning('加载日常记录失败')
    }
  } catch (error) {
    console.error('加载日常记录失败:', error)
    ElMessage.error('加载日常记录失败')
  }
}

// 加载老人列表
const loadElders = async () => {
  try {
    const res = await getElders({ 
      pageNum: 1,
      pageSize: 100,
      name: '',
      roomId: null,
      careLevel: null,
      status: null
    })
    console.log('老人列表响应:', res) // 添加响应日志
    
    if (res.code === 0) {
      elders.value = res.data?.items || [] // 修改为 items
      console.log('设置后的老人列表:', elders.value) // 添加赋值日志
    } else {
      ElMessage.warning(res.message || '加载老人列表失败')
    }
  } catch (error) {
    console.error('加载老人列表失败:', error)
    ElMessage.error('加载老人列表失败')
  }
}

// 加载食物选项
const loadFoodOptions = async (mealType) => {
  try {
    const res = await getFoodOptions(mealType)
    // 从模板中提取食物选项
    const options = new Set()
    if (res.data && Array.isArray(res.data)) {
      res.data.forEach(template => {
        if (template.foodItems && Array.isArray(template.foodItems)) {
          template.foodItems.forEach(item => options.add(item))
        }
      })
      foodOptions.value = Array.from(options)
    } else {
      ElMessage.warning('未找到食物选项')
    }
  } catch (error) {
    console.error('加载食物选项失败:', error)
    ElMessage.error('加载食物选项失败')
  }
}

// 监听餐次变化，更新食物选项
watch(() => form.value.mealType, (newVal) => {
  if (newVal) {
    loadFoodOptions(newVal)
  }
})

// 处理日常记录点击
const handleDailyRecordClick = (row) => {
  currentDailyRecordId.value = row.id
  handleSearch()
}

// 加载模板列表
const loadTemplates = async () => {
  try {
    const res = await getDietTemplates()
    templates.value = res.data.list
  } catch (error) {
    ElMessage.error('加载模板失败')
  }
}

// 搜索记录
const handleSearch = async () => {
  console.log('handleSearch 开始执行') // 添加函数开始日志
  console.log('当前记录ID:', currentDailyRecordId.value) // 添加ID日志
  
  if (!currentDailyRecordId.value) {
    console.log('没有选择记录，退出搜索') // 添加退出日志
    ElMessage.warning('请先选择一条日常记录')
    return
  }
  
  try {
    const params = {}
    if (searchForm.value.elderId) {
      params.elderId = searchForm.value.elderId
    }
    if (searchForm.value.date) {
      params.date = searchForm.value.date
    }
    
    console.log('搜索参数:', params) // 添加参数日志
    
    // 获取饮食记录
    console.log('开始获取饮食记录...') // 添加获取日志
    const dietRes = await getDietRecords(currentDailyRecordId.value)
    console.log('饮食记录响应:', dietRes) // 添加响应日志
    
    // 直接使用返回的数组
    if (Array.isArray(dietRes)) {
      records.value = dietRes
      console.log('设置后的饮食记录:', records.value) // 添加赋值日志
    } else {
      console.log('饮食记录数据不是数组:', dietRes) // 添加类型错误日志
      records.value = []
    }
    
    // 获取健康检测记录
    console.log('开始获取健康检测记录...') // 添加获取日志
    const healthRes = await getHealthCheckRecords({
      pageNum: 1,
      pageSize: 100,
      name: searchForm.value.elderId ? elders.value.find(e => e.id === searchForm.value.elderId)?.name : null
    })
    console.log('健康检测记录响应:', healthRes) // 添加响应日志
    
    if (healthRes.code === 0 && healthRes.data) {
      healthCheckRecords.value = (healthRes.data.items || []).map(item => ({
        ...item.checkResult,
        checkTime: item.checkTime,
        operatorName: item.operatorName // 修改为 operatorName
      }))
      console.log('设置后的健康检测记录:', healthCheckRecords.value) // 添加赋值日志
    } else {
      console.log('健康检测记录数据为空或错误:', healthRes) // 添加错误日志
      healthCheckRecords.value = []
      if (healthRes.message) {
        ElMessage.warning(healthRes.message)
      }
    }
    
    console.log('handleSearch 执行完成') // 添加函数完成日志
  } catch (error) {
    console.error('查询失败:', error)
    ElMessage.error('查询失败')
  }
}

// 创建记录
const handleSubmit = async () => {
  if (!currentDailyRecordId.value) {
    ElMessage.warning('请先选择一条日常记录')
    return
  }
  try {
    if (dialogType.value === 'create') {
      await createDietRecord(currentDailyRecordId.value, form.value)
      ElMessage.success('创建成功')
    } else {
      await updateDietRecord(form.value.id, form.value)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    handleSearch()
  } catch (error) {
    ElMessage.error(dialogType.value === 'create' ? '创建失败' : '更新失败')
  }
}

// 删除记录
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteDietRecord(row.id)
    ElMessage.success('删除成功')
    handleSearch()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 显示创建对话框
const showCreateDialog = () => {
  if (!currentDailyRecordId.value) {
    ElMessage.warning('请先选择一条日常记录')
    return
  }
  dialogType.value = 'create'
  form.value = {
    elderId: '',
    mealType: 1,
    foodItems: [],
    appetite: '良好',
    notes: ''
  }
  dialogVisible.value = true
}

// 显示编辑对话框
const handleEdit = (row) => {
  dialogType.value = 'edit'
  form.value = { ...row }
  dialogVisible.value = true
}

// 批量创建记录
const handleBatchCreate = async () => {
  if (!currentDailyRecordId.value) {
    ElMessage.warning('请先选择一条日常记录')
    return
  }
  if (!batchForm.value.templateId) {
    ElMessage.warning('请选择模板')
    return
  }
  if (!batchForm.value.elderIds.length) {
    ElMessage.warning('请选择老人')
    return
  }
  try {
    // 获取模板详情
    const templateRes = await getTemplatesByMealType(batchForm.value.templateId)
    const template = templateRes.data[0]
    
    // 准备批量创建的数据
    const records = batchForm.value.elderIds.map(elderId => ({
      dailyRecordId: currentDailyRecordId.value,
      elderlyId: elderId,
      templateId: template.id,
      mealType: template.mealType,
      mealTime: '12:00:00', // 默认时间
      foodItems: template.foodItems,
      appetite: 3, // 默认良好
      remarks: '使用模板创建'
    }))

    // 调用批量创建API
    await batchCreateDietRecords({
      dailyRecordId: currentDailyRecordId.value,
      elderlyId: batchForm.value.elderIds[0], // 使用第一个老人的ID
      records
    })

    ElMessage.success('批量创建成功')
    handleSearch()
  } catch (error) {
    ElMessage.error('批量创建失败')
  }
}

// 获取食物标签类型
const getFoodTagType = (food) => {
  // 主食
  if (['米饭', '面条', '粥', '馒头', '包子', '面包'].includes(food)) {
    return 'primary'
  }
  // 蛋白质
  if (['鸡蛋', '牛奶', '豆浆', '红烧肉', '鱼', '鸡肉', '牛肉'].includes(food)) {
    return 'success'
  }
  // 蔬菜水果
  if (['青菜', '水果'].includes(food)) {
    return 'warning'
  }
  // 其他
  return 'info'
}

// 格式化食物清单数据
const formatFoodItems = (foodItems) => {
  if (!foodItems) return []
  
  // 如果是字符串，尝试解析JSON
  if (typeof foodItems === 'string') {
    try {
      foodItems = JSON.parse(foodItems)
    } catch (e) {
      console.error('解析食物清单失败:', e)
      return []
    }
  }
  
  // 确保是数组
  if (!Array.isArray(foodItems)) {
    return []
  }
  
  // 处理每个食物项
  return foodItems.map(item => {
    // 如果是字符串，去除多余的空格和换行
    if (typeof item === 'string') {
      return item.trim().replace(/\s+/g, '')
    }
    return item
  }).filter(item => item) // 过滤空值
}

onMounted(() => {
  loadDailyRecords()
  loadElders()
  loadTemplates()
  // 初始加载早餐的食物选项
  loadFoodOptions(1)
})
</script>

<style lang="scss" scoped>
.daily-record-container {
  display: flex;
  gap: 20px;
  padding: 20px;
  height: calc(100vh - 120px);
  overflow: hidden;
}

.left-panel {
  width: 400px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.list-card,
.info-card,
.diet-card,
.health-card {
  margin-bottom: 0;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
  
  span {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
  }
}

.search-area,
.batch-create-area {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.daily-records-list {
  flex: 1;
  overflow-y: auto;
}

.record-info {
  padding: 10px 0;
}

.food-items-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px 0;
}

.food-tag {
  margin: 2px;
  border-radius: 4px;
}

:deep(.el-table) {
  --el-table-border-color: #ebeef5;
  --el-table-header-bg-color: #f5f7fa;
  
  th {
    font-weight: 500;
    color: #606266;
  }
  
  td {
    padding: 12px 0;
  }

  // 添加选中行的高亮样式
  .current-row {
    background-color: #409EFF !important;
    transition: background-color 0.3s ease;
    
    td {
      background-color: #409EFF !important;
      color: #ffffff !important; // 添加白色文字以提高可读性
    }
  }

  // 添加鼠标悬停效果
  tr:hover > td {
    background-color: #E6E8EB !important;
    transition: background-color 0.3s ease;
  }
}

:deep(.el-button--link) {
  padding: 4px 8px;
  
  &:hover {
    background-color: #f5f7fa;
    border-radius: 4px;
  }
}

:deep(.el-descriptions) {
  --el-descriptions-item-bordered-label-background: #f5f7fa;
}
</style> 