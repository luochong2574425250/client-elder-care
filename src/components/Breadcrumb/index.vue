<template>
  <div class="modern-breadcrumb">
    <el-breadcrumb separator="/" class="breadcrumb-nav">
      <el-breadcrumb-item class="breadcrumb-home">
        <el-icon class="home-icon"><House /></el-icon>
        <router-link to="/dashboard" class="home-link">工作台</router-link>
      </el-breadcrumb-item>
      <el-breadcrumb-item
        v-for="(item, index) in breadcrumbs"
        :key="index"
        :class="{ 'breadcrumb-current': index === breadcrumbs.length - 1 }"
      >
        <router-link
          v-if="index < breadcrumbs.length - 1 && item.path"
          :to="item.path"
          class="breadcrumb-link"
        >
          {{ getBreadcrumbTitle(item) }}
        </router-link>
        <span v-else class="breadcrumb-current-text">
          {{ getBreadcrumbTitle(item) }}
        </span>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { House } from '@element-plus/icons-vue'

const route = useRoute()
const breadcrumbs = ref([])

// 路由标题映射
const routeTitleMap = {
  '/dashboard': '工作台',
  '/dashboard/elderly': '老人管理',
  '/dashboard/elderly/manage': '在住管理',
  '/dashboard/checkout': '入住管理',
  '/dashboard/checkout/check-in': '入住登记',
  '/dashboard/checkout/apply': '退住申请',
  '/dashboard/checkout/list': '申请列表',
  '/dashboard/care': '护理服务',
  '/dashboard/care/special': '特殊护理',
  '/dashboard/care/daily-record': '日常记录管理',
  '/dashboard/diet-records': '饮食记录管理',
  '/dashboard/health-records': '健康记录管理',
  '/dashboard/room': '房间管理',
  '/dashboard/room/list': '房间列表',
  '/dashboard/room/maintenance': '设施维护',
  '/dashboard/caregiver': '护工管理',
  '/dashboard/caregiver/info': '护工信息',
  '/dashboard/caregiver/assignment': '护工分配'
}

// 获取面包屑标题
const getBreadcrumbTitle = (item) => {
  return routeTitleMap[item.path] || item.meta?.title || '未知页面'
}

// 生成面包屑数据
const generateBreadcrumbs = () => {
  const pathArray = route.path.split('/').filter(Boolean)
  const breadcrumbList = []

  let currentPath = ''
  pathArray.forEach((segment, index) => {
    currentPath += `/${segment}`

    // 跳过根路径
    if (currentPath === '/dashboard' && index === 0) {
      return
    }

    breadcrumbList.push({
      path: currentPath,
      meta: { title: routeTitleMap[currentPath] || segment }
    })
  })

  breadcrumbs.value = breadcrumbList
}

// 监听路由变化更新面包屑
watch(
  () => route.path,
  () => {
    generateBreadcrumbs()
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';

.modern-breadcrumb {
  display: flex;
  align-items: center;

  .breadcrumb-nav {
    :deep(.el-breadcrumb__item) {
      .el-breadcrumb__inner {
        color: var(--text-secondary);
        font-weight: 400;
        transition: all 0.3s ease;

        &:hover {
          color: var(--primary-color);
        }
      }

      .el-breadcrumb__separator {
        color: var(--text-light);
        margin: 0 8px;
      }

      &:last-child {
        .el-breadcrumb__inner {
          color: var(--text-primary);
          font-weight: 500;
        }
      }
    }
  }

  .breadcrumb-home {
    .home-icon {
      font-size: 16px;
      margin-right: 4px;
      color: var(--primary-color);
    }

    .home-link {
      color: var(--text-secondary);
      text-decoration: none;
      display: flex;
      align-items: center;
      transition: all 0.3s ease;

      &:hover {
        color: var(--primary-color);
      }
    }
  }

  .breadcrumb-link {
    color: var(--text-secondary);
    text-decoration: none;
    transition: all 0.3s ease;

    &:hover {
      color: var(--primary-color);
    }
  }

  .breadcrumb-current-text {
    color: var(--text-primary);
    font-weight: 500;
  }
}

// 深色模式适配
.dark-mode {
  .modern-breadcrumb {
    .breadcrumb-nav {
      :deep(.el-breadcrumb__item) {
        .el-breadcrumb__inner {
          color: var(--text-white);

          &:hover {
            color: var(--primary-light);
          }
        }

        &:last-child {
          .el-breadcrumb__inner {
            color: var(--text-white);
          }
        }
      }
    }

    .breadcrumb-link {
      color: var(--text-white);

      &:hover {
        color: var(--primary-light);
      }
    }

    .breadcrumb-current-text {
      color: var(--text-white);
    }
  }
}
</style>