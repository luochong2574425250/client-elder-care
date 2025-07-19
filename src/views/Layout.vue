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
    Food,
    Bell,
    Search,
    FullScreen,
    Moon,
    Sunny,
    Message,
    Monitor,
    Document,
    TrendCharts,
    Calendar,
    Plus,
    Document as Money,
    Document as Wallet,
    Document as PriceTag,
    List,
    Grid,
    Timer,
    Document as Notebook,
    SwitchButton as Switch
} from '@element-plus/icons-vue'
import avatar from '@/assets/default.png'
import { ref, computed, markRaw, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import { useStore } from 'vuex'
import { ElMessageBox, ElMessage } from 'element-plus'

const isCollapse = ref(false)
const isMobile = ref(false)
const showSidebar = ref(false)
const isDarkMode = ref(false)
const isFullscreen = ref(false)
const notifications = ref([
    { id: 1, title: '新的护理任务', content: '张奶奶需要进行血压测量', time: '5分钟前', type: 'warning' },
    { id: 2, title: '健康异常提醒', content: '李爷爷体温异常，请及时处理', time: '10分钟前', type: 'danger' },
    { id: 3, title: '用药提醒', content: '王奶奶需要服用降压药', time: '15分钟前', type: 'info' }
])
const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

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

    // 调试信息
    console.log('Layout mounted - userInfo:', userInfo.value)
    console.log('Layout mounted - userRole:', userRole.value)
    console.log('Layout mounted - localStorage userRole:', localStorage.getItem('userRole'))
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
    Food: markRaw(Food),
    Bell: markRaw(Bell),
    Search: markRaw(Search),
    FullScreen: markRaw(FullScreen),
    Moon: markRaw(Moon),
    Sunny: markRaw(Sunny),
    Message: markRaw(Message),
    Monitor: markRaw(Monitor),
    Document: markRaw(Document),
    TrendCharts: markRaw(TrendCharts),
    Calendar: markRaw(Calendar),
    Plus: markRaw(Plus),
    Money: markRaw(Money),
    Wallet: markRaw(Wallet),
    PriceTag: markRaw(PriceTag),
    List: markRaw(List),
    Grid: markRaw(Grid),
    Timer: markRaw(Timer),
    Notebook: markRaw(Notebook),
    Switch: markRaw(Switch)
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

// 点击logo回到首页
const goToHome = () => {
    router.push('/dashboard')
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
        'care_planner': '护理主管',
        'family': '家属'
    }
    return roleMap[role] || '未知角色'
}

// 获取用户显示名称
const getDisplayName = computed(() => {
    if (!userInfo.value) return '未知用户'
    return `${userInfo.value.realName} (${getRoleName(userInfo.value.role)})`
})

// 切换全屏
const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
        isFullscreen.value = true
        ElMessage.success('已进入全屏模式')
    } else {
        document.exitFullscreen()
        isFullscreen.value = false
        ElMessage.success('已退出全屏模式')
    }
}

// 切换主题
const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value
    document.documentElement.classList.toggle('dark', isDarkMode.value)
    ElMessage.success(isDarkMode.value ? '已切换到深色模式' : '已切换到浅色模式')
}

// 处理通知点击
const handleNotificationClick = (notification) => {
    notification.read = true
    ElMessage.info(`查看通知：${notification.title}`)
}

// 清空所有通知
const clearAllNotifications = () => {
    notifications.value = []
    ElMessage.success('已清空所有通知')
}

