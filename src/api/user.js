//导入request.js请求工具
import request from '@/utils/request'

// 员工注册接口
export const userRegisterService = (registerData) => {
    return request({
        url: '/staff/register',
        method: 'POST',
        data: registerData
    })
}

// 员工登录接口
export const userLoginService = (loginData) => {
    return request({
        url: '/staff/login',
        method: 'POST',
        data: loginData
    })
}

// 家属登录接口
export const familyLoginService = (loginData) => {
    return request({
        url: '/user/login',
        method: 'POST',
        data: loginData
    })
}