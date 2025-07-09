<script setup>
import {
    Management,
    Promotion,
    UserFilled,
    User,
    Crop,
    EditPen,
    SwitchButton,
    CaretBottom,
    DataLine,
    FirstAidKit,
    Service,
    House,
    PieChart,
    Setting,
    Fold,
    Expand,
    Food
} from '@element-plus/icons-vue'
import avatar from '@/assets/default.png'
import { ref, computed, markRaw, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import { useStore } from 'vuex'
import { ElMessageBox } from 'element-plus'

const isCollapse = ref(false)
const isMobile = ref(false)
const showSidebar = ref(false)

const route = useRoute()
const activeMenu = computed(() => route.path)

const router = useRouter()

const store = useStore()
const userInfo = computed(() => store.state.userInfo)
const userRole = computed(() => store.state.userInfo?.role)

// 检查是否为移动端
const checkMobile = () => {
    isMobile.value = window.innerWidth <= 768
    if (isMobile.value) {
        showSidebar.value = false
    }
}

// 监听窗口大小变化
onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
})

const toggleSidebar = () => {
    if (isMobile.value) {
        showSidebar.value = !showSidebar.value
    } else {
        isCollapse.value = !isCollapse.value
    }
}

const handleSelect = (index) => {
    router.push(index)
}

// 将图标组件标记为非响应式
const icons = {
    Expand: markRaw(Expand),
    Fold: markRaw(Fold),
    Management: markRaw(Management),
    Promotion: markRaw(Promotion),
    UserFilled: markRaw(UserFilled),
    User: markRaw(User),
    Crop: markRaw(Crop),
    EditPen: markRaw(EditPen),
    SwitchButton: markRaw(SwitchButton),
    CaretBottom: markRaw(CaretBottom),
    DataLine: markRaw(DataLine),
    FirstAidKit: markRaw(FirstAidKit),
    Service: markRaw(Service),
    House: markRaw(House),
    PieChart: markRaw(PieChart),
    Setting: markRaw(Setting),
    Food: markRaw(Food)
}

// 判断是否有权限
const hasPermission = (roles) => {
    return roles.includes(userRole.value)
}

// 处理退出登录
const handleLogout = () => {
    ElMessageBox.confirm(
        '确定要退出登录吗？',
        '提示',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
        }
    ).then(async () => {
        // 调用 store 中的 logout action
        await store.dispatch('logout')
        // 跳转到登录页
        router.push('/login')
    }).catch(() => {
        // 取消退出
    })
}

// 处理个人信息
const handleProfile = () => {
    // 跳转到个人信息页面
    router.push('/profile')
}

// 获取角色显示名称
const getRoleName = (role) => {
    if (!role) return '未知角色'
    
    const roleMap = {
        'admin': '管理员',
        'caregiver': '护工',
        'family': '家属'
    }
    return roleMap[role] || '未知角色'
}

// 获取用户显示名称
const getDisplayName = computed(() => {
    if (!userInfo.value) return '未知用户'
    return `${userInfo.value.realName} (${getRoleName(userInfo.value.role)})`
})

// 菜单配置
const menuItems = [
    // ... 其他菜单项
    {
        title: '老人管理',
        icon: 'User',
        index: '/dashboard/elderly',
        children: [
            // 删除退住办理选项
            // 保留其他选项
        ]
    },
    // 新增退住管理菜单
    {
        title: '退住管理',
        icon: 'SwitchButton',
        index: '/dashboard/checkout',
        children: [
            {
                title: '退住申请',
                index: '/dashboard/checkout/apply'
            },
            {
                title: '申请列表',
                index: '/dashboard/checkout/list'
            }
        ]
    },
    {
        title: '护理服务',
        icon: 'FirstAidKit',
        index: '/dashboard/care',
        children: [
            {
                title: '特殊护理',
                index: '/dashboard/care/special'
            },
            {
                title: '日常记录管理',
                index: '/dashboard/care/daily-record'
            }
        ]
    },
    {
        title: '饮食记录管理',
        icon: 'Food',
        index: '/dashboard/diet-records',
        children: [
            // 饮食记录管理子菜单项
        ]
    },
    {
        title: '健康记录管理',
        icon: 'FirstAidKit',
        index: '/dashboard/health-records',
        children: [
            // 健康记录管理子菜单项
        ]
    },
    {
        title: '房间管理',
        icon: 'House',
        index: '/dashboard/room',
        children: [
            {
                title: '房间列表',
                index: '/dashboard/room/list'
            },
            {
                title: '设施维护',
                index: '/dashboard/room/maintenance'
            }
        ]
    },
    {
        title: '护工管理',
        icon: 'UserFilled',
        index: '/dashboard/caregiver',
        children: [
            // 护工管理子菜单项
        ]
    }
]
</script>

