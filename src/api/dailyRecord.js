import request from '@/utils/request'

// 创建日常记录
export function createDailyRecord(data) {
  return request({
    url: '/api/daily-records',
    method: 'post',
    data
  })
}

// 根据日期查询日常记录
export function getDailyRecords(date) {
  return request({
    url: `/api/daily-records/date/${date}`,
    method: 'get'
  })
}

// 获取饮食记录
export function getDietRecords(dailyRecordId) {
  return request({
    url: `/api/daily-records/${dailyRecordId}/diet-records`,
    method: 'get'
  })
}

// 获取健康检测记录
export function getHealthCheckRecords(params) {
  return request({
    url: '/elderly/health-check/list',
    method: 'get',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      status: params.status || null,
      roomId: params.roomId || null,
      name: params.name || null
    }
  })
}

// 获取老人列表
export function getElders(params) {
  return request({
    url: '/elderly/list',
    method: 'get',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      name: params.name || '',
      roomId: params.roomId || null,
      careLevel: params.careLevel || null,
      status: params.status || null
    }
  })
}

// 获取食物选项
export function getFoodOptions(mealType) {
  return request({
    url: `/api/diet-templates/meal-type/${mealType}`,
    method: 'get'
  })
}

// 根据老人ID查询日常记录
export function getDailyRecordsByElderlyId(elderlyId) {
  return request({
    url: `/api/daily-records/elderly/${elderlyId}`,
    method: 'get'
  })
}

// 更新日常记录状态
export function updateDailyRecordStatus(recordId, status) {
  return request({
    url: `/api/daily-records/${recordId}/status`,
    method: 'put',
    params: { status }
  })
}

// 创建饮食记录
export function createDietRecord(recordId, data) {
  return request({
    url: `/api/daily-records/${recordId}/diet-records`,
    method: 'post',
    data
  })
}

// 更新饮食记录
export function updateDietRecord(dietRecordId, data) {
  return request({
    url: `/api/daily-records/diet-records/${dietRecordId}`,
    method: 'put',
    data
  })
}

// 删除饮食记录
export function deleteDietRecord(dietRecordId) {
  return request({
    url: `/api/daily-records/diet-records/${dietRecordId}`,
    method: 'delete'
  })
} 