// 菜单配置 - 这个配置主要用于权限控制和菜单渲染参考
const menuItems = [
    {
        title: '工作台',
        icon: 'DataLine',
        index: '/dashboard',
        roles: ['admin', 'caregiver', 'supervisor']
    },
    {
        title: '老人管理',
        icon: 'User',
        index: '/dashboard/elderly',
        roles: ['admin'],
        children: [
            {
                title: '在住管理',
                index: '/dashboard/elderly/manage'
            },
            {
                title: '入住登记',
                index: '/dashboard/elderly/check-in'
            }
        ]
    },
    {
        title: '退住管理',
        icon: 'SwitchButton',
        index: '/dashboard/checkout',
        roles: ['admin', 'family'],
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
        title: '健康监护',
        icon: 'Monitor',
        index: '/dashboard/health',
        roles: ['admin', 'caregiver'],
        children: [
            {
                title: '体征监测',
                index: '/dashboard/health/vital'
            },
            {
                title: '健康记录',
                index: '/dashboard/health/records'
            },
            {
                title: '日常检查',
                index: '/dashboard/health/daily-check'
            }
        ]
    },
    {
        title: '护理服务',
        icon: 'FirstAidKit',
        index: '/dashboard/care',
        roles: ['admin', 'caregiver'],
        children: [
            {
                title: '护理记录',
                index: '/dashboard/care/records'
            },
            {
                title: '特殊护理',
                index: '/dashboard/care/special'
            },
            {
                title: '日常护理',
                index: '/dashboard/care/daily'
            }
        ]
    },
    {
        title: '费用管理',
        icon: 'Money',
        index: '/dashboard/fee',
        roles: ['admin'],
        children: [
            {
                title: '收费标准',
                index: '/dashboard/fee/standards'
            },
            {
                title: '账单管理',
                index: '/dashboard/fee/bills'
            },
            {
                title: '收费记录',
                index: '/dashboard/fee/records'
            },
            {
                title: '费用统计',
                index: '/dashboard/fee/statistics'
            }
        ]
    },
    {
        title: '房间管理',
        icon: 'House',
        index: '/dashboard/room',
        roles: ['admin'],
        children: [
            {
                title: '房间列表',
                index: '/dashboard/room/list'
            },
            {
                title: '设施维护',
                index: '/dashboard/room/maintenance'
            },
            {
                title: '房间分配',
                index: '/dashboard/room/assign'
            }
        ]
    },
    {
        title: '护工管理',
        icon: 'UserFilled',
        index: '/dashboard/caregiver',
        roles: ['admin'],
        children: [
            {
                title: '护工信息',
                index: '/dashboard/caregiver/info'
            },
            {
                title: '工作分配',
                index: '/dashboard/caregiver/assignment'
            }
        ]
    },
    {
        title: '护理主管',
        icon: 'Service',
        index: '/dashboard/supervisor',
        roles: ['supervisor', 'admin'],
        children: [
            {
                title: '护理计划',
                index: '/dashboard/care-planning/create'
            },
            {
                title: '护理模板',
                index: '/dashboard/care-planning/templates'
            },
            {
                title: '膳食管理',
                index: '/dashboard/diet-planning/menu'
            },
            {
                title: '营养分析',
                index: '/dashboard/diet-planning/nutrition'
            }
        ]
    },
    {
        title: '护工工作',
        icon: 'Notebook',
        index: '/dashboard/caregiver',
        roles: ['caregiver', 'admin'],
        children: [
            {
                title: '护工工作台',
                index: '/dashboard/caregiver/dashboard'
            },
            {
                title: '我的任务',
                index: '/dashboard/caregiver/tasks'
            },
            {
                title: '护理记录',
                index: '/dashboard/caregiver/care-records'
            },
            {
                title: '交班记录',
                index: '/dashboard/caregiver/handover'
            },
            {
                title: '快速记录',
                index: '/dashboard/caregiver/quick-record'
            },
            {
                title: '用药记录',
                index: '/dashboard/caregiver/medication'
            },
            {
                title: '饮食记录',
                index: '/dashboard/caregiver/diet-records'
            }
        ]
    }
]
</script>

