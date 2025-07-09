<template>
    <div class="caregiver-container">
        <!-- 搜索栏 -->
        <el-card class="search-card">
            <el-form :inline="true" :model="searchForm">
                <el-form-item label="护工姓名">
                    <el-input v-model="searchForm.realName" placeholder="请输入护工姓名" />
                </el-form-item>
                <el-form-item label="手机号码">
                    <el-input v-model="searchForm.phone" placeholder="请输入手机号码" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="handleSearch">搜索</el-button>
                    <el-button @click="resetSearch">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 数据表格 -->
        <el-card class="table-card">
            <template #header>
                <div class="card-header">
                    <span>护工列表</span>
                    <el-button type="primary" @click="handleAdd">添加护工</el-button>
                </div>
            </template>

            <el-table 
                :data="tableData" 
                style="width: 100%"
                v-loading="loading"
            >
                <el-table-column prop="username" label="用户名" />
                <el-table-column prop="realName" label="真实姓名" />
                <el-table-column prop="phone" label="手机号码" />
                <el-table-column prop="joinTime" label="入职时间" />
                <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{ row }">
                        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
                        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination">
                <el-pagination
                    v-model:current-page="currentPage"
                    v-model:page-size="pageSize"
                    :page-sizes="[10, 20, 30, 50]"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="total"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                />
            </div>
        </el-card>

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
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="form.username" placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item label="真实姓名" prop="realName">
                    <el-input v-model="form.realName" placeholder="请输入真实姓名" />
                </el-form-item>
                <el-form-item label="手机号码" prop="phone">
                    <el-input v-model="form.phone" placeholder="请输入手机号码" />
                </el-form-item>
                <el-form-item label="状态" prop="status">
                    <el-radio-group v-model="form.status">
                        <el-radio :label="1">在职</el-radio>
                        <el-radio :label="0">离职</el-radio>
                    </el-radio-group>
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCaregiverList } from '@/api/staff'

// 搜索表单数据
const searchForm = reactive({
    realName: '',  // 修改为与后端一致的字段名
    phone: ''
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 对话框相关
const dialogVisible = ref(false)
const dialogType = ref('add')
const formRef = ref(null)
const form = reactive({
    username: '',
    realName: '',
    phone: '',
    status: 1
})

// 表单校验规则
const rules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    realName: [
        { required: true, message: '请输入真实姓名', trigger: 'blur' }
    ],
    phone: [
        { required: true, message: '请输入手机号码', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
    ]
}

// 获取护工列表数据
const getList = async () => {
    loading.value = true
    try {
        const res = await getCaregiverList({
            pageNum: currentPage.value,
            pageSize: pageSize.value,
            ...searchForm
        })
        if (res.code === 0) {
            tableData.value = res.data.items
            total.value = res.data.total
        }
    } catch (error) {
        console.error('获取护工列表失败:', error)
    } finally {
        loading.value = false
    }
}

// 搜索方法
const handleSearch = () => {
    currentPage.value = 1  // 重置页码
    getList()
}

// 重置搜索
const resetSearch = () => {
    searchForm.realName = ''
    searchForm.phone = ''
    handleSearch()
}

// 添加护工
const handleAdd = () => {
    dialogType.value = 'add'
    dialogVisible.value = true
    // 重置表单
    Object.assign(form, {
        username: '',
        realName: '',
        phone: '',
        status: 1
    })
}

// 编辑护工
const handleEdit = (row) => {
    dialogType.value = 'edit'
    dialogVisible.value = true
    // 填充表单数据
    Object.assign(form, row)
}

// 删除护工
const handleDelete = (row) => {
    ElMessageBox.confirm(
        '确定要删除该护工吗？',
        '警告',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }
    ).then(() => {
        // 实现删除逻辑
        ElMessage.success('删除成功')
    })
}

// 提交表单
const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate((valid) => {
        if (valid) {
            // 实现提交逻辑
            console.log('表单数据：', form)
            dialogVisible.value = false
            ElMessage.success(dialogType.value === 'add' ? '添加成功' : '修改成功')
        }
    })
}

// 分页方法
const handleSizeChange = (val) => {
    pageSize.value = val
    getList()
}

const handleCurrentChange = (val) => {
    currentPage.value = val
    getList()
}

// 页面加载时获取数据
onMounted(() => {
    getList()
})
</script>

<style lang="scss" scoped>
.caregiver-container {
    padding: 20px;
    
    .search-card {
        margin-bottom: 20px;
    }
    
    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .pagination {
        margin-top: 20px;
        display: flex;
        justify-content: flex-end;
    }
}
</style> 