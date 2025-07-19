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
        redirect: (to) => {
            const token = localStorage.getItem('token')
            const userRole = localStorage.getItem('userRole')

            // 如果已登录，根据角色重定向到对应工作台
            if (token && userRole) {
                const roleRedirectMap = {
                    'admin': '/dashboard/admin/dashboard',
                    'care_supervisor': '/dashboard/supervisor',
                    'caregiver': '/dashboard/caregiver/dashboard',
                    'receptionist': '/dashboard/checkout/check-in'
                }
                return roleRedirectMap[userRole] || '/dashboard/admin/dashboard'
            }

            // 未登录则重定向到登录页
            return '/login'
        }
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
        path: '/test',
        name: 'NavigationTest',
        component: () => import('@/views/test/navigation.vue')
    },
    {
        path: '/elderly-profiles',
        name: 'ElderlyProfilesTest',
        component: () => import('@/views/test/elderly-profiles.vue')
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
                path: '',
                name: 'DashboardRedirect',  // 添加名称解决警告
                redirect: (to) => {
                    const userRole = localStorage.getItem('userRole')
                    const roleRedirectMap = {
                        'admin': '/dashboard/admin/dashboard',
                        'care_supervisor': '/dashboard/supervisor',
                        'caregiver': '/dashboard/caregiver/dashboard',
                        'receptionist': '/dashboard/checkout/check-in'
                    }
                    return roleRedirectMap[userRole] || '/dashboard/admin/dashboard'
                }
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
                    },
                    {
                        path: 'profile/:id',
                        name: 'ElderlyProfile',
                        component: () => import('@/views/elderly/profile/index.vue'),
                        meta: {
                            title: '老人档案',
                            requiresAuth: true,
                            roles: ['admin', 'caregiver']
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
                path: 'fee',  // 费用管理
                name: 'Fee',
                redirect: '/dashboard/fee/standards',
                meta: {
                    title: '费用管理',
                    icon: 'Money',
                    requiresAuth: true,
                    roles: ['admin']  // 只有管理员可以管理费用
                },
                children: [
                    {
                        path: 'standards',
                        name: 'FeeStandards',
                        component: () => import('@/views/fee/standards/index.vue'),
                        meta: {
                            title: '费用标准设置',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'bills',
                        name: 'FeeBills',
                        component: () => import('@/views/fee/bills/index.vue'),
                        meta: {
                            title: '账单管理',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'records',
                        name: 'FeeRecords',
                        component: () => import('@/views/fee/records/index.vue'),
                        meta: {
                            title: '收费记录',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'statistics',
                        name: 'FeeStatistics',
                        component: () => import('@/views/fee/statistics/index.vue'),
                        meta: {
                            title: '费用统计',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    }
                ]
            },
            {
                path: 'care-planning',  // 护理方案制定
                name: 'CarePlanning',
                redirect: '/dashboard/care-planning/create',
                meta: {
                    title: '护理方案制定',
                    icon: 'Notebook',
                    requiresAuth: true,
                    roles: ['care_supervisor', 'admin']  // 护理主管和管理员
                },
                children: [
                    {
                        path: 'create',
                        name: 'CarePlanningCreate',
                        component: () => import('@/views/care-planning/create/index.vue'),
                        meta: {
                            title: '护理方案制定',
                            requiresAuth: true,
                            roles: ['care_supervisor', 'admin']
                        }
                    },
                    {
                        path: 'templates',
                        name: 'CarePlanningTemplates',
                        component: () => import('@/views/care-planning/templates/index.vue'),
                        meta: {
                            title: '方案模板管理',
                            requiresAuth: true,
                            roles: ['care_supervisor', 'admin']
                        }
                    }
                ]
            },
            {
                path: 'diet-planning',  // 膳食管理
                name: 'DietPlanning',
                redirect: '/dashboard/diet-planning/menu',
                meta: {
                    title: '膳食管理',
                    icon: 'Food',
                    requiresAuth: true,
                    roles: ['care_supervisor', 'admin']  // 护理主管和管理员
                },
                children: [
                    {
                        path: 'menu',
                        name: 'DietPlanningMenu',
                        component: () => import('@/views/diet-planning/menu/index.vue'),
                        meta: {
                            title: '菜单管理',
                            requiresAuth: true,
                            roles: ['care_supervisor', 'admin']
                        }
                    },
                    {
                        path: 'nutrition',
                        name: 'DietPlanningNutrition',
                        component: () => import('@/views/diet-planning/nutrition/index.vue'),
                        meta: {
                            title: '营养分析',
                            requiresAuth: true,
                            roles: ['care_supervisor', 'admin']
                        }
                    }
                ]
            },
            {
                path: 'caregiver',  // 护工功能
                name: 'Caregiver',
                redirect: '/dashboard/caregiver/care-records',
                meta: {
                    title: '护工工作',
                    icon: 'UserFilled',
                    requiresAuth: true,
                    roles: ['caregiver', 'admin']  // 护工和管理员
                },
                children: [
                    {
                        path: 'care-records',
                        name: 'CaregiverCareRecords',
                        component: () => import('@/views/caregiver/care-records/index.vue'),
                        meta: {
                            title: '护理记录',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'tasks',
                        name: 'CaregiverTasks',
                        component: () => import('@/views/caregiver/tasks/index.vue'),
                        meta: {
                            title: '我的任务',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'handover',
                        name: 'CaregiverHandover',
                        component: () => import('@/views/caregiver/handover/index.vue'),
                        meta: {
                            title: '交班记录',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'dashboard',
                        name: 'CaregiverDashboard',
                        component: () => import('@/views/caregiver/dashboard/index.vue'),
                        meta: {
                            title: '护工工作台',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'quick-record',
                        name: 'CaregiverQuickRecord',
                        component: () => import('@/views/caregiver/quick-record/index.vue'),
                        meta: {
                            title: '快速记录',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'medication',
                        name: 'CaregiverMedication',
                        component: () => import('@/views/caregiver/medication/index.vue'),
                        meta: {
                            title: '用药记录',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'diet-records',
                        name: 'CaregiverDietRecords',
                        component: () => import('@/views/caregiver/diet-records/index.vue'),
                        meta: {
                            title: '饮食记录',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    },
                    {
                        path: 'my-elderly',
                        name: 'CaregiverMyElderly',
                        component: () => import('@/views/caregiver/my-elderly/index.vue'),
                        meta: {
                            title: '我负责的老人',
                            requiresAuth: true,
                            roles: ['caregiver', 'admin']
                        }
                    }
                ]
            },
            {
                path: 'supervisor',  // 护理主管专用
                name: 'Supervisor',
                meta: { title: '护理主管', requiresAuth: true, roles: ['care_supervisor', 'admin'] },
                children: [
                    {
                        path: '',
                        name: 'SupervisorDashboard',
                        component: () => import('@/views/supervisor/dashboard/index.vue'),
                        meta: {
                            title: '护理主管工作台',
                            requiresAuth: true,
                            roles: ['care_supervisor', 'admin']
                        }
                    }
                ]
            },
            {
                path: 'admin',  // 管理员专用
                name: 'Admin',
                meta: { title: '管理员', requiresAuth: true, roles: ['admin'] },
                children: [
                    {
                        path: 'dashboard',
                        name: 'AdminDashboard',
                        component: () => import('@/views/admin/dashboard/index.vue'),
                        meta: {
                            title: '管理员工作台',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'data-analysis',
                        name: 'AdminDataAnalysis',
                        component: () => import('@/views/admin/data-analysis/index.vue'),
                        meta: {
                            title: '数据分析中心',
                            requiresAuth: true,
                            roles: ['admin']
                        }
                    },
                    {
                        path: 'quick-access',
                        name: 'AdminQuickAccess',
                        component: () => import('@/views/admin/quick-access/index.vue'),
                        meta: {
                            title: '管理员快速入口',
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
    
    // 如果是访问登录页面且已登录，根据角色重定向到对应工作台
    if ((to.path === '/login' || to.path === '/loginfamily') && token && userRole) {
        console.log('已登录用户访问登录页，根据角色重定向')
        const roleRedirectMap = {
            'admin': '/dashboard/admin/dashboard',
            'care_supervisor': '/dashboard/supervisor',
            'caregiver': '/dashboard/caregiver/dashboard',
            'receptionist': '/dashboard/checkout/check-in'
        }
        const redirectPath = roleRedirectMap[userRole] || '/dashboard/admin/dashboard'
        console.log('重定向到:', redirectPath)
        next(redirectPath)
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
            ElMessage.error('没有访问权限，已重定向到您的工作台')

            // 重定向到用户有权限的工作台
            const roleRedirectMap = {
                'admin': '/dashboard/admin/dashboard',
                'care_supervisor': '/dashboard/supervisor',
                'caregiver': '/dashboard/caregiver/dashboard',
                'receptionist': '/dashboard/checkout/check-in'
            }
            const redirectPath = roleRedirectMap[userRole] || '/dashboard/admin/dashboard'
            next(redirectPath)
            return
        }
    }
    
    next()
})

//导出路由
export default router