<template>
    <el-container class="layout-container" :class="{ 'dark-mode': isDarkMode }">
        <!-- 添加遮罩层 -->
        <div
            v-if="isMobile && showSidebar"
            class="sidebar-overlay"
            @click="showSidebar = false"
        ></div>

        <!-- 侧边栏 -->
        <el-aside class="modern-aside" :class="{ 'show': showSidebar, 'collapsed': isCollapse }">
            <div class="logo-container" @click="goToHome">
                <div class="logo-icon">
                    <el-icon size="32"><component :is="icons.House" /></el-icon>
                </div>
                <transition name="fade">
                    <div v-show="!isCollapse" class="logo-text">
                        <h3>康乐家</h3>
                        <span>智慧养老管理系统</span>
                    </div>
                </transition>
            </div>
            <el-menu
                :default-active="activeMenu"
                class="modern-menu"
                :collapse="isCollapse"
                background-color="transparent"
                text-color="var(--menu-text-color)"
                active-text-color="var(--primary-color)"
                @select="handleSelect"
            >
                <!-- 管理员工作台 -->
                <el-menu-item index="/dashboard/admin/dashboard" v-if="hasPermission(['admin'])">
                    <el-icon><component :is="icons.DataLine" /></el-icon>
                    <span>管理员工作台</span>
                </el-menu-item>

                <!-- 数据分析中心 -->
                <el-menu-item index="/dashboard/admin/data-analysis" v-if="hasPermission(['admin'])">
                    <el-icon><component :is="icons.TrendCharts" /></el-icon>
                    <span>数据分析中心</span>
                </el-menu-item>

                <!-- 护工工作台 -->
                <el-menu-item index="/dashboard/caregiver/dashboard" v-if="hasPermission(['caregiver'])">
                    <el-icon><component :is="icons.Monitor" /></el-icon>
                    <span>护工工作台</span>
                </el-menu-item>

                <!-- 管理员端：老人管理 -->
                <el-sub-menu index="/dashboard/elderly" v-if="hasPermission(['admin'])">
                    <template #title>
                        <el-icon><component :is="icons.User" /></el-icon>
                        <span>老人管理</span>
                    </template>
                    <el-menu-item index="/dashboard/checkout/check-in">
                        <el-icon><component :is="icons.Plus" /></el-icon>
                        老人入住
                    </el-menu-item>
                    <el-menu-item index="/dashboard/elderly/manage">
                        <el-icon><component :is="icons.Management" /></el-icon>
                        在住管理
                    </el-menu-item>
                    <el-menu-item index="/dashboard/checkout/list">
                        <el-icon><component :is="icons.SwitchButton" /></el-icon>
                        退住管理
                    </el-menu-item>
                </el-sub-menu>

                <!-- 管理员端：房间管理 -->
                <el-sub-menu index="/dashboard/room" v-if="hasPermission(['admin'])">
                    <template #title>
                        <el-icon><component :is="icons.House" /></el-icon>
                        <span>房间管理</span>
                    </template>
                    <el-menu-item index="/dashboard/room/list">
                        <el-icon><component :is="icons.House" /></el-icon>
                        房间列表
                    </el-menu-item>
                    <el-menu-item index="/dashboard/room/maintenance">
                        <el-icon><component :is="icons.Setting" /></el-icon>
                        房间维护
                    </el-menu-item>
                </el-sub-menu>

                <!-- 管理员端：费用管理 -->
                <el-sub-menu index="/dashboard/fee" v-if="hasPermission(['admin'])">
                    <template #title>
                        <el-icon><component :is="icons.Money" /></el-icon>
                        <span>费用管理</span>
                    </template>
                    <el-menu-item index="/dashboard/fee/standards">
                        <el-icon><component :is="icons.PriceTag" /></el-icon>
                        费用标准设置
                    </el-menu-item>
                    <el-menu-item index="/dashboard/fee/bills">
                        <el-icon><component :is="icons.Document" /></el-icon>
                        账单管理
                    </el-menu-item>
                    <el-menu-item index="/dashboard/fee/records">
                        <el-icon><component :is="icons.Wallet" /></el-icon>
                        收费记录
                    </el-menu-item>
                    <el-menu-item index="/dashboard/fee/statistics">
                        <el-icon><component :is="icons.PieChart" /></el-icon>
                        费用统计
                    </el-menu-item>
                </el-sub-menu>

                <!-- 管理员端：员工管理 -->
                <el-sub-menu index="/dashboard/staff" v-if="hasPermission(['admin'])">
                    <template #title>
                        <el-icon><component :is="icons.UserFilled" /></el-icon>
                        <span>员工管理</span>
                    </template>
                    <el-menu-item index="/dashboard/caregiver/list">
                        <el-icon><component :is="icons.User" /></el-icon>
                        员工列表
                    </el-menu-item>
                    <el-menu-item index="/dashboard/staff/schedule">
                        <el-icon><component :is="icons.Calendar" /></el-icon>
                        排班管理
                    </el-menu-item>
                </el-sub-menu>

                <!-- 管理员端：系统设置 -->
                <el-menu-item index="/dashboard/settings" v-if="hasPermission(['admin'])">
                    <el-icon><component :is="icons.Setting" /></el-icon>
                    <span>系统设置</span>
                </el-menu-item>

                <!-- 护工端：我负责的老人 -->
                <el-menu-item index="/dashboard/caregiver/my-elderly" v-if="hasPermission(['caregiver'])">
                    <el-icon><component :is="icons.User" /></el-icon>
                    <span>我负责的老人</span>
                </el-menu-item>

                <!-- 护工端：护工工作 -->
                <el-sub-menu index="/dashboard/caregiver" v-if="hasPermission(['caregiver'])">
                    <template #title>
                        <el-icon><component :is="icons.Notebook" /></el-icon>
                        <span>护理工作</span>
                    </template>
                    <el-menu-item index="/dashboard/caregiver/tasks">
                        <el-icon><component :is="icons.List" /></el-icon>
                        我的任务
                    </el-menu-item>
                    <el-menu-item index="/dashboard/caregiver/care-records">
                        <el-icon><component :is="icons.Document" /></el-icon>
                        护理记录
                    </el-menu-item>
                    <el-menu-item index="/dashboard/caregiver/handover">
                        <el-icon><component :is="icons.Switch" /></el-icon>
                        交班记录
                    </el-menu-item>
                </el-sub-menu>

                <!-- 护工端：快速记录 -->
                <el-menu-item index="/dashboard/caregiver/quick-record" v-if="hasPermission(['caregiver'])">
                    <el-icon><component :is="icons.EditPen" /></el-icon>
                    <span>快速记录</span>
                </el-menu-item>

                <!-- 护工端：健康监测 -->
                <el-sub-menu index="/dashboard/health" v-if="hasPermission(['caregiver'])">
                    <template #title>
                        <el-icon><component :is="icons.Monitor" /></el-icon>
                        <span>健康监测</span>
                    </template>
                    <el-menu-item index="/dashboard/health/monitor">
                        <el-icon><component :is="icons.Monitor" /></el-icon>
                        体征检测
                    </el-menu-item>
                    <el-menu-item index="/dashboard/health/records">
                        <el-icon><component :is="icons.Document" /></el-icon>
                        健康记录
                    </el-menu-item>
                </el-sub-menu>

                <!-- 护工端：用药管理 -->
                <el-menu-item index="/dashboard/caregiver/medication" v-if="hasPermission(['caregiver'])">
                    <el-icon><component :is="icons.FirstAidKit" /></el-icon>
                    <span>用药记录</span>
                </el-menu-item>

                <!-- 护工端：饮食记录 -->
                <el-menu-item index="/dashboard/caregiver/diet-records" v-if="hasPermission(['caregiver'])">
                    <el-icon><component :is="icons.Food" /></el-icon>
                    <span>饮食记录</span>
                </el-menu-item>

                <!-- 护理主管端：护理方案 -->
                <el-sub-menu index="/dashboard/care-planning" v-if="hasPermission(['care_planner'])">
                    <template #title>
                        <el-icon><component :is="icons.Notebook" /></el-icon>
                        <span>护理方案</span>
                    </template>
                    <el-menu-item index="/dashboard/care-planning/create">
                        <el-icon><component :is="icons.EditPen" /></el-icon>
                        方案制定
                    </el-menu-item>
                    <el-menu-item index="/dashboard/care-planning/customize">
                        <el-icon><component :is="icons.Setting" /></el-icon>
                        个性化调整
                    </el-menu-item>
                    <el-menu-item index="/dashboard/care-planning/templates">
                        <el-icon><component :is="icons.Document" /></el-icon>
                        方案模板
                    </el-menu-item>
                </el-sub-menu>

                <!-- 护理主管端：膳食管理 -->
                <el-sub-menu index="/dashboard/diet-planning" v-if="hasPermission(['care_planner'])">
                    <template #title>
                        <el-icon><component :is="icons.Food" /></el-icon>
                        <span>膳食管理</span>
                    </template>
                    <el-menu-item index="/dashboard/diet-planning/menu">
                        <el-icon><component :is="icons.Calendar" /></el-icon>
                        菜单制定
                    </el-menu-item>
                    <el-menu-item index="/dashboard/diet-planning/nutrition">
                        <el-icon><component :is="icons.TrendCharts" /></el-icon>
                        营养配餐
                    </el-menu-item>
                    <el-menu-item index="/dashboard/diet-planning/special">
                        <el-icon><component :is="icons.FirstAidKit" /></el-icon>
                        特殊饮食
                    </el-menu-item>
                </el-sub-menu>

                <!-- 家属端：退住申请 -->
                <el-menu-item index="/dashboard/checkout/apply" v-if="hasPermission(['family'])">
                    <el-icon><component :is="icons.SwitchButton" /></el-icon>
                    <span>退住申请</span>
                </el-menu-item>


            </el-menu>
        </el-aside>
        
        <el-container>
            <el-header class="modern-header">
                <!-- 顶部导航栏内容 -->
                <div class="header-left">
                    <el-button
                        class="toggle-btn"
                        :icon="isCollapse ? icons.Expand : icons.Fold"
                        @click="toggleSidebar"
                        circle
                        size="large"
                    />
                    <div class="breadcrumb-container">
                        <Breadcrumb />
                    </div>
                </div>

                <div class="header-center">
                    <el-input
                        class="search-input"
                        placeholder="搜索功能、老人信息..."
                        :prefix-icon="icons.Search"
                        clearable
                    />
                </div>

                <div class="header-right">
                    <!-- 功能按钮组 -->
                    <div class="action-buttons">
                        <el-tooltip content="全屏" placement="bottom">
                            <el-button
                                :icon="icons.FullScreen"
                                @click="toggleFullscreen"
                                circle
                                size="large"
                            />
                        </el-tooltip>

                        <el-tooltip :content="isDarkMode ? '浅色模式' : '深色模式'" placement="bottom">
                            <el-button
                                :icon="isDarkMode ? icons.Sunny : icons.Moon"
                                @click="toggleTheme"
                                circle
                                size="large"
                            />
                        </el-tooltip>

                        <!-- 通知中心 -->
                        <el-dropdown trigger="click" placement="bottom-end">
                            <el-badge :value="unreadCount" :hidden="unreadCount === 0">
                                <el-button
                                    :icon="icons.Bell"
                                    circle
                                    size="large"
                                />
                            </el-badge>
                            <template #dropdown>
                                <el-dropdown-menu class="notification-dropdown">
                                    <div class="notification-header">
                                        <span>通知中心</span>
                                        <el-button
                                            text
                                            size="small"
                                            @click="clearAllNotifications"
                                        >
                                            清空
                                        </el-button>
                                    </div>
                                    <div class="notification-list">
                                        <div
                                            v-for="notification in notifications"
                                            :key="notification.id"
                                            class="notification-item"
                                            :class="{ 'unread': !notification.read }"
                                            @click="handleNotificationClick(notification)"
                                        >
                                            <div class="notification-content">
                                                <h4>{{ notification.title }}</h4>
                                                <p>{{ notification.content }}</p>
                                                <span class="time">{{ notification.time }}</span>
                                            </div>
                                        </div>
                                        <div v-if="notifications.length === 0" class="no-notifications">
                                            暂无通知
                                        </div>
                                    </div>
                                </el-dropdown-menu>
                            </template>
                        </el-dropdown>
                    </div>

                    <!-- 用户信息 -->
                    <el-dropdown trigger="click" placement="bottom-end">
                        <div class="user-profile">
                            <el-avatar :size="40" :src="avatar" />
                            <div class="user-details">
                                <span class="username">{{ userInfo?.realName || '未知用户' }}</span>
                                <span class="role">{{ getRoleName(userInfo?.role) }}</span>
                            </div>
                            <el-icon class="dropdown-icon"><component :is="icons.CaretBottom" /></el-icon>
                        </div>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item @click="handleProfile">
                                    <el-icon><component :is="icons.User" /></el-icon>
                                    个人信息
                                </el-dropdown-item>
                                <el-dropdown-item @click="() => {}">
                                    <el-icon><component :is="icons.Setting" /></el-icon>
                                    系统设置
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

            <el-main class="modern-main">
                <div class="page-container">
                    <transition name="page-fade" mode="out-in">
                        <router-view />
                    </transition>
                </div>
            </el-main>
        </el-container>
    </el-container>
