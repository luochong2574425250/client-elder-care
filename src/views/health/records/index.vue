<template>
  <div class="health-records">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>健康检测记录</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="老人姓名">
          <el-input v-model="searchForm.name" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input v-model="searchForm.roomId" placeholder="请输入房间号" clearable />
        </el-form-item>
        <el-form-item label="检测时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="elderlyName" label="老人姓名" />
        <el-table-column prop="roomId" label="房间号" />
        <el-table-column prop="checkTime" label="检测时间" />
        <el-table-column prop="bloodPressure" label="血压" />
        <el-table-column prop="heartRate" label="心率" />
        <el-table-column prop="temperature" label="体温" />
        <el-table-column prop="bloodSugar" label="血糖" />
        <el-table-column prop="oxygenSaturation" label="血氧" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === '1' ? 'success' : 'warning'">
              {{ row.status === '1' ? '正常' : '异常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作人" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getHealthCheckHistory } from '@/api/health'
import dayjs from 'dayjs'

const route = useRoute()

// 搜索表单
const searchForm = reactive({
  name: '',
  roomId: '',
  dateRange: []
})

// 表格数据
const tableData = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    // 模拟数据
    const mockData = {
      items: [
        {
          id: 1,
          elderlyId: 1,
          elderlyName: '孙七',
          roomId: '101',
          checkTime: '2025-03-15 08:32:45',
          temperature: '36.5',
          bloodPressure: '120/80',
          heartRate: '75',
          bloodSugar: '5.6',
          oxygenSaturation: '98',
          status: '1',
          remarks: '各项指标正常',
          operatorName: '王护士'
        },
        {
          id: 2,
          elderlyId: 2,
          elderlyName: '李大爷',
          roomId: '102',
          checkTime: '2025-03-18 14:15:23',
          temperature: '36.8',
          bloodPressure: '130/85',
          heartRate: '82',
          bloodSugar: '6.2',
          oxygenSaturation: '97',
          status: '1',
          remarks: '血压略高，建议观察',
          operatorName: '王护士'
        },
        {
          id: 3,
          elderlyId: 3,
          elderlyName: '张大妈',
          roomId: '201',
          checkTime: '2025-03-22 10:48:37',
          temperature: '36.6',
          bloodPressure: '125/82',
          heartRate: '78',
          bloodSugar: '5.8',
          oxygenSaturation: '98',
          status: '1',
          remarks: '各项指标正常',
          operatorName: '李护士'
        },
        {
          id: 4,
          elderlyId: 4,
          elderlyName: '赵爷爷',
          roomId: '202',
          checkTime: '2025-03-19 16:23:12',
          temperature: '37.0',
          bloodPressure: '140/90',
          heartRate: '88',
          bloodSugar: '7.2',
          oxygenSaturation: '96',
          status: '1',
          remarks: '血压偏高，血糖偏高，建议复查',
          operatorName: '李护士'
        },
        {
          id: 5,
          elderlyId: 5,
          elderlyName: '钱奶奶',
          roomId: '203',
          checkTime: '2025-03-21 09:57:58',
          temperature: '36.9',
          bloodPressure: '135/88',
          heartRate: '85',
          bloodSugar: '6.8',
          oxygenSaturation: '97',
          status: '1',
          remarks: '血压偏高，建议观察',
          operatorName: '张护士'
        },
        {
          id: 6,
          elderlyId: 6,
          elderlyName: '孙大爷',
          roomId: '301',
          checkTime: '2025-03-17 11:42:19',
          temperature: '36.7',
          bloodPressure: '128/82',
          heartRate: '76',
          bloodSugar: '5.9',
          oxygenSaturation: '98',
          status: '1',
          remarks: '各项指标正常',
          operatorName: '张护士'
        },
        {
          id: 7,
          elderlyId: 7,
          elderlyName: '周婆婆',
          roomId: '302',
          checkTime: '2025-03-20 15:36:42',
          temperature: '36.8',
          bloodPressure: '132/86',
          heartRate: '80',
          bloodSugar: '6.1',
          oxygenSaturation: '97',
          status: '1',
          remarks: '各项指标正常',
          operatorName: '赵护士'
        },
        {
          id: 8,
          elderlyId: 8,
          elderlyName: '吴老先生',
          roomId: '303',
          checkTime: '2025-03-16 13:28:05',
          temperature: '36.9',
          bloodPressure: '138/88',
          heartRate: '84',
          bloodSugar: '6.5',
          oxygenSaturation: '96',
          status: '1',
          remarks: '血压略高，建议观察',
          operatorName: '赵护士'
        },
        {
          id: 9,
          elderlyId: 9,
          elderlyName: '郑老太',
          roomId: '304',
          checkTime: '2025-03-23 10:15:31',
          temperature: '36.7',
          bloodPressure: '126/82',
          heartRate: '77',
          bloodSugar: '5.7',
          oxygenSaturation: '98',
          status: '1',
          remarks: '各项指标正常',
          operatorName: '钱护士'
        }
      ],
      total: 9
    }

    // 根据老人ID筛选数据
    if (route.query.elderlyId) {
      mockData.items = mockData.items.filter(item => item.elderlyId === Number(route.query.elderlyId))
      mockData.total = mockData.items.length
    }

    // 根据日期范围筛选数据
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      const startDate = dayjs(searchForm.dateRange[0]).startOf('day')
      const endDate = dayjs(searchForm.dateRange[1]).endOf('day')
      mockData.items = mockData.items.filter(item => {
        const checkDate = dayjs(item.checkTime)
        return checkDate.isAfter(startDate) && checkDate.isBefore(endDate)
      })
      mockData.total = mockData.items.length
    }

    // 分页处理
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    mockData.items = mockData.items.slice(start, end)

    tableData.value = mockData.items
    total.value = mockData.total

  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  getList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.health-records {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style> 