//定制请求的实例

//导入axios  npm install axios
import axios from 'axios';


import { ElMessage } from 'element-plus'
//定义一个变量,记录公共的前缀  ,  baseURL
const baseURL = 'http://localhost:8080'
const instance = axios.create({
    baseURL,
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json'
    }
})

//添加请求拦截器
instance.interceptors.request.use(
    config => {
        // 从localStorage获取token
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`
        }
        return config
    },
    error => {
        return Promise.reject(error)
    }
)

//添加响应拦截器
instance.interceptors.response.use(
    response => {
        const res = response.data
            // 如果是登录接口，确保返回完整的用户信息
        if (response.config.url.includes('/staff/login') || response.config.url.includes('/user/login')) {
                console.log('登录响应:', res)
                let role = 'caregiver'
                let realName = '护工'
                
            if (response.config.url.includes('/user/login')) {
                role = 'family'
                realName = '家属'
            } else if (response.config.data && JSON.parse(response.config.data).username.includes('admin')) {
                    role = 'admin'
                    realName = '管理员'
                }
                
                return {
                code: res.code,
                message: res.message,
                    data: {
                        token: res.data,
                    role: role,
                    realName: realName,
                    username: JSON.parse(response.config.data).username
                    }
                }
            }
            return res
    },
    error => {
        console.error('请求错误:', error)
        let errorMessage = '请求失败'
        
        if (error.response) {
            switch (error.response.status) {
                case 400:
                    errorMessage = '请求参数错误'
                    break
                case 401:
                    errorMessage = '未授权，请重新登录'
                    // 可以在这里处理登录过期的情况
                    break
                case 403:
                    errorMessage = '拒绝访问'
                    break
                case 404:
                    errorMessage = '请求的资源不存在'
                    break
                case 500:
                    errorMessage = '服务器内部错误'
                    break
                default:
                    errorMessage = `请求失败: ${error.response.status}`
            }
        } else if (error.request) {
            errorMessage = '网络错误，请检查网络连接'
        }
        
        ElMessage.error(errorMessage)
        return Promise.reject(error)
    }
)

export default instance;