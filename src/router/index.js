import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

//导入组件
import loginVue from '@/views/Login.vue'
import loginFamilyVue from '@/views/LoginFamily.vue'
import LayoutVue from '@/views/Layout.vue'
import FamilyLayoutVue from '@/views/family/FamilyLayout.vue'

//定义路由关系
const routes = [
    {
        path: '/',
        redirect: '/login'
    },
    {
        path: '/login',
        name: 'Login',
        component: loginVue
    },
    {
        path: '/loginfamily',
        name: 'LoginFamily',
        component: loginFamilyVue
    },
    {
        path: '/family',
        name: 'FamilyLayout',
        component: FamilyLayoutVue,
        meta: { requiresAuth: true, roles: ['family'] },
        children: [
            {
                path: 'dashboard',
                name: 'FamilyDashboard',
                component: () => import('@/views/family/FamilyDashboard.vue'),
                meta: { title: '工作台', requiresAuth: true, roles: ['family'] }
            },
            {
                path: 'elderly',
                name: 'FamilyElderly',
                component: () => import('@/views/family/FamilyDashboard.vue'), // 暂时使用相同组件
                meta: { title: '老人信息', requiresAuth: true, roles: ['family'] }
            },
            {
                path: 'health',
                name: 'FamilyHealth',
                component: () => import('@/views/family/FamilyDashboard.vue'), // 暂时使用相同组件
                meta: { title: '健康监护', requiresAuth: true, roles: ['family'] }
            },
            {
                path: 'checkout',
                name: 'FamilyCheckout',
                component: () => import('@/views/checkout/apply.vue'),
                meta: { title: '退住申请', requiresAuth: true, roles: ['family'] }
            }
        ]
    },
    {
        path: '/dashboard',
        name: 'Layout',
        component: LayoutVue,
        children: [
            {
                path: '',  // 工作台
                name: 'Dashboard',
                component: () => import('@/views/dashboard/index.vue'),
                meta: { title: '工作台', requiresAuth: true }
            },
            {
                path: 'elderly',  // 添加老人管理父路由
                name: 'Elderly',
                meta: { title: '老人管理', requiresAuth: true },
                children: [
                    {
                        path: 'manage',
                        name: 'ElderlyManage',
                        component: () => import('@/views/elderly/manage/index.vue'),
                        meta: { 
                            title: '在住管理', 
                            requiresAuth: true 
                        }
                    }
                ]
            },
            {
                path: 'checkout',
                name: 'Checkout',
                redirect: '/dashboard/checkout/apply',
                meta: { title: '退住管理', icon: 'House', requiresAuth: true, roles: ['admin', 'family'] },
                children: [
                    {
                        path: 'check-in',
                        name: 'ElderlyCheckIn',
                        component: () => import('@/views/elderly/check-in/index.vue'),
                        meta: { 
                            title: '入住登记', 
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'apply',
                        name: 'CheckoutApply',
                        component: () => import('@/views/checkout/apply.vue'),
                        meta: { title: '退住申请', icon: 'House', requiresAuth: true, roles: ['admin', 'family'] }
                    },
                    {
                        path: 'list',
                        name: 'CheckoutList',
                        component: () => import('@/views/checkout/list.vue'),
                        meta: { title: '申请列表', icon: 'House', requiresAuth: true, roles: ['admin'] }
                    },
                    {
                        path: 'handle/:id',
                        name: 'CheckoutHandle',
                        component: () => import('@/views/checkout/handle/index.vue'),
                        meta: {
                            title: '退住审批',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    }
                ]
            },
            {
                path: 'care',  // 护理管理
                name: 'Care',
                meta: { requiresAuth: true },
                children: [
                    {
                        path: 'daily',
                        name: 'DailyCare',
                        component: () => import('@/views/care/daily/index.vue'),
                        meta: { 
                            title: '日常护理', 
                            icon: 'FirstAidKit', 
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'special',
                        name: 'SpecialCare',
                        component: () => import('@/views/care/special/index.vue'),
                        meta: { 
                            title: '特殊护理', 
                            icon: 'FirstAidKit', 
                            requiresAuth: true 
                        }
                    },
                    {
                        path: 'records',
                        name: 'CareRecords',
                        component: () => import('@/views/care/records/index.vue'),
                        meta: { 
                            title: '护理记录', 
                            icon: 'Document', 
                            requiresAuth: true 
                        }
                    },
                    {
                        path: 'daily-record',
                        name: 'DailyRecord',
                        component: () => import('@/views/dailyRecord/index.vue'),
                        meta: { 
                            title: '日常记录管理', 
                            icon: 'Document', 
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    }
                ]
            },
            {
                path: 'health',  // 健康监护
                name: 'Health',
                meta: { title: '健康监护', requiresAuth: true },
                children: [
                    {
                        path: 'monitor',
                        name: 'HealthMonitor',
                        component: () => import('@/views/health/monitor/index.vue'),
                        meta: { 
                            title: '体征监测', 
                            icon: 'FirstAidKit', 
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'records',
                        name: 'HealthRecords',
                        component: () => import('@/views/health/records/index.vue'),
                        meta: { 
                            title: '健康检测记录', 
                            icon: 'FirstAidKit', 
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    }
                ]
            },
            {
                path: 'caregiver',  // 护工管理
                name: 'Caregiver',
                redirect: '/dashboard/caregiver/info',
                meta: { 
                    title: '护工管理', 
                    requiresAuth: true,
                    roles: ['admin']  // 只有管理员可以管理护工
                },
                children: [
                    {
                        path: 'info',
                        name: 'CaregiverInfo',
                        component: () => import('@/views/caregiver/info/index.vue'),
                        meta: { 
                            title: '护工信息', 
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'assignment',
                        name: 'CaregiverAssignment',
                        component: () => import('@/views/caregiver/assignment/index.vue'),
                        meta: { 
                            title: '护工分配', 
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    }
                ]
            },
            {
                path: 'room',  // 房间管理
                name: 'Room',
                redirect: '/dashboard/room/list',
                meta: { title: '房间管理', icon: 'House', requiresAuth: true },
                children: [
                    {
                        path: 'list',
                        name: 'RoomList',
                        component: () => import('@/views/room/list/index.vue'),
                        meta: { title: '房间列表', icon: 'House', requiresAuth: true }
                    },
                    {
                        path: 'maintenance',
                        name: 'RoomMaintenance',
                        component: () => import('@/views/room/maintenance/index.vue'),
                        meta: { title: '设施维护', icon: 'House', requiresAuth: true }
                    }
                ]
            },
            {
                path: 'diet-records',
                name: 'DietRecords',
                component: () => import('@/views/dietRecord/index.vue'),
                meta: {
                    title: '饮食记录管理',
                    icon: 'Food',
                    requiresAuth: true,
                    roles: ['caregiver', 'admin']
                }
            },
            {
                path: 'health-records',
                name: 'HealthRecordsPage',
                component: () => import('@/views/healthRecord/index.vue'),
                meta: {
                    title: '健康记录管理',
                    icon: 'FirstAidKit',
                    requiresAuth: true,
                    roles: ['caregiver', 'admin']
                }
            }
        ]
    }
]

//创建路由器
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: routes
})

// 添加全局前置守卫
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')
    const userRole = localStorage.getItem('userRole')
    
    console.log('路由守卫 - 当前路径:', to.path)
    console.log('路由守卫 - 用户角色:', userRole)
    console.log('路由守卫 - 是否有token:', !!token)
    
    // 如果是访问登录页面且已登录，重定向到工作台
    if ((to.path === '/login' || to.path === '/loginfamily') && token && userRole) {
        console.log('已登录用户访问登录页，重定向到仪表板')
        next('/dashboard')
        return
    }
    
    // 检查是否需要登录权限
    if (to.matched.some(record => record.meta.requiresAuth)) {
        // 如果没有token或身份未知，重定向到登录页
        if (!token || !userRole) {
            console.log('需要登录但未登录或身份未知，重定向到登录页')
            next({
                path: '/login',
                query: { redirect: to.fullPath }
            })
            return
        }
        
        // 检查角色权限
        if (to.meta.roles && !to.meta.roles.includes(userRole)) {
            console.log('权限不足，当前角色:', userRole, '所需角色:', to.meta.roles)
            ElMessage.error('没有访问权限')
            next(false)
            return
        }
    }
    
    next()
})

//导出路由
export default router