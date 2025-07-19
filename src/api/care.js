import request from '@/utils/request'

// 获取日常护理任务列表
export const getDailyCareList = (params) => {
  return request({
    url: '/nurse/tasks',
    method: 'get',
    params: {
      pageNum: params.page || 1,
      pageSize: params.size || 10,
      careType: 1,  // 固定为日常护理类型
      ...params
    }
  })
}

// 更新护理状态
export const updateCareStatus = (data) => {
  return request({
    url: `/nurse/tasks/${data.elderlyId}/status`,
    method: 'put',
    data
  })
}

// 获取护理历史记录
export const getCareHistory = (elderlyId) => {
  return request({
    url: '/nurse/records',
    method: 'get',
    params: { elderlyId }
  })
}

// 获取特殊护理任务列表
export const getSpecialCareList = (params) => {
  return request({
    url: '/nurse/tasks',
    method: 'get',
    params: {
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      careType: params.careType || 2,  // 默认为医疗护理
      ...params
    }
  })
}

// 添加特殊护理任务
export const addSpecialCare = (data) => {
  return request({
    url: '/nurse/special-care/add',
    method: 'post',
    data
  })
}

// 更新特殊护理状态
export const updateSpecialCareStatus = (data) => {
  return request({
    url: `/nurse/special-care/${data.taskId}/status`,
    method: 'put',
    data
  })
}

// 获取特殊护理详情
export const getSpecialCareDetail = (taskId) => {
  return request({
    url: `/nurse/special-care/${taskId}`,
    method: 'get'
  })
}

// 获取护理记录列表
export const getCareRecords = (params) => {
  return request({
    url: '/nurse/records',
    method: 'get',
    params
  })
}

// 获取护理记录详情
export const getCareRecordDetail = (recordId) => {
  return request({
    url: `/nurse/records/${recordId}`,
    method: 'get'
  })
}

// 导出护理记录
export const exportCareRecords = (params) => {
  return request({
    url: '/nurse/records/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

// 删除护理任务
export const deleteCareTask = (taskId) => {
  return request({
    url: `/nurse/tasks/${taskId}`,
    method: 'delete'
  })
}

// 删除特殊护理任务
export const deleteSpecialCareTask = (taskId) => {
  return request({
    url: `/nurse/special-care/${taskId}`,
    method: 'delete'
  })
}

// 添加护理记录
export const addCareRecord = (data) => {
  return request({
    url: '/nurse/records',
    method: 'post',
    data
  })
}

// 获取老人选项列表
export const getElderlyOptions = () => {
  return request({
    url: '/elderly/options',
    method: 'get'
  })
}