<template>
    <el-container>
        <!-- 添加遮罩层 -->
        <div 
            v-if="isMobile && showSidebar" 
            class="sidebar-overlay"
            @click="showSidebar = false"
        ></div>
        <el-aside class="aside" :class="{ 'show': showSidebar }">
            <div class="logo">
                <span class="project-name">康乐家</span>
            </div>
            <el-menu
                :default-active="activeMenu"
                class="el-menu-vertical"
                :collapse="isCollapse"
                background-color="#304156"
                text-color="#fff"
                active-text-color="#409EFF"
                @select="handleSelect"
            >
                <!-- 工作台 -->
                <el-menu-item index="/dashboard">
                    <el-icon><component :is="icons.DataLine" /></el-icon>
                    <span>工作台</span>
                </el-menu-item>

                <!-- 老人管理 -->
                <el-sub-menu index="/dashboard/elderly">
                    <template #title>
                        <el-icon><component :is="icons.User" /></el-icon>
                        <span>老人管理</span>
                    </template>
                    <el-menu-item index="/dashboard/elderly/manage">
                        在住管理
                    </el-menu-item>
                </el-sub-menu>

                <!-- 退住管理 -->
                <el-sub-menu index="/dashboard/checkout" v-if="hasPermission(['admin', 'family'])">
                    <template #title>
                        <el-icon><component :is="icons.SwitchButton" /></el-icon>
                        <span>入住管理</span>
                    </template>
                    <el-menu-item index="/dashboard/checkout/check-in" v-if="hasPermission(['admin'])">
                        入住登记
                    </el-menu-item>
                    <el-menu-item index="/dashboard/checkout/apply" v-if="hasPermission(['family'])">
                        退住申请
                    </el-menu-item>
                    <el-menu-item index="/dashboard/checkout/list" v-if="hasPermission(['admin'])">
                        申请列表
                    </el-menu-item>
                </el-sub-menu>

                <!-- 健康监护 -->
                <!-- <el-sub-menu index="/dashboard/health">
                    <template #title>
                        <el-icon><component :is="icons.FirstAidKit" /></el-icon>
                        <span>健康监护</span>
                    </template>
                    <el-menu-item index="/dashboard/health/monitor">
                        体征监测
                    </el-menu-item>
                    <el-menu-item index="/dashboard/health/records">
                        健康检测记录
                    </el-menu-item>
                </el-sub-menu> -->

                <!-- 护理服务 -->
                <el-sub-menu index="/dashboard/care">
                    <template #title>
                        <el-icon><component :is="icons.Service" /></el-icon>
                        <span>护理服务</span>
                    </template>
                    <el-menu-item index="/dashboard/care/special">
                        特殊护理
                    </el-menu-item>
                    <el-menu-item index="/dashboard/care/daily-record">
                        日常记录管理
                    </el-menu-item>
                </el-sub-menu>

                <!-- 饮食记录管理 -->
                <el-menu-item index="/dashboard/diet-records" v-if="hasPermission(['caregiver', 'admin'])">
                    <el-icon><component :is="icons.Food" /></el-icon>
                    <span>饮食记录管理</span>
                </el-menu-item>

                <!-- 健康记录管理 -->
                <el-menu-item index="/dashboard/health-records" v-if="hasPermission(['caregiver', 'admin'])">
                    <el-icon><component :is="icons.FirstAidKit" /></el-icon>
                    <span>健康记录管理</span>
                </el-menu-item>

                <!-- 房间管理 -->
                <el-sub-menu index="/dashboard/room">
                    <template #title>
                        <el-icon><component :is="icons.House" /></el-icon>
                        <span>房间管理</span>
                    </template>
                    <el-menu-item index="/dashboard/room/list">
                        房间列表
                    </el-menu-item>
                    <el-menu-item index="/dashboard/room/maintenance">
                        设施维护
                    </el-menu-item>
                </el-sub-menu>

                <!-- 统计分析 -->
                <!-- <el-sub-menu index="/dashboard/statistics">
                    <template #title>
                        <el-icon><component :is="icons.DataLine" /></el-icon>
                        <span>统计分析</span>
                    </template>
                    <el-menu-item index="/dashboard/statistics/elderly">
                        老人统计
                    </el-menu-item>
                    <el-menu-item index="/dashboard/statistics/care">
                        护理统计
                    </el-menu-item>
                    <el-menu-item index="/dashboard/statistics/finance">
                        财务统计
                    </el-menu-item>
                </el-sub-menu> -->

                <!-- 护工管理 -->
                <el-sub-menu 
                    index="/dashboard/caregiver" 
                    v-if="hasPermission(['admin'])"
                >
                    <template #title>
                    <el-icon><component :is="icons.UserFilled" /></el-icon>
                    <span>护工管理</span>
                    </template>
                    <el-menu-item index="/dashboard/caregiver/info">
                        护工信息
                    </el-menu-item>
                    <el-menu-item index="/dashboard/caregiver/assignment">
                        护工分配
                </el-menu-item>
                </el-sub-menu>
            </el-menu>
        </el-aside>
        
        <el-container>
            <el-header class="navbar">
                <!-- 顶部导航栏内容 -->
                <div class="header-left">
                    <el-icon class="toggle-sidebar" @click="toggleSidebar">
                        <component :is="isCollapse ? icons.Expand : icons.Fold" />
                    </el-icon>
                    <Breadcrumb />
                </div>
                <div class="header-right">
                    <el-dropdown>
                        <span class="user-info">
                            <el-avatar :size="32" :src="avatar" />
                            <span class="username">
                                {{ userInfo?.realName || '未知用户' }}
                                <small>({{ getRoleName(userInfo?.role) }})</small>
                            </span>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item @click="handleProfile">
                                    <el-icon><component :is="icons.User" /></el-icon>
                                    个人信息
                                </el-dropdown-item>
                                <el-dropdown-item divided @click="handleLogout">
                                    <el-icon><component :is="icons.SwitchButton" /></el-icon>
                                    退出登录
                                </el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </div>
            </el-header>
            
            <el-main>
                <div class="page-container">
                    <router-view />
                </div>
            </el-main>
        </el-container>
    </el-container>
