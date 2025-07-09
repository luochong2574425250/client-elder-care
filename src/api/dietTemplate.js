import request from '@/utils/request'

// 创建饮食模板
export function createDietTemplate(data) {
  return request({
    url: '/api/diet-templates',
    method: 'post',
    data: {
      ...data,
      foodItems: JSON.stringify(data.foodItems) // 将食物列表转换为JSON字符串
    }
  })
}

// 更新饮食模板
export function updateDietTemplate(id, data) {
  return request({
    url: `/api/diet-templates/${id}`,
    method: 'put',
    data: {
      ...data,
      foodItems: JSON.stringify(data.foodItems) // 将食物列表转换为JSON字符串
    }
  })
}

// 删除饮食模板
export function deleteDietTemplate(id) {
  return request({
    url: `/api/diet-templates/${id}`,
    method: 'delete'
  })
}

// 获取模板详情
export function getDietTemplate(id) {
  return request({
    url: `/api/diet-templates/${id}`,
    method: 'get'
  }).then(res => {
    // 处理响应数据
    if (res.data) {
      res.data.foodItems = JSON.parse(res.data.foodItems) // 将JSON字符串转换为数组
    }
    return res
  })
}

// 根据餐次查询模板
export function getTemplatesByMealType(mealType) {
  return request({
    url: `/api/diet-templates/meal-type/${mealType}`,
    method: 'get'
  }).then(res => {
    // 处理响应数据
    if (res.data) {
      res.data = res.data.map(template => ({
        ...template,
        foodItems: JSON.parse(template.foodItems) // 将JSON字符串转换为数组
      }))
    }
    return res
  })
}

// 分页查询模板列表
export function getDietTemplates(params) {
  return request({
    url: '/api/diet-templates',
    method: 'get',
    params
  }).then(res => {
    // 处理响应数据
    if (res.data && res.data.list) {
      res.data.list = res.data.list.map(template => ({
        ...template,
        foodItems: JSON.parse(template.foodItems) // 将JSON字符串转换为数组
      }))
    }
    return res
  })
}

// 获取默认模板
export function getDefaultTemplate(mealType) {
  return request({
    url: `/api/diet-templates/default/${mealType}`,
    method: 'get'
  }).then(res => {
    // 处理响应数据
    if (res.data) {
      res.data.foodItems = JSON.parse(res.data.foodItems) // 将JSON字符串转换为数组
    }
    return res
  })
} 