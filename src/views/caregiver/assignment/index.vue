<template>
  <div class="assignment-container">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索护工或老人..."
        class="search-input"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 主要内容区 -->
    <div class="main-content">
      <!-- 左侧护工列表 -->
      <div class="caregiver-list">
        <div class="section-title">
          <h3>护工列表</h3>
          <span class="count">共 {{ caregivers.length }} 人</span>
        </div>
        <div class="list-container">
          <el-card 
            v-for="caregiver in filteredCaregivers" 
            :key="caregiver.id"
            class="caregiver-card"
            :class="{ 'selected': selectedCaregiver?.id === caregiver.id }"
            @click="selectCaregiver(caregiver)"
          >
            <div class="card-content">
              <el-avatar :size="40" :src="caregiver.avatar" />
              <div class="info">
                <div class="name">{{ caregiver.name }}</div>
                <div class="details">
                  <span>工号：{{ caregiver.employeeId }}</span>
                  <span>已分配：{{ caregiver.assignedCount }}/{{ caregiver.maxAssignments }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 右侧老人列表 -->
      <div class="elderly-list">
        <div class="section-title">
          <h3>老人列表</h3>
          <span class="count">共 {{ elderlyList.length }} 人</span>
        </div>
        <div class="list-container">
          <el-card 
            v-for="elderly in filteredElderly" 
            :key="elderly.id"
            class="elderly-card"
            :class="{ 'assigned': elderly.caregiverId }"
          >
            <div class="card-content">
              <el-avatar :size="40" :src="elderly.avatar" />
              <div class="info">
                <div class="name">{{ elderly.name }}</div>
                <div class="details">
                  <span>年龄：{{ elderly.age }}岁</span>
                  <span>性别：{{ elderly.gender === 0 ? '女' : '男' }}</span>
                </div>
                <div class="caregiver" v-if="elderly.caregiverId">
                  当前护工：{{ getCaregiverName(elderly.caregiverId) }}
                </div>
              </div>
              <div class="actions">
                <el-button 
                  v-if="!elderly.caregiverId && selectedCaregiver"
                  type="primary" 
                  size="small"
                  @click="assignCaregiver(elderly)"
                >
                  分配
                </el-button>
                <el-button 
                  v-if="elderly.caregiverId"
                  type="danger" 
                  size="small"
                  @click="cancelAssignment(elderly)"
                >
                  取消分配
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索关键词
const searchKeyword = ref('')

// 护工数据
const caregivers = ref([
  {
    id: 1,
    name: '张三',
    employeeId: 'CG001',
    avatar: '',
    assignedCount: 2,
    maxAssignments: 5
  },
  {
    id: 2,
    name: '李四',
    employeeId: 'CG002',
    avatar: '',
    assignedCount: 1,
    maxAssignments: 5
  }
])

// 老人数据
const elderlyList = ref([
  {
    id: 1,
    name: '王老太',
    age: 75,
    gender: 0,
    avatar: '',
    caregiverId: 1
  },
  {
    id: 2,
    name: '李大爷',
    age: 80,
    gender: 1,
    avatar: '',
    caregiverId: null
  }
])

// 选中的护工
const selectedCaregiver = ref(null)

// 过滤后的护工列表
const filteredCaregivers = computed(() => {
  if (!searchKeyword.value) return caregivers.value
  const keyword = searchKeyword.value.toLowerCase()
  return caregivers.value.filter(caregiver => 
    caregiver.name.toLowerCase().includes(keyword) ||
    caregiver.employeeId.toLowerCase().includes(keyword)
  )
})

// 过滤后的老人列表
const filteredElderly = computed(() => {
  if (!searchKeyword.value) return elderlyList.value
  const keyword = searchKeyword.value.toLowerCase()
  return elderlyList.value.filter(elderly => 
    elderly.name.toLowerCase().includes(keyword)
  )
})

// 选择护工
const selectCaregiver = (caregiver) => {
  selectedCaregiver.value = caregiver
}

// 获取护工姓名
const getCaregiverName = (caregiverId) => {
  const caregiver = caregivers.value.find(c => c.id === caregiverId)
  return caregiver ? caregiver.name : '未知'
}

// 分配护工
const assignCaregiver = async (elderly) => {
  if (!selectedCaregiver.value) {
    ElMessage.warning('请先选择护工')
    return
  }

  if (selectedCaregiver.value.assignedCount >= selectedCaregiver.value.maxAssignments) {
    ElMessage.warning('该护工已达到最大分配人数')
    return
  }

  try {
    // TODO: 调用分配API
    elderly.caregiverId = selectedCaregiver.value.id
    selectedCaregiver.value.assignedCount++
    ElMessage.success('分配成功')
  } catch (error) {
    ElMessage.error('分配失败')
  }
}

// 取消分配
const cancelAssignment = async (elderly) => {
  try {
    await ElMessageBox.confirm(
      '确定要取消该护工的分配吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // TODO: 调用取消分配API
    const caregiver = caregivers.value.find(c => c.id === elderly.caregiverId)
    if (caregiver) {
      caregiver.assignedCount--
    }
    elderly.caregiverId = null
    ElMessage.success('取消分配成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消分配失败')
    }
  }
}
</script>

<style lang="scss" scoped>
.assignment-container {
  padding: 20px;
  height: 100%;

  .search-bar {
    margin-bottom: 20px;
    
    .search-input {
      width: 300px;
    }
  }

  .main-content {
    display: flex;
    gap: 20px;
    height: calc(100% - 60px);

    .caregiver-list,
    .elderly-list {
      flex: 1;
      background: #fff;
      border-radius: 8px;
      padding: 20px;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      .section-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;

        h3 {
          margin: 0;
          font-size: 16px;
          color: #333;
        }

        .count {
          color: #666;
          font-size: 14px;
        }
      }

      .list-container {
        flex: 1;
        overflow-y: auto;
        padding-right: 10px;

        &::-webkit-scrollbar {
          width: 6px;
        }

        &::-webkit-scrollbar-thumb {
          background-color: #ddd;
          border-radius: 3px;
        }

        .caregiver-card {
          margin-bottom: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 2px solid transparent;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
          }

          &.selected {
            background-color: #ecf5ff;
            border-color: #409eff;
            
            .card-content {
              .info {
                .name {
                  color: #409eff;
                  font-weight: 600;
                }
              }
            }
          }

          .card-content {
            display: flex;
            align-items: center;
            gap: 12px;

            .info {
              flex: 1;

              .name {
                font-size: 16px;
                color: #333;
                margin-bottom: 4px;
                transition: color 0.3s ease;
              }

              .details {
                font-size: 14px;
                color: #666;

                span {
                  margin-right: 12px;
                }
              }
            }
          }
        }
      }
    }
  }

  .caregiver-card,
  .elderly-card {
    margin-bottom: 10px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    &.selected {
      border: 2px solid var(--el-color-primary);
    }

    &.assigned {
      background: #f5f7fa;
    }

    .card-content {
      display: flex;
      align-items: center;
      gap: 15px;

      .info {
        flex: 1;

        .name {
          font-size: 16px;
          font-weight: 500;
          margin-bottom: 5px;
        }

        .details {
          font-size: 14px;
          color: #666;
          display: flex;
          gap: 15px;
        }

        .caregiver {
          font-size: 14px;
          color: var(--el-color-primary);
          margin-top: 5px;
        }
      }

      .actions {
        display: flex;
        gap: 10px;
      }
    }
  }
}
</style> 