import { createStore } from 'vuex'

// 从localStorage恢复用户信息
const initUserInfo = () => {
  const token = localStorage.getItem('token')
  const userRole = localStorage.getItem('userRole')
  const userId = localStorage.getItem('userId')

  if (token && userRole && userId) {
    const defaultName = userRole === 'admin' ? '管理员' : '护工'
    return {
      id: userId,
      token: token,
      role: userRole,
      realName: defaultName,
      username: userRole
    }
  }
  return null
}

export default createStore({
  state: {
    // 用户信息
    userInfo: initUserInfo(),
    // 权限信息
    permissions: {
      // 管理员权限 - 前台接待
      admin: [
        'elderly-manage',     // 老人管理
        'room-manage',        // 房间管理
        'staff-manage',       // 员工管理
        'fee-manage',         // 费用管理
        'system-settings'     // 系统设置
      ],
      // 护工权限 - 执行护理
      caregiver: [
        'daily-care',         // 日常护理
        'care-records',       // 护理记录
        'health-monitor',     // 健康监测
        'medication-records', // 用药记录
        'diet-records',       // 饮食记录
        'task-management'     // 任务管理
      ],
      // 护理主管权限 - 计划制定
      care_planner: [
        'care-planning',      // 护理方案制定
        'diet-planning',      // 膳食管理
        'care-templates',     // 方案模板
        'quality-monitor'     // 质量监督
      ],
      // 家属权限
      family: [
        'elderly-info',       // 老人信息查看
        'health-monitor',     // 健康监护
        'checkout-apply'      // 退住申请
      ]
    },
  },
  mutations: {
    // 设置用户信息
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo
    },
    // 设置权限信息
    SET_PERMISSIONS(state, permissions) {
      state.permissions = permissions
    },
    // 清除用户信息
    CLEAR_USER_INFO(state) {
      state.userInfo = null
      localStorage.removeItem('token')
      localStorage.removeItem('userRole')
    }
  },
  actions: {
    // 登录成功后调用
    loginSuccess({ commit }, userData) {
      // 存储token和角色到localStorage
      localStorage.setItem('token', userData.token)
      localStorage.setItem('userRole', userData.role)
      localStorage.setItem('userId', userData.id)
      
      // 根据角色设置默认名称
      const defaultName = userData.role === 'admin' ? '管理员' : '护工'
      
      // 存储完整的用户信息到vuex
      commit('SET_USER_INFO', {
        id: userData.id,
        token: userData.token,
        role: userData.role,
        realName: userData.realName || defaultName,
        username: userData.username
      })
    },
    // 退出登录时调用
    logout({ commit }) {
      localStorage.removeItem('token')
      commit('CLEAR_USER_INFO')
    }
  },
  getters: {
    // 获取用户信息
    userInfo: state => state.userInfo,
    // 判断是否登录
    isLoggedIn: state => !!state.userInfo,
    // 获取权限信息
    permissions: state => state.permissions
  }
}) 