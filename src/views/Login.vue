<script setup>
import { User, Lock, Phone } from '@element-plus/icons-vue'
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import loginBackground from '@/assets/loginBackground.png'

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
    { label: '管理员', value: 'admin' },
    { label: '护工', value: 'caregiver' },
    { label: '护理主管', value: 'care_planner' }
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

// 添加页面加载动画
const pageLoaded = ref(false)

onMounted(() => {
    setTimeout(() => {
        pageLoaded.value = true
    }, 100)
})
</script>

<template>
    <div class="login-container" :class="{ 'page-loaded': pageLoaded }">
        <!-- 背景装饰元素 -->
        <div class="background-decoration">
            <div class="floating-icon icon-1">🏠</div>
            <div class="floating-icon icon-2">⭐</div>
            <div class="floating-icon icon-3">👥</div>
        </div>

        <!-- 左侧信息面板 -->
        <div class="info-panel">
            <div class="brand-info">
                <div class="logo-section">
                    <div class="logo-icon">
                        🏠
                    </div>
                    <h1 class="brand-title">康乐家</h1>
                    <p class="brand-subtitle">养老院管理系统</p>
                </div>
                <div class="features">
                    <div class="feature-item">
                        <span class="feature-icon">💝</span>
                        <span>贴心护理服务</span>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">👩‍⚕️</span>
                        <span>专业护理团队</span>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">🏠</span>
                        <span>温馨居住环境</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 右侧登录面板 -->
        <div class="login-panel">
            <div class="login-box">
                <div class="title">
                    <h2>{{ isRegister ? '账号注册' : '欢迎回来' }}</h2>
                    <p class="subtitle">{{ isRegister ? '创建您的账号以开始使用' : '请登录您的账号' }}</p>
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
                                 placeholder="请输入用户名"
                                 size="large" />
                    </el-form-item>
                    <el-form-item prop="password">
                        <el-input v-model="registerData.password"
                                 :prefix-icon="Lock"
                                 type="password"
                                 placeholder="请输入密码"
                                 size="large"
                                 show-password />
                    </el-form-item>
                    <el-form-item prop="rePassword">
                        <el-input v-model="registerData.rePassword"
                                 :prefix-icon="Lock"
                                 type="password"
                                 placeholder="请确认密码"
                                 size="large"
                                 show-password />
                    </el-form-item>
                    <el-form-item prop="realName">
                        <el-input v-model="registerData.realName"
                                 :prefix-icon="User"
                                 placeholder="请输入真实姓名"
                                 size="large" />
                    </el-form-item>
                    <el-form-item prop="phone">
                        <el-input v-model="registerData.phone"
                                 :prefix-icon="Phone"
                                 placeholder="请输入手机号"
                                 size="large" />
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary"
                                   class="login-btn"
                                   size="large"
                                   @click="register">
                            <span>立即注册</span>
                        </el-button>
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
                                 placeholder="请输入用户名"
                                 size="large" />
                    </el-form-item>
                    <el-form-item prop="password">
                        <el-input v-model="loginData.password"
                                 :prefix-icon="Lock"
                                 type="password"
                                 placeholder="请输入密码"
                                 size="large"
                                 show-password />
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary"
                                   class="login-btn"
                                   size="large"
                                   @click="login">
                            <span>立即登录</span>
                        </el-button>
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
    </div>
</template>

<style lang="scss" scoped>
// 定义养老院主题色彩变量
:root {
    --primary-color: #ff7b54;      // 温暖橙色
    --secondary-color: #4ecdc4;    // 清新绿色
    --accent-color: #ffd93d;       // 明亮黄色
    --warm-brown: #8b4513;         // 温暖棕色
    --soft-pink: #ffb3ba;          // 柔和粉色
    --light-blue: #bae1ff;         // 淡蓝色
    --cream-white: #faf0e6;        // 奶白色
    --text-primary: #2c3e50;       // 主要文字色
    --text-secondary: #7f8c8d;     // 次要文字色
}

.login-container {
    height: 100vh;
    display: flex;
    position: relative;
    overflow: hidden;
    background: url('@/assets/loginBackground.png') center/cover no-repeat,
                linear-gradient(135deg, var(--cream-white) 0%, var(--light-blue) 100%);

    // 页面加载动画
    opacity: 0;
    transform: scale(0.95);
    transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);

    &.page-loaded {
        opacity: 1;
        transform: scale(1);
    }

    // 背景遮罩
    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(1px);
        z-index: 1;
    }
}