</template>

<style lang="scss" scoped>
@import '@/styles/theme.scss';

// 性能优化
* {
    box-sizing: border-box;
}

// 启用硬件加速的元素
.modern-aside,
.modern-header,
.modern-main {
    transform: translateZ(0);
    backface-visibility: hidden;
    perspective: 1000px;
}

// CSS 变量定义
:root {
  --sidebar-width: 260px;
  --sidebar-collapsed-width: 80px;
  --header-height: 70px;
  --sidebar-bg: linear-gradient(180deg, #1e3a8a 0%, #1e40af 100%);
  --sidebar-bg-dark: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
  --menu-text-color: rgba(255, 255, 255, 0.85);
  --menu-text-hover: #ffffff;
  --menu-bg-hover: rgba(255, 255, 255, 0.1);
  --menu-bg-active: rgba(59, 130, 246, 0.3);
}

.dark-mode {
  --sidebar-bg: var(--sidebar-bg-dark);
  --menu-text-color: rgba(255, 255, 255, 0.7);
}

.layout-container {
    height: 100vh;
    width: 100%;
    background: var(--bg-light);
    transition: all 0.3s ease;

    &.dark-mode {
        background: var(--bg-dark);
        color: var(--text-white);
    }
}

// 侧边栏样式
.modern-aside {
    width: var(--sidebar-width) !important;
    background: var(--sidebar-bg);
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
    transition: width 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    position: relative;
    z-index: 1000;
    will-change: width;
    transform: translateZ(0); // 启用硬件加速

    &.collapsed {
        width: var(--sidebar-collapsed-width) !important;
    }

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: var(--sidebar-bg);
        z-index: -1;
    }
}

