<template>
  <div class="care-special">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="queryParams" ref="queryForm">
        <el-form-item label="老人姓名">
          <el-input
            v-model="queryParams.elderlyName"
            placeholder="请输入老人姓名"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="护理类型">
          <el-select v-model="queryParams.careType" placeholder="请选择护理类型" clearable>
            <el-option label="医疗护理" :value="2" />
            <el-option label="特殊护理" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="护理状态">
          <el-select v-model="queryParams.status" placeholder="请选择护理状态" clearable>
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>特殊护理任务</span>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="careList"
        border
        stripe
      >
        <el-table-column type="index" label="序号" width="60" align="center">
          <template #default="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="elderInfo.name" label="老人姓名" min-width="100">
          <template #default="scope">
            <el-tooltip
              v-if="!scope.row.elderInfo"
              content="该老人信息已不存在"
              effect="dark"
              placement="top"
            >
              <span class="deleted-info">已删除</span>
            </el-tooltip>
            <span v-else>{{ scope.row.elderInfo.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="elderInfo.room" label="房间号" width="100" align="center">
          <template #default="scope">
            {{ scope.row.elderInfo?.room || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="elderInfo.careLevel" label="护理等级" width="100" align="center">
          <template #default="scope">
            <el-tag 
              v-if="scope.row.elderInfo" 
              :type="getCareLevelType(scope.row.elderInfo.careLevel)"
            >
              {{ getCareLevelLabel(scope.row.elderInfo.careLevel) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="careType" label="护理类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getCareTypeType(scope.row.careType)">
              {{ getCareTypeLabel(scope.row.careType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scheduledTime" label="计划时间" width="160" align="center">
          <template #default="scope">
            {{ formatDateTime(scope.row.scheduledTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="requiredActions" label="所需操作" min-width="150">
          <template #default="scope">
            <el-tag
              v-for="action in getRequiredActions(scope.row.requiredActions)"
              :key="action"
              size="small"
              class="mx-1"
            >
              {{ action }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              :disabled="!scope.row.elderInfo"
              @click="viewDetail(scope.row)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="护理任务详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="老人姓名">{{ detailData.elderlyName }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ detailData.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="护理类型">
          <el-tag :type="detailData.careType === 2 ? 'warning' : 'danger'">
            {{ detailData.careType === 2 ? '医疗护理' : '特殊护理' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(detailData.status)">
            {{ getStatusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="计划时间">{{ detailData.scheduledTime }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="所需操作" :span="2">
          {{ detailData.requiredActions }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ detailData.remarks }}
        </el-descriptions-item>
      </el-descriptions>

      <template v-if="detailData.careRecords && detailData.careRecords.length > 0">
        <div class="care-records">
          <h4>护理记录</h4>
          <el-timeline>
            <el-timeline-item
              v-for="(record, index) in detailData.careRecords"
              :key="index"
              :timestamp="record.careTime"
              :type="getStatusType(record.status)"
            >
              <h4>{{ getStatusLabel(record.status) }}</h4>
              <p>{{ record.careContent }}</p>
              <p v-if="record.nextCareTime">下次护理时间: {{ record.nextCareTime }}</p>
            </el-timeline-item>
          </el-timeline>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getSpecialCareList, getSpecialCareDetail } from '@/api/care'

// 将图标组件标记为非响应式
const icons = {
  Search: markRaw(Search),
  Refresh: markRaw(Refresh)
}

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  careType: 2,  // 默认显示医疗护理
  status: '',
  elderlyName: ''
})

// 数据列表
const careList = ref([])
const total = ref(0)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 弹窗控制
const detailVisible = ref(false)
const detailData = ref({})

// 护理等级相关方法
const getCareLevelType = (level) => {
  const types = {
    1: 'success',  // 轻度护理
    2: 'warning',  // 中度护理
    3: 'danger'    // 重度护理
  }
  return types[level] || 'info'
}

const getCareLevelLabel = (level) => {
  const labels = {
    1: '轻度护理',
    2: '中度护理',
    3: '重度护理'
  }
  return labels[level] || '未知'
}

// 状态相关方法
const getStatusType = (status) => {
  const types = {
    0: 'info',     // 待执行
    1: 'warning',  // 进行中
    2: 'success',  // 已完成
    3: 'danger',   // 需要再次护理
    4: 'info'      // 已取消
  }
  return types[status] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    0: '待执行',
    1: '进行中',
    2: '已完成',
    3: '需要再次护理',
    4: '已取消'
  }
  return labels[status] || '未知'
}

// 更新护理类型相关方法
const getCareTypeLabel = (type) => {
  const labels = {
    1: '基础护理',
    2: '活动护理',
    3: '医疗护理',
    4: '心理护理'
  }
  return labels[type] || '未知'
}

const getCareTypeType = (type) => {
  const types = {
    1: 'info',     // 基础护理
    2: 'success',  // 活动护理
    3: 'warning',  // 医疗护理
    4: 'primary'   // 心理护理
  }
  return types[type] || 'info'
}

// 获取护理任务列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getSpecialCareList({
      ...queryParams.value,
      pageNum: currentPage.value,
      pageSize: pageSize.value
    })
    careList.value = res.data.items.filter(item => item.elderInfo)
    total.value = res.data.total
  } catch (error) {
    console.error('获取特殊护理任务列表失败:', error)
    ElMessage.error('获取特殊护理任务列表失败')
  } finally {
    loading.value = false
  }
}

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  getList()
}

// 重置操作
const resetQuery = () => {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    careType: 2,  // 重置时默认为医疗护理
    status: '',
    elderlyName: ''
  }
  currentPage.value = 1
  pageSize.value = 10
  getList()
}

// 分页操作
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

// 查看详情
const viewDetail = async (row) => {
  try {
    const res = await getSpecialCareDetail(row.id)
    detailData.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 处理所需操作数据
const getRequiredActions = (actions) => {
  if (!actions) return []
  if (Array.isArray(actions)) return actions
  if (typeof actions === 'string') return actions.split(',')
  return []
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.care-special {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .care-records {
    margin-top: 20px;
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 4px;

    h4 {
      margin-bottom: 16px;
      color: #303133;
    }
    
    .el-timeline-item {
      padding-bottom: 20px;
      
      &:last-child {
        padding-bottom: 0;
      }
      
      h4 {
        margin: 0 0 8px;
        font-size: 14px;
      }
      
      p {
        margin: 0;
        color: #606266;
        font-size: 13px;
        line-height: 1.5;
      }
    }
  }

  .el-tag {
    margin-right: 4px;
    
    &:last-child {
      margin-right: 0;
    }
  }
  
  .mt-2 {
    margin-top: 8px;
  }
  
  .mx-1 {
    margin: 0 4px;
  }

  .deleted-info {
    color: #f56c6c;
    cursor: help;
  }
}
</style> 