// 背景装饰元素
.background-decoration {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2;
    pointer-events: none;

    .floating-icon {
        position: absolute;
        font-size: 28px;
        opacity: 0.25;
        animation: float 6s ease-in-out infinite;
        user-select: none;

        &.icon-1 {
            top: 15%;
            left: 5%;
            animation-delay: 0s;
        }

        &.icon-2 {
            top: 70%;
            right: 10%;
            animation-delay: 2s;
        }

        &.icon-3 {
            bottom: 15%;
            left: 15%;
            animation-delay: 4s;
        }
    }
}

@keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(5deg); }
}

// 左侧信息面板
.info-panel {
    flex: 1.2;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding: 60px 40px 60px 80px;
    position: relative;
    z-index: 3;

    .brand-info {
        max-width: 450px;
        text-align: left;

        .logo-section {
            margin-bottom: 50px;

            .logo-icon {
                width: 80px;
                height: 80px;
                margin: 0 0 20px 0;
                background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 40px;
                box-shadow: 0 10px 30px rgba(255, 123, 84, 0.3);
                animation: pulse 2s infinite;
                user-select: none;
            }

            .brand-title {
                font-size: 48px;
                font-weight: 700;
                color: var(--primary-color);
                margin: 0 0 10px 0;
                text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
                font-family: 'Microsoft YaHei', sans-serif;
            }

            .brand-subtitle {
                font-size: 18px;
                color: var(--text-secondary);
                margin: 0;
                font-weight: 300;
            }
        }

        .features {
            display: flex;
            flex-direction: column;
            gap: 18px;

            .feature-item {
                display: flex;
                align-items: center;
                justify-content: flex-start;
                gap: 15px;
                padding: 18px 25px;
                background: rgba(255, 255, 255, 0.85);
                border-radius: 20px;
                color: var(--text-primary);
                font-size: 16px;
                font-weight: 500;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
                transition: all 0.3s ease;
                user-select: none;
                backdrop-filter: blur(5px);

                .feature-icon {
                    font-size: 22px;
                    min-width: 22px;
                }

                &:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
                    background: rgba(255, 255, 255, 0.9);
                }
            }
        }
    }
}

@keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
}