// Logo 容器
.logo-container {
    height: var(--header-height);
    display: flex;
    align-items: center;
    padding: 0 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    position: relative;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: rgba(255, 255, 255, 0.05);

        .logo-icon {
            transform: scale(1.05);
            background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
            box-shadow: 0 4px 15px rgba(103, 194, 58, 0.3);
        }
    }

    .logo-icon {
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
        border-radius: 16px;
        backdrop-filter: blur(10px);
        flex-shrink: 0;
        transition: all 0.3s ease;
        box-shadow: 0 2px 10px rgba(64, 158, 255, 0.2);
        position: relative;

        &::before {
            content: '';
            position: absolute;
            top: -2px;
            left: -2px;
            right: -2px;
            bottom: -2px;
            background: linear-gradient(135deg, #409eff, #67c23a, #e6a23c);
            border-radius: 18px;
            z-index: -1;
            opacity: 0;
            transition: opacity 0.3s ease;
        }

        &:hover::before {
            opacity: 0.3;
        }
    }

    .logo-text {
        margin-left: 16px;
        color: #ffffff;
        transition: all 0.3s ease;
        will-change: opacity, transform;

        h3 {
            margin: 0;
            font-size: 22px;
            font-weight: 700;
            line-height: 1.2;
            background: linear-gradient(135deg, #ffffff 0%, #67c23a 50%, #409eff 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            letter-spacing: 0.5px;
        }

        span {
            font-size: 13px;
            opacity: 0.9;
            display: block;
            margin-top: 3px;
            color: #e0e7ff;
            font-weight: 500;
            letter-spacing: 0.3px;
        }
    }
}

// 菜单样式
.modern-menu {
    border: none !important;
    background: transparent !important;

    :deep(.el-menu-item) {
        color: var(--menu-text-color);
        border-radius: 8px;
        margin: 4px 12px;
        padding: 0 16px;
        height: 48px;
        line-height: 48px;
        transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
        position: relative;
        will-change: background-color, transform;

        // 收起状态下的样式调整
        .modern-aside.collapsed & {
            margin: 4px 6px;
            padding: 0 10px;
            justify-content: center;
        }

        &:hover {
            background: var(--menu-bg-hover) !important;
            color: var(--menu-text-hover) !important;
            transform: translateX(4px);
        }

        &.is-active {
            background: var(--menu-bg-active) !important;
            color: #ffffff !important;
            font-weight: 500;

            &::before {
                content: '';
                position: absolute;
                left: 0;
                top: 50%;
                transform: translateY(-50%);
                width: 4px;
                height: 24px;
                background: #ffffff;
                border-radius: 2px;
            }
        }

        .el-icon {
            margin-right: 12px;
            font-size: 18px;
        }
    }

    :deep(.el-sub-menu) {
        .el-sub-menu__title {
            color: var(--menu-text-color);
            border-radius: 8px;
            margin: 4px 12px;
            padding: 0 16px;
            height: 48px;
            line-height: 48px;
            transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
            will-change: background-color, transform;

            // 收起状态下的样式调整
            .modern-aside.collapsed & {
                margin: 4px 6px;
                padding: 0 10px;
                justify-content: center;
            }

            &:hover {
                background: var(--menu-bg-hover) !important;
                color: var(--menu-text-hover) !important;
                transform: translateX(4px);
            }

            .el-icon {
                margin-right: 12px;
                font-size: 18px;
            }
        }

        .el-menu {
            background: rgba(255, 255, 255, 0.05) !important;
            margin: 0 12px;
            border-radius: 8px;

            .el-menu-item {
                margin: 2px 8px;
                padding-left: 48px;
                height: 40px;
                line-height: 40px;
                font-size: 14px;
            }
        }
    }
}

// 顶部导航栏
.modern-header {
    height: var(--header-height);
    background: #ffffff;
    border-bottom: 1px solid var(--border-light);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    position: relative;
    z-index: 999;

    .dark-mode & {
        background: var(--bg-dark);
        border-bottom-color: var(--border-dark);
        color: var(--text-white);
    }
}

.header-left {
    display: flex;
    align-items: center;
    flex: 0 0 auto;

    .toggle-btn {
        margin-right: 16px;
        background: var(--bg-light);
        border: 1px solid var(--border-light);
        color: var(--text-primary);
        transition: all 0.3s ease;

        &:hover {
            background: var(--primary-color);
            border-color: var(--primary-color);
            color: #ffffff;
            transform: scale(1.05);
        }
    }

    .breadcrumb-container {
        margin-left: 8px;
    }
}

.header-center {
    flex: 1;
    display: flex;
    justify-content: center;
    max-width: 500px;
    margin: 0 24px;

    .search-input {
        width: 100%;

        :deep(.el-input__wrapper) {
            border-radius: 24px;
            background: var(--bg-light);
            border: 1px solid var(--border-light);
            transition: all 0.3s ease;

            &:hover, &.is-focus {
                border-color: var(--primary-color);
                box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
            }
        }
    }
}

.header-right {
    display: flex;
    align-items: center;
    flex: 0 0 auto;
    gap: 12px;
}

// 功能按钮组
.action-buttons {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-right: 16px;

    .el-button {
        background: var(--bg-light);
        border: 1px solid var(--border-light);
        color: var(--text-primary);
        transition: all 0.3s ease;

        &:hover {
            background: var(--primary-color);
            border-color: var(--primary-color);
            color: #ffffff;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
        }
    }
}

// 通知下拉菜单
.notification-dropdown {
    width: 320px;
    max-height: 400px;

    .notification-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--border-light);
        font-weight: 500;
        color: var(--text-primary);
    }

    .notification-list {
        max-height: 300px;
        overflow-y: auto;

        .notification-item {
            padding: 12px 16px;
            border-bottom: 1px solid var(--border-light);
            cursor: pointer;
            transition: all 0.3s ease;

            &:hover {
                background: var(--bg-light);
            }

            &.unread {
                background: rgba(64, 158, 255, 0.05);
                border-left: 3px solid var(--primary-color);
            }

            .notification-content {
                h4 {
                    margin: 0 0 4px 0;
                    font-size: 14px;
                    font-weight: 500;
                    color: var(--text-primary);
                }

                p {
                    margin: 0 0 8px 0;
                    font-size: 13px;
                    color: var(--text-secondary);
                    line-height: 1.4;
                }

                .time {
                    font-size: 12px;
                    color: var(--text-light);
                }
            }
        }

        .no-notifications {
            padding: 40px 16px;
            text-align: center;
            color: var(--text-light);
            font-size: 14px;
        }
    }
}

