<template>
  <div class="care-records">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form 
        :inline="true" 
        :model="queryParams" 
        ref="queryForm"
        class="search-form"
      >
        <el-form-item label="老人姓名" class="form-item">
          <el-input
            v-model="queryParams.elderlyName"
            placeholder="请输入老人姓名"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="护理类型" class="form-item">
          <el-select v-model="queryParams.careType" placeholder="请选择护理类型" clearable>
            <el-option label="日常护理" :value="1" />
            <el-option label="医疗护理" :value="2" />
            <el-option label="特殊护理" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="护理时间" class="form-item date-range">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item class="form-buttons">
          <el-button type="primary" @click="handleQuery">
            <el-icon><component :is="icons.Search" /></el-icon>查询
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><component :is="icons.Refresh" /></el-icon>重置
          </el-button>
          <el-button type="success" @click="exportRecords">
            <el-icon><component :is="icons.Download" /></el-icon>导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="recordList"
        border
        stripe
        class="mobile-table"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="elderlyName" label="老人姓名" min-width="100" />
        <el-table-column prop="roomNumber" label="房间号" width="100" align="center" />
        <el-table-column prop="careType" label="护理类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getCareTypeTag(scope.row.careType)">
              {{ getCareTypeLabel(scope.row.careType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="careTime" label="护理时间" width="160" align="center" />
        <el-table-column prop="caregiverName" label="护理人员" width="100" align="center" />
        <el-table-column prop="careContent" label="护理内容" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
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
          class="mobile-pagination"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="护理记录详情"
      width="90%"
      class="mobile-dialog"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="老人姓名">{{ detailData.elderlyName }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ detailData.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="护理类型">
          <el-tag :type="getCareTypeTag(detailData.careType)">
            {{ getCareTypeLabel(detailData.careType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="护理时间">{{ detailData.careTime }}</el-descriptions-item>
        <el-descriptions-item label="护理人员">{{ detailData.caregiverName }}</el-descriptions-item>
        <el-descriptions-item label="记录时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="护理内容">
          {{ detailData.careContent }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" v-if="detailData.remarks">
          {{ detailData.remarks }}
        </el-descriptions-item>
      </el-descriptions>

      <template v-if="detailData.careType !== 1">
        <div class="care-details">
          <h4>护理详情</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item 
              v-for="(value, key) in detailData.details" 
              :key="key"
              :label="key"
            >
              {{ value }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getCareRecords, getCareRecordDetail, exportCareRecords } from '@/api/care'

// 将图标组件标记为非响应式
const icons = {
  Search: markRaw(Search),
  Refresh: markRaw(Refresh),
  Download: markRaw(Download)
}

// 查询参数
const queryParams = ref({
  page: 1,
  size: 10,
  careType: '',
  startDate: '',
  endDate: '',
  elderlyName: ''
})

const dateRange = ref([])

// 数据列表
const recordList = ref([])
const total = ref(0)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref({})

// 获取护理记录列表
const getList = async () => {
  if (loading.value) return
  loading.value = true
  try {
    // 验证日期参数
    if (queryParams.value.startDate && queryParams.value.endDate) {
      const start = new Date(queryParams.value.startDate)
      const end = new Date(queryParams.value.endDate)
      if (start > end) {
        ElMessage.warning('开始日期不能大于结束日期')
        return
      }
    }

    const params = {
      page: currentPage.value,
      size: pageSize.value,
      start: queryParams.value.startDate,
      end: queryParams.value.endDate
    }

    const res = await getCareRecords(params)
    if (res.code === 0) {
      recordList.value = res.data.items
      total.value = res.data.total
    } else {
      throw new Error(res.message || '获取护理记录失败')
    }
  } catch (error) {
    console.error('获取护理记录失败:', error)
    ElMessage.error(error.message || '获取护理记录失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 护理类型相关方法
const getCareTypeTag = (type) => {
  const tags = {
    1: 'info',
    2: 'warning',
    3: 'danger'
  }
  return tags[type] || 'info'
}

const getCareTypeLabel = (type) => {
  const labels = {
    1: '日常护理',
    2: '医疗护理',
    3: '特殊护理'
  }
  return labels[type] || '未知'
}

// 日期范围变化
const handleDateChange = (val) => {
  if (val) {
    queryParams.value.startDate = val[0]
    queryParams.value.endDate = val[1]
  } else {
    queryParams.value.startDate = ''
    queryParams.value.endDate = ''
  }
}

// 查询操作
const handleQuery = () => {
  currentPage.value = 1
  getList()
}

// 重置操作
const resetQuery = () => {
  dateRange.value = []
  currentPage.value = 1
  queryParams.value = {
    page: 1,
    size: 10,
    careType: '',
    startDate: '',
    endDate: '',
    elderlyName: ''
  }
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
    const res = await getCareRecordDetail(row.id)
    detailData.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

// 导出记录
const exportRecords = async () => {
  try {
    await exportCareRecords(queryParams.value)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.care-records {
  padding: 10px;
  
  .search-card {
    margin-bottom: 10px;
  }

  .search-form {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;

    .form-item {
      margin-bottom: 10px;
      flex: 1;
      min-width: 200px;

      &.date-range {
        min-width: 300px;
      }
    }

    .form-buttons {
      margin-bottom: 10px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
  }
  
  .table-card {
    .mobile-table {
      width: 100%;
      overflow-x: auto;
    }

    .pagination {
      margin-top: 10px;
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px;

      .mobile-pagination {
        :deep(.el-pagination__sizes) {
          display: none;
        }
      }
    }
  }

  .care-details {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #EBEEF5;

    h4 {
      margin-bottom: 16px;
      color: #606266;
    }
  }
}

// 移动端适配
@media screen and (max-width: 768px) {
  .care-records {
    padding: 5px;

    .search-form {
      .form-item {
        min-width: 100%;
      }

      .form-buttons {
        width: 100%;
        justify-content: center;
      }
    }

    .mobile-table {
      :deep(.el-table__body-wrapper) {
        overflow-x: auto;
      }
    }

    .mobile-pagination {
      :deep(.el-pagination__total),
      :deep(.el-pagination__sizes),
      :deep(.el-pagination__jump) {
        display: none;
      }
    }
  }

  .mobile-dialog {
    :deep(.el-dialog) {
      width: 95% !important;
      margin: 5px auto !important;
    }
  }
}
</style> 