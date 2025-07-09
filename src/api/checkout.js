import request from '@/utils/request'

// 提交退住申请
export const submitCheckoutApply = (data) => {
  return request({
    url: '/elderly/checkout/apply',
    method: 'post',
    data
  })
}

// 获取退住申请列表
export const getCheckoutList = (params) => {
  return request({
    url: '/elderly/checkout/list',
    method: 'get',
    params
  })
}

// 获取退住申请详情
export function getCheckoutDetail(applyId) {
  return request({
    url: `/elderly/checkout/${applyId}`,
    method: 'get'
  })
}

// 处理退住申请
export function handleCheckout(applyId, data) {
  return request({
    url: `/elderly/checkout/${applyId}/handle`,
    method: 'put',
    data
  })
}

// 审批通过
export function approveCheckout(id) {
  return request({
    url: `/checkout/approve/${id}`,
    method: 'post'
  })
}

// 审批拒绝
export function rejectCheckout(id) {
  return request({
    url: `/checkout/reject/${id}`,
    method: 'post'
  })
} 