<template>
  <div class="caregiver-info-container">
    <!-- 搜索和操作栏 -->
    <div class="operation-bar">
      <div class="left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索护工姓名或工号..."
          class="search-input"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
      <div class="right">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          添加护工
        </el-button>
      </div>
    </div>

    <!-- 护工列表 -->
    <el-table
      :data="filteredCaregivers"
      style="width: 100%"
      border
      stripe
    >
      <el-table-column prop="employeeId" label="工号" width="120" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="phone" label="联系电话" width="150" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '在职' : '离职' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="assignedCount" label="已分配老人" width="120" />
      <el-table-column prop="maxAssignments" label="最大分配数" width="120" />
      <el-table-column prop="createTime" label="入职时间" width="180" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">
            <el-icon><Edit /></el-icon>
            编辑
          </el-button>
          <el-button 
            type="danger" 
            link 
            @click="handleDelete(row)"
            v-if="row.status === 1"
          >
            <el-icon><Delete /></el-icon>
            离职
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 添加/编辑护工对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '添加护工' : '编辑护工'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="工号" prop="employeeId">
          <el-input v-model="form.employeeId" placeholder="请输入工号" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="最大分配数" prop="maxAssignments">
          <el-input-number 
            v-model="form.maxAssignments" 
            :min="1" 
            :max="10"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索关键词
const searchKeyword = ref('')

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(100)

// 护工数据
const caregivers = ref([
  {
    id: 1,
    employeeId: 'CG001',
    name: '张三',
    phone: '13800138000',
    status: 1,
    assignedCount: 2,
    maxAssignments: 5,
    createTime: '2024-01-01 08:00:00'
  },
  {
    id: 2,
    employeeId: 'CG002',
    name: '李四',
    phone: '13800138001',
    status: 1,
    assignedCount: 1,
    maxAssignments: 5,
    createTime: '2024-01-02 08:00:00'
  }
])

// 过滤后的护工列表
const filteredCaregivers = computed(() => {
  if (!searchKeyword.value) return caregivers.value
  const keyword = searchKeyword.value.toLowerCase()
  return caregivers.value.filter(caregiver => 
    caregiver.name.toLowerCase().includes(keyword) ||
    caregiver.employeeId.toLowerCase().includes(keyword)
  )
})

// 对话框相关
const dialogVisible = ref(false)
const dialogType = ref('add')
const formRef = ref(null)
const form = ref({
  employeeId: '',
  name: '',
  phone: '',
  maxAssignments: 5
})

// 表单校验规则
const rules = {
  employeeId: [
    { required: true, message: '请输入工号', trigger: 'blur' },
    { pattern: /^CG\d{3}$/, message: '工号格式为CG+3位数字', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5]{2,10}$/, message: '请输入2-10位中文字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  maxAssignments: [
    { required: true, message: '请输入最大分配数', trigger: 'blur' }
  ]
}

// 处理添加
const handleAdd = () => {
  dialogType.value = 'add'
  form.value = {
    employeeId: '',
    name: '',
    phone: '',
    maxAssignments: 5
  }
  dialogVisible.value = true
}

// 处理编辑
const handleEdit = (row) => {
  dialogType.value = 'edit'
  form.value = { ...row }
  dialogVisible.value = true
}

// 处理删除/离职
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      '确定要将该护工设置为离职状态吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // TODO: 调用离职API
    row.status = 0
    ElMessage.success('操作成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

// 处理提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate()
  try {
    // TODO: 调用添加/编辑API
    if (dialogType.value === 'add') {
      caregivers.value.push({
        id: caregivers.value.length + 1,
        ...form.value,
        status: 1,
        assignedCount: 0,
        createTime: new Date().toLocaleString()
      })
    } else {
      const index = caregivers.value.findIndex(c => c.id === form.value.id)
      if (index !== -1) {
        caregivers.value[index] = {
          ...caregivers.value[index],
          ...form.value
        }
      }
    }
    
    dialogVisible.value = false
    ElMessage.success('操作成功')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 处理分页
const handleSizeChange = (val) => {
  pageSize.value = val
  // TODO: 重新获取数据
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  // TODO: 重新获取数据
}
</script>

<style lang="scss" scoped>
.caregiver-info-container {
  padding: 20px;

  .operation-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .search-input {
      width: 300px;
    }
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style> 