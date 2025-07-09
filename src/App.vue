<script setup>
</script>

<template>
  <router-view />
</template>

<style>
:root {
  /* 定义主题色变量 */
  --primary-purple: #6366F1;     /* 主题紫色 */
  --sidebar-bg: #6366F1;         /* 侧边栏背景色 */
  --bg-white: #FFFFFF;           /* 背景白色 */
  --bg-gray: #F8F9FD;           /* 背景浅灰色 */
  --text-white: #FFFFFF;         /* 白色文字 */
  --text-primary: #333333;       /* 主要文字颜色 */
  --text-secondary: #666666;     /* 次要文字颜色 */
  --border-color: #EBEEF5;       /* 边框颜色 */
  --chart-purple: #8B5CF6;       /* 图表紫色 */
  --chart-blue: #3B82F6;         /* 图表蓝色 */
  --chart-green: #10B981;        /* 图表绿色 */
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  width: 100%;
  background-color: var(--bg-gray);
  background-image: 
    linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px),
    linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px);
  background-size: 20px 20px;
}

#app {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100%;
  color: var(--text-primary);
}

/* 卡片样式 */
.el-card {
  border: none !important;
  border-radius: 16px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05) !important;
}

.el-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
}

/* 按钮样式 */
.el-button {
  border-radius: 6px !important;
  transition: all 0.3s ease !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08) !important;
}

.el-button--primary {
  background: var(--primary-purple) !important;
  border-color: var(--primary-purple) !important;
  color: white !important;
  font-weight: 500 !important;
}

.el-button--primary:hover {
  opacity: 0.95;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.35) !important;
}

/* 侧边栏样式 */
.aside {
  width: 220px !important;
  background: var(--sidebar-bg) !important;
  box-shadow: 4px 0 10px rgba(0, 0, 0, 0.05);
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
  z-index: 1000;
  transition: all 0.3s ease;
}

.el-menu {
  border: none !important;
  background: transparent !important;
}

/* Logo区域样式 */
.logo {
  height: 60px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  color: var(--text-white);
  font-size: 20px;
  font-weight: 600;
}

/* 菜单项样式 */
.el-menu-item, 
.el-sub-menu__title {
  height: 50px !important;
  line-height: 50px !important;
  color: rgba(255, 255, 255, 0.8) !important;
  margin: 4px 16px;
  border-radius: 8px;
  font-size: 14px;
}

/* 菜单项悬停和激活状态 */
.el-menu-item:hover,
.el-menu-item.is-active,
.el-sub-menu__title:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  color: var(--text-white) !important;
}

.el-menu-item.is-active {
  background: rgba(255, 255, 255, 0.15) !important;
}

/* 子菜单样式 */
.el-sub-menu .el-menu {
  background: rgba(255, 255, 255, 0.05) !important;
}

.el-sub-menu .el-menu-item {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.7) !important;
  min-width: 160px;
  padding-left: 54px !important;
  margin: 4px 16px !important;
  border-radius: 8px !important;
}

.el-sub-menu .el-menu-item:hover,
.el-sub-menu .el-menu-item.is-active {
  background: rgba(255, 255, 255, 0.15) !important;
  color: var(--text-white) !important;
}

/* 子菜单标题样式 */
.el-sub-menu__title {
  color: rgba(255, 255, 255, 0.8) !important;
}

/* 展开箭头颜色 */
.el-sub-menu__icon-arrow {
  color: rgba(255, 255, 255, 0.8) !important;
}

/* 弹出的子菜单样式 */
.el-menu--popup {
  background: var(--sidebar-bg) !important;
  border-radius: 8px !important;
  padding: 4px !important;
}

.el-menu--popup .el-menu-item {
  color: rgba(255, 255, 255, 0.7) !important;
  border-radius: 4px !important;
}

.el-menu--popup .el-menu-item:hover,
.el-menu--popup .el-menu-item.is-active {
  background: rgba(255, 255, 255, 0.15) !important;
  color: var(--text-white) !important;
}

/* 图标样式 */
.el-menu-item .el-icon,
.el-sub-menu__title .el-icon {
  color: rgba(255, 255, 255, 0.8);
  margin-right: 12px;
  font-size: 18px;
}

.el-menu-item:hover .el-icon,
.el-menu-item.is-active .el-icon {
  color: var(--text-white);
}

/* 侧边栏折叠时的样式 */
.el-menu--collapse {
  width: 64px !important;
}

.el-menu--collapse .el-menu-item,
.el-menu--collapse .el-sub-menu__title {
  padding: 0 20px !important;
}

/* 输入框样式 */
.el-input__inner {
  border-radius: 6px !important;
  border: 1px solid rgba(0, 0, 0, 0.2) !important;
  padding: 0 16px !important;
  background: var(--bg-white) !important;
  height: 40px !important;
}

.el-input__inner:hover {
  border-color: rgba(24, 144, 255, 0.5) !important;
}

.el-input__inner:focus {
  border-color: var(--primary-purple) !important;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

/* 表格样式 */
.el-table {
  border-radius: 12px !important;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.08) !important;
  background: var(--bg-white) !important;
}

.el-table th {
  background: var(--bg-gray) !important;
  color: var(--text-primary) !important;
  font-weight: 500 !important;
}

.el-table td {
  border-bottom: 1px solid rgba(0, 0, 0, 0.06) !important;
}

/* 标题样式 */
h1, h2, h3, h4, h5 {
  color: var(--text-primary);
  font-weight: 500;
}

/* 强调色按钮 */
.el-button--warning {
  background: var(--primary-purple) !important;
  border-color: var(--primary-purple) !important;
  color: white !important;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-thumb {
  background: #BFC2C6;
  border-radius: 3px;
}

::-webkit-scrollbar-track {
  background: #F0F2F5;
}

/* 分割线样式 */
.el-divider {
  background-color: var(--border-color) !important;
}

/* 图标样式 */
.el-icon {
  color: #8C8C8C;
  transition: color 0.3s;
}

.el-menu-item:hover .el-icon,
.el-menu-item.is-active .el-icon {
  color: var(--primary-purple);
}

/* 主要内容区域 */
.el-main {
  margin-left: 220px;
  padding: 20px;
  min-height: 100vh;
  background-color: var(--bg-gray);
  transition: all 0.3s ease;
}

/* 图表卡片特殊样式 */
.chart-card {
  height: 280px;
  padding: 20px;
}

/* 数据展示卡片 */
.data-card {
  padding: 24px;
}

.data-card__title {
  font-size: 16px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.data-card__value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

/* 顶部导航栏 */
.navbar {
  height: 60px;
  background: var(--bg-white);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  padding: 0 20px;
  justify-content: space-between;
}

/* 头像样式 */
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  margin-left: 8px;
}

/* 布局容器样式 */
.el-container {
  height: 100vh;
}

/* 内容区域容器 */
.main-container {
  width: 100%;
  height: 100%;
}

/* 页面内容区域 */
.page-container {
  padding: 20px;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .aside {
    transform: translateX(-100%);
    width: 80% !important;
  }

  .aside.show {
    transform: translateX(0);
  }

  .el-main {
    margin-left: 0;
    padding: 10px;
  }

  .el-menu--collapse {
    width: 100% !important;
  }

  .el-menu--collapse .el-menu-item,
  .el-menu--collapse .el-sub-menu__title {
    padding: 0 20px !important;
  }

  .navbar {
    padding: 0 10px;
  }

  .header-left, .header-right {
    padding: 0 5px;
  }

  .toggle-sidebar {
    margin-right: 10px;
  }
}
</style>
