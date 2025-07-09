<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessageBox } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const router = useRouter()
const store = useStore()

// 控制侧边栏折叠状态
const isCollapse = ref(false)
const showSidebar = ref(true)

// 获取当前激活的菜单
const activeMenu = computed(() => {
    return router.currentRoute.value.path
})

// 处理菜单选择
const handleSelect = (index) => {
    router.push(index)
}

// 处理退出登录
const handleLogout = () => {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        store.dispatch('logout')
        router.push('/loginfamily')
    })
}

// 获取用户信息
const userInfo = computed(() => store.getters.userInfo)
</script>

<template>
    <el-container class="layout-container">
        <el-aside class="aside" :class="{ 'show': showSidebar }">
            <div class="logo">
                <span class="project-name">康乐家</span>
            </div>
            <el-menu
                :default-active="activeMenu"
                class="el-menu-vertical"
                :collapse="isCollapse"
                background-color="#304156"
                text-color="#fff"
                active-text-color="#409EFF"
                @select="handleSelect"
            >
                <!-- 工作台 -->
                <el-menu-item index="/family/dashboard">
                    <el-icon><component :is="ElementPlusIconsVue.DataLine" /></el-icon>
                    <span>工作台</span>
                </el-menu-item>

                <!-- 老人信息 -->
                <el-menu-item index="/family/elderly">
                    <el-icon><component :is="ElementPlusIconsVue.User" /></el-icon>
                    <span>老人信息</span>
                </el-menu-item>

                <!-- 健康监护 -->
                <el-menu-item index="/family/health">
                    <el-icon><component :is="ElementPlusIconsVue.FirstAidKit" /></el-icon>
                    <span>健康监护</span>
                </el-menu-item>

                <!-- 退住申请 -->
                <el-menu-item index="/family/checkout">
                    <el-icon><component :is="ElementPlusIconsVue.SwitchButton" /></el-icon>
                    <span>退住申请</span>
                </el-menu-item>
            </el-menu>
        </el-aside>
        
        <el-container>
            <el-header class="navbar">
                <div class="header-left">
                    <el-icon class="toggle-sidebar" @click="isCollapse = !isCollapse">
                        <component :is="isCollapse ? ElementPlusIconsVue.Expand : ElementPlusIconsVue.Fold" />
                    </el-icon>
                </div>
                <div class="header-right">
                    <el-dropdown @command="handleLogout">
                        <span class="user-info">
                            {{ userInfo?.realName || '家属' }}
                            <el-icon><component :is="ElementPlusIconsVue.ArrowDown" /></el-icon>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </div>
            </el-header>
            
            <el-main>
                <router-view></router-view>
            </el-main>
        </el-container>
    </el-container>
</template>

<style scoped>
.layout-container {
    height: 100vh;
}

.aside {
    background-color: #304156;
    transition: width 0.3s;
    width: 200px !important;
}

.aside.show {
    width: 200px !important;
}

.logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 20px;
    font-weight: bold;
}

.navbar {
    background-color: #fff;
    border-bottom: 1px solid #dcdfe6;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
}

.header-left {
    display: flex;
    align-items: center;
}

.toggle-sidebar {
    font-size: 20px;
    cursor: pointer;
    margin-right: 20px;
}

.header-right {
    display: flex;
    align-items: center;
}

.user-info {
    display: flex;
    align-items: center;
    cursor: pointer;
    color: #606266;
}

.el-menu-vertical:not(.el-menu--collapse) {
    width: 200px;
}

.el-menu {
    border-right: none;
}
</style> 