// 用户信息
.user-profile {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    border-radius: 12px;
    background: var(--bg-light);
    border: 1px solid var(--border-light);
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: var(--primary-color);
        border-color: var(--primary-color);
        color: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);

        .user-details {
            .username, .role {
                color: #ffffff;
            }
        }

        .dropdown-icon {
            color: #ffffff;
        }
    }

    .user-details {
        margin: 0 12px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;

        .username {
            font-size: 14px;
            font-weight: 500;
            color: var(--text-primary);
            line-height: 1.2;
        }

        .role {
            font-size: 12px;
            color: var(--text-secondary);
            margin-top: 2px;
        }
    }

    .dropdown-icon {
        color: var(--text-light);
        transition: all 0.3s ease;
    }
}

// 主内容区域
.modern-main {
    background: var(--bg-light);
    padding: 24px;

    .dark-mode & {
        background: var(--bg-dark);
    }

    .page-container {
        max-width: 100%;
        margin: 0 auto;
    }
}

// 页面切换动画
.page-fade-enter-active,
.page-fade-leave-active {
    transition: all 0.3s ease;
}

.page-fade-enter-from {
    opacity: 0;
    transform: translateY(20px);
}

.page-fade-leave-to {
    opacity: 0;
    transform: translateY(-20px);
}