// 右侧登录面板
.login-panel {
    flex: 0 0 420px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding: 40px 60px 40px 20px;
    position: relative;
    z-index: 3;

    .login-box {
        width: 100%;
        max-width: 400px;
        padding: 50px 40px;
        background: rgba(255, 255, 255, 0.95);
        border-radius: 20px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        position: relative;
        overflow: hidden;

        // 装饰性背景
        &::before {
            content: '';
            position: absolute;
            top: -50%;
            right: -50%;
            width: 100%;
            height: 100%;
            background: linear-gradient(45deg, var(--primary-color), var(--secondary-color));
            opacity: 0.05;
            border-radius: 50%;
            z-index: -1;
        }

        .title {
            text-align: center;
            margin-bottom: 40px;

            h2 {
                font-size: 28px;
                font-weight: 600;
                color: var(--text-primary);
                margin: 0 0 10px 0;
                font-family: 'Microsoft YaHei', sans-serif;
            }

            .subtitle {
                color: var(--text-secondary);
                font-size: 14px;
                margin: 0;
                font-weight: 400;
            }
        }

        .login-form {
            margin-bottom: 30px;

            .el-form-item {
                margin-bottom: 25px;

                :deep(.el-input) {
                    .el-input__wrapper {
                        border-radius: 12px;
                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                        border: 1px solid #e1e8ed;
                        transition: all 0.3s ease;

                        &:hover {
                            border-color: var(--primary-color);
                            box-shadow: 0 4px 12px rgba(255, 123, 84, 0.2);
                        }

                        &.is-focus {
                            border-color: var(--primary-color);
                            box-shadow: 0 4px 12px rgba(255, 123, 84, 0.3);
                        }
                    }

                    .el-input__inner {
                        font-size: 15px;
                        color: var(--text-primary);

                        &::placeholder {
                            color: #c0c4cc;
                        }
                    }

                    .el-input__prefix-inner {
                        color: var(--primary-color);
                    }
                }
            }

            .login-btn {
                width: 100%;
                height: 50px;
                border-radius: 12px;
                background: linear-gradient(135deg, var(--primary-color), #ff9068);
                border: none;
                font-size: 16px;
                font-weight: 600;
                letter-spacing: 1px;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(255, 123, 84, 0.3);

                &:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(255, 123, 84, 0.4);
                    background: linear-gradient(135deg, #ff6b3d, var(--primary-color));
                }

                &:active {
                    transform: translateY(0);
                }

                span {
                    position: relative;
                    z-index: 1;
                }
            }
        }

        .toggle-form {
            text-align: center;

            span {
                color: var(--primary-color);
                cursor: pointer;
                font-size: 14px;
                font-weight: 500;
                transition: all 0.3s ease;
                position: relative;

                &::after {
                    content: '';
                    position: absolute;
                    bottom: -2px;
                    left: 50%;
                    width: 0;
                    height: 2px;
                    background: var(--primary-color);
                    transition: all 0.3s ease;
                    transform: translateX(-50%);
                }

                &:hover {
                    color: #ff6b3d;

                    &::after {
                        width: 100%;
                    }
                }
            }
        }
    }
}

// 响应式设计
@media (max-width: 1024px) {
    .login-container {
        .info-panel {
            padding: 40px 30px;

            .brand-info {
                max-width: 400px;

                .logo-section {
                    margin-bottom: 35px;

                    .brand-title {
                        font-size: 36px;
                    }
                }
            }
        }

        .login-panel {
            flex: 0 0 380px;
            padding: 40px 50px 40px 15px;
        }
    }
}

@media (max-width: 768px) {
    .login-container {
        flex-direction: column;

        .info-panel {
            flex: none;
            height: 35vh;
            padding: 20px;
            justify-content: center;

            .brand-info {
                text-align: center;
                max-width: 100%;

                .logo-section {
                    margin-bottom: 20px;

                    .logo-icon {
                        width: 60px;
                        height: 60px;
                        font-size: 28px;
                        margin: 0 auto 15px;
                    }

                    .brand-title {
                        font-size: 28px;
                    }

                    .brand-subtitle {
                        font-size: 16px;
                    }
                }

                .features {
                    flex-direction: row;
                    justify-content: center;
                    gap: 10px;

                    .feature-item {
                        padding: 10px 15px;
                        font-size: 14px;
                        border-radius: 15px;

                        .feature-icon {
                            font-size: 16px;
                        }

                        span:not(.feature-icon) {
                            display: none;
                        }
                    }
                }
            }
        }

        .login-panel {
            flex: 1;
            width: 100%;
            padding: 20px;
            justify-content: center;

            .login-box {
                padding: 30px 25px;
                border-radius: 15px;

                .title {
                    margin-bottom: 30px;

                    h2 {
                        font-size: 24px;
                    }
                }

                .login-form {
                    .el-form-item {
                        margin-bottom: 20px;
                    }

                    .login-btn {
                        height: 45px;
                        font-size: 15px;
                    }
                }
            }
        }
    }
}

@media (max-width: 480px) {
    .login-container {
        .info-panel {
            height: 35vh;
            padding: 15px;

            .brand-info {
                .logo-section {
                    .brand-title {
                        font-size: 24px;
                    }

                    .brand-subtitle {
                        font-size: 14px;
                    }
                }
            }
        }

        .login-panel {
            padding: 15px;

            .login-box {
                padding: 25px 20px;

                .title {
                    h2 {
                        font-size: 20px;
                    }
                }
            }
        }
    }
}

// 深色模式支持（可选）
@media (prefers-color-scheme: dark) {
    .login-container {
        &::before {
            background: rgba(0, 0, 0, 0.3);
        }

        .info-panel {
            .brand-info {
                .features {
                    .feature-item {
                        background: rgba(255, 255, 255, 0.1);
                        color: #ffffff;
                    }
                }
            }
        }

        .login-panel {
            .login-box {
                background: rgba(0, 0, 0, 0.8);

                .title {
                    h2 {
                        color: #ffffff;
                    }

                    .subtitle {
                        color: #cccccc;
                    }
                }
            }
        }
    }
}
</style>