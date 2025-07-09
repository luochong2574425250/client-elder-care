import request from '@/utils/request'

// 创建饮食记录
export function createDietRecord(dailyRecordId, data) {
  return request({
    url: `/api/daily-records/${dailyRecordId}/diet-records`,
    method: 'post',
    data: {
      ...data,
      foodItems: JSON.stringify(data.foodItems), // 将食物列表转换为JSON字符串
      appetite: data.appetite === '良好' ? 3 : data.appetite === '一般' ? 2 : 1 // 转换食欲值为数字
    }
  })
}

// 获取饮食记录
export function getDietRecords(dailyRecordId, params) {
  return request({
    url: `/api/daily-records/${dailyRecordId}/diet-records`,
    method: 'get',
    params
  }).then(res => {
    // 处理响应数据
    if (res.data && res.data.list) {
      res.data.list = res.data.list.map(record => ({
        ...record,
        foodItems: JSON.parse(record.foodItems), // 将JSON字符串转换为数组
        appetite: record.appetite === 3 ? '良好' : record.appetite === 2 ? '一般' : '较差' // 转换食欲值为文本
      }))
    }
    return res
  })
}

// 更新饮食记录
export function updateDietRecord(id, data) {
  return request({
    url: `/api/daily-records/diet-records/${id}`,
    method: 'put',
    data: {
      ...data,
      foodItems: JSON.stringify(data.foodItems), // 将食物列表转换为JSON字符串
      appetite: data.appetite === '良好' ? 3 : data.appetite === '一般' ? 2 : 1 // 转换食欲值为数字
    }
  })
}

// 删除饮食记录
export function deleteDietRecord(id) {
  return request({
    url: `/api/daily-records/diet-records/${id}`,
    method: 'delete'
  })
}

// 批量创建饮食记录
export function batchCreateDietRecords(data) {
  return request({
    url: '/api/diet-records/batch',
    method: 'post',
    data: {
      ...data,
      records: data.records.map(record => ({
        ...record,
        foodItems: JSON.stringify(record.foodItems), // 将食物列表转换为JSON字符串
        appetite: record.appetite === '良好' ? 3 : record.appetite === '一般' ? 2 : 1 // 转换食欲值为数字
      }))
    }
  })
} 