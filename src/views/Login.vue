<script setup>
import { User, Lock, Phone } from '@element-plus/icons-vue'
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const route = useRoute()
const store = useStore()

//控制注册与登录表单的显示， 默认显示注册
const isRegister = ref(false)

//定义数据模型
const registerData = reactive({
    username: '',
    password: '',
    rePassword: '',
    realName: '',
    phone: '',
    role: 'family'  // 默认设置为家属角色
})

//定义登录表单数据
const loginData = reactive({
    username: '',
    password: ''
})

//校验密码的函数
const checkRePassword = (rule, value, callback) => {
    if (value === '') {
        callback(new Error('请再次输入确认密码'))
    } else if (value !== registerData.password) {
        callback(new Error('两次输入的密码不一致'))
    } else {
        callback()
    }
}

//校验手机号的函数
const checkPhone = (rule, value, callback) => {
    if (!/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('请输入正确的手机号'))
    } else {
        callback()
    }
}

//定义表单校验规则
const registerRules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 5, max: 16, message: '长度为5~16位字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 5, max: 16, message: '长度为5~16位字符', trigger: 'blur' }
    ],
    rePassword: [
        { validator: checkRePassword, trigger: 'blur' }
    ],
    realName: [
        { required: true, message: '请输入真实姓名', trigger: 'blur' },
        { pattern: /^[\u4e00-\u9fa5]{2,10}$/, message: '请输入2-10位中文字符', trigger: 'blur' }
    ],
    phone: [
        { required: true, message: '请输入手机号', trigger: 'blur' },
        { validator: checkPhone, trigger: 'blur' }
    ]
}

//定义登录表单校验规则
const loginRules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 5, max: 16, message: '长度为5~16位字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 5, max: 16, message: '长度为5~16位字符', trigger: 'blur' }
    ]
}

//调用后台接口完成注册
import { userRegisterService, userLoginService } from '@/api/user.js'

//注册表单引用
const registerFormRef = ref()
//登录表单引用
const loginFormRef = ref()

//定义角色选项
const roleOptions = [
    { label: '护工', value: 'caregiver' },
    { label: '管理员', value: 'admin' }
]

//注册方法
const register = async () => {
    await registerFormRef.value.validate()
    try {
        // 移除确认密码字段
        const { rePassword, ...registerParams } = registerData
        const res = await userRegisterService(registerParams)
        if (res.code === 0) {
            ElMessage.success(res.message || '注册成功')
            isRegister.value = false // 切换到登录页
            clearRegisterData() // 清空注册表单
        }
    } catch (error) {
        ElMessage.error(error.message || '注册失败')
    }
}

//登录方法
const login = async () => {
    await loginFormRef.value.validate()
    try {
        const res = await userLoginService(loginData)
        if (res.code === 0) {
            // 确保所有必要的用户信息都存在
            const userData = {
                token: res.data.token,
                role: res.data.role,
                realName: res.data.realName,
                username: loginData.username // 使用登录时输入的用户名
            }
            
            await store.dispatch('loginSuccess', userData)
            ElMessage.success(res.message || '登录成功')
            router.push('/dashboard')
        }
    } catch (error) {
        ElMessage.error(error.message || '登录失败')
    }
}

//定义函数，清空数据模型的数据
const clearRegisterData = () => {
    registerData.username = ''
    registerData.password = ''
    registerData.rePassword = ''
    registerData.realName = ''
    registerData.phone = ''
    registerData.role = 'family'
}

// 切换表单时清空数据
const handleToggleForm = () => {
    isRegister.value = !isRegister.value
    if (isRegister.value) {
        clearRegisterData()
    } else {
        loginData.username = ''
        loginData.password = ''
    }
}
</script>

<template>
    <div class="login-container">
        <div class="login-box">
            <div class="title">
                <h2>康乐家养老院管理系统</h2>
            </div>

            <!-- 注册表单 -->
            <el-form v-if="isRegister" 
                     ref="registerFormRef"
                     :model="registerData" 
                     :rules="registerRules" 
                     class="login-form">
                <el-form-item prop="username">
                    <el-input v-model="registerData.username" 
                             :prefix-icon="User"
                             placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item prop="password">
                    <el-input v-model="registerData.password" 
                             :prefix-icon="Lock"
                             type="password"
                             placeholder="请输入密码" />
                </el-form-item>
                <el-form-item prop="rePassword">
                    <el-input v-model="registerData.rePassword" 
                             :prefix-icon="Lock"
                             type="password"
                             placeholder="请确认密码" />
                </el-form-item>
                <el-form-item prop="realName">
                    <el-input v-model="registerData.realName" 
                             :prefix-icon="User"
                             placeholder="请输入真实姓名" />
                </el-form-item>
                <el-form-item prop="phone">
                    <el-input v-model="registerData.phone" 
                             :prefix-icon="Phone"
                             placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" class="w-full" @click="register">注册</el-button>
                </el-form-item>
            </el-form>

            <!-- 登录表单 -->
            <el-form v-else 
                     ref="loginFormRef"
                     :model="loginData" 
                     :rules="loginRules" 
                     class="login-form">
                <el-form-item prop="username">
                    <el-input v-model="loginData.username" 
                             :prefix-icon="User"
                             placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item prop="password">
                    <el-input v-model="loginData.password" 
                             :prefix-icon="Lock"
                             type="password"
                             placeholder="请输入密码" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" class="w-full" @click="login">登录</el-button>
                </el-form-item>
            </el-form>

            <!-- 切换注册/登录 -->
            <div class="toggle-form">
                <span @click="handleToggleForm">
                    {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
                </span>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.login-container {
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(to right, #3494e6, #ec6ead);
}

.login-box {
    width: 400px;
    padding: 40px;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 10px;
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
}

.title {
    text-align: center;
    margin-bottom: 30px;
    
    h2 {
        color: #303133;
        margin-bottom: 10px;
    }
    
    p {
        color: #606266;
        font-size: 14px;
    }
}

.login-form {
    margin-bottom: 20px;
}

.toggle-form {
    text-align: center;
    color: #409EFF;
    cursor: pointer;
    font-size: 14px;
    
    &:hover {
        text-decoration: underline;
    }
}

.w-full {
    width: 100%;
}
</style>