// 淡入动画 - 优化性能
.fade-enter-active {
    transition: opacity 0.15s ease-out;
}

.fade-leave-active {
    transition: opacity 0.1s ease-in;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

// 移动端遮罩层
.sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    transition: opacity 0.3s ease;
    backdrop-filter: blur(4px);
}

// 响应式设计
@media screen and (max-width: 768px) {
    .modern-aside {
        position: fixed;
        top: 0;
        left: 0;
        height: 100vh;
        z-index: 1001;
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform: translateX(-100%);
        width: 280px !important;

        &.show {
            transform: translateX(0);
        }
    }

    .modern-header {
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        z-index: 1000;
        padding: 0 16px;

        .header-center {
            display: none;
        }

        .action-buttons {
            margin-right: 8px;

            .el-button {
                padding: 8px;
            }
        }
    }

    .modern-main {
        margin-top: var(--header-height);
        padding: 16px;
    }

    .user-profile {
        .user-details {
            display: none;
        }
    }
}

@media screen and (max-width: 480px) {
    .modern-header {
        .header-left {
            .breadcrumb-container {
                display: none;
            }
        }

        .action-buttons {
            .el-button:not(:last-child) {
                display: none;
            }
        }
    }
}

// 下拉菜单项样式
:deep(.el-dropdown-menu__item) {
    display: flex;
    align-items: center;
    padding: 12px 16px;

    .el-icon {
        margin-right: 8px;
        font-size: 16px;
    }
}
</style>