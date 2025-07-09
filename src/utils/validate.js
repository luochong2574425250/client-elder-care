// 身份证验证
export const validateIdCard = (rule, value, callback) => {
  // 实现身份证验证逻辑
  if (!value) {
    callback(new Error('请输入身份证号'))
    return
  }

  const idCardRegex = /^\d{17}[\dXx]$/
  if (!idCardRegex.test(value)) {
    callback(new Error('请输入正确的18位身份证号'))
    return
  }

  callback()
}

// 解析身份证信息
export const parseIdCard = (idCard) => {
  if (!idCard || idCard.length !== 18) {
    throw new Error('身份证号格式不正确')
  }

  // 提取出生日期
  const year = parseInt(idCard.substring(6, 10))
  const month = parseInt(idCard.substring(10, 12))
  const day = parseInt(idCard.substring(12, 14))

  // 计算年龄
  const today = new Date()
  const birthDate = new Date(year, month - 1, day)
  let age = today.getFullYear() - year

  if (today.getMonth() < month - 1 || (today.getMonth() === month - 1 && today.getDate() < day)) {
    age--
  }

  // 提取性别（倒数第二位，奇数为男，偶数为女）
  const genderCode = parseInt(idCard.substring(16, 17))
  const gender = genderCode % 2 === 1 ? 1 : 0 // 1: 男, 0: 女

  return {
    age,
    gender,
    birthDate: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
  }
}

// 手机号格式化
export const formatPhone = (value) => {
  // 实现手机号格式化逻辑
  if (!value) return ''

  // 只保留数字
  const numbers = value.replace(/\D/g, '')

  // 限制长度为11位
  return numbers.slice(0, 11)
}