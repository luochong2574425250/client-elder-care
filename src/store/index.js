import { createStore } from 'vuex'

export default createStore({
  state: {
    // 用户信息
    userInfo: null,
    // 权限信息
    permissions: {
      // 护工权限
      caregiver: [
        'daily-care',      // 日常护理
        'care-records',    // 护理记录
        'elderly-info',    // 老人信息查看
        'health-monitor'   // 健康监护
      ],
      // 家属权限
      family: [
        'elderly-info',    // 老人信息查看
        'health-monitor',  // 健康监护
        'checkout-apply'   // 退住申请
      ],
      // 管理员权限
      admin: [
        'all'  // 所有权限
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