import request from '@/utils/request'

// 检查身份证唯一性
export const checkIdCardUnique = (idCard) => {
  return request({
    url: '/elderly/check-idcard',
    method: 'post',
    data: { idCard }
  })
}

// 获取老人列表
export const getElderlyList = (params) => {
  return request({
    url: '/elderly/list',
    method: 'get',
    params: {
      pageNum: params.pageNum || 1,  // 设置默认值
      pageSize: params.pageSize || 999,  // 设置较大的值以获取所有数据
      ...params
    }
  })
}

// 获取老人详情
export const getElderlyDetail = (id) => {
  return request({
    url: `/elderly/detail`,
    method: 'GET',
    params: { id }
  })
}

// 获取房间列表
export const getRoomList = (params) => {
  return request({
    url: '/rooms',
    method: 'get',
    params
  })
}

// 提交入住登记
export function submitCheckIn(data) {
  return request({
    url: '/elderly/register',
    method: 'post',
    data: {
      name: data.name,
      gender: data.gender,
      age: data.age,
      idCard: data.idCard,
      phone: data.phone,
      emergencyContact: data.emergencyContact,
      emergencyPhone: data.emergencyPhone,
      healthStatus: data.healthNote, // 使用healthNote作为健康状况
      roomId: data.roomId,
      careLevel: data.careLevel,
      caregiverId: data.caregiverId // 添加护工ID
    }
  })
}

// 添加护理记录
export const addCareRecord = (data) => {
  return request({
    url: '/care/record/add',
    method: 'post',
    data
  })
}

// 提交退住申请
export function submitCheckout(data) {
  return request({
    url: '/elderly/checkout',
    method: 'post',
    data
  })
} 