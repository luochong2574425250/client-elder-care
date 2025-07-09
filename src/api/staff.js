import request from '@/utils/request'

// 获取护工列表
export const getCaregiverList = (params) => {
    return request({
        url: '/staff/list',
        method: 'GET',
        params: {
            ...params,
            role: 'caregiver'  // 默认查询护工角色
        }
    })
}

// 分配护工
export const assignCaregiver = (data) => {
    return request({
        url: '/staff/assign',
        method: 'POST',
        data
    })
}

// 取消护工分配
export const cancelCaregiverAssignment = (data) => {
    return request({
        url: '/staff/assign/cancel',
        method: 'POST',
        data
    })
} 