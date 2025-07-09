import request from '@/utils/request'

// 获取今日健康检测列表
export function getElderHealthCheckList(params) {
  return request({
    url: '/elderly/health-check/list',
    method: 'get',
    params
  })
}

// 提交健康检测记录
export function submitHealthCheck(data) {
  return request({
    url: '/elderly/health-check/submit',
    method: 'post',
    data
  })
}

// 获取健康检测历史记录
export function getHealthCheckHistory(params) {
  return request({
    url: '/elderly/health-check/history',
    method: 'get',
    params
  })
} 