</template>

<style lang="scss" scoped>
.layout-container {
    height: 100vh;
    width: 100%;
}

.aside {
    background-color: #304156;
    color: #fff;
}

.header {
    background-color: #fff;
    border-bottom: 1px solid #dcdfe6;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
}

.el-menu-vertical {
    border-right: none;
}

.header-left, .header-right {
    display: flex;
    align-items: center;
}

.toggle-sidebar {
    font-size: 20px;
    cursor: pointer;
    margin-right: 20px;
}

.user-info {
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: 0 8px;
    
    .username {
        margin-left: 8px;
        font-size: 14px;
        
        small {
            color: #909399;
            margin-left: 4px;
        }
    }
}

.el-dropdown-menu__item {
    display: flex;
    align-items: center;
    
    .el-icon {
        margin-right: 8px;
    }
}

.logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 18px;
    font-weight: 500;
    letter-spacing: 1px;
    border-bottom: 1px solid #1f2d3d;

    .project-name {
        font-family: "Microsoft YaHei", sans-serif;
        color: #fff;
    }
}

/* 移动端遮罩层 */
.sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1000;
    transition: opacity 0.3s ease;
}

@media screen and (max-width: 768px) {
    .aside {
        position: fixed;
        top: 0;
        left: 0;
        height: 100vh;
        z-index: 1001;
        transition: transform 0.3s ease;
        transform: translateX(-100%);
        width: 200px !important;  /* 设置移动端侧边栏宽度 */
        
        &.show {
            transform: translateX(0);
        }

        .el-menu {
            width: 200px;  /* 确保菜单宽度与侧边栏一致 */
        }
    }

    .navbar {
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        z-index: 1002;
    }

    .el-main {
        margin-top: 60px;
    }
}
</style>