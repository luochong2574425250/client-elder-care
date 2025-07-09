import request from '@/utils/request'

// 获取入住率统计数据
export const getOccupancyStats = () => {
  return request({
    url: '/dashboard/occupancy-stats',
    method: 'get'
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

// 获取老人列表
export const getElderlyList = (params) => {
  return request({
    url: '/elderly/list',
    method: 'get',
    params
  })
} 