<script setup>
import { ref } from 'vue'

// 模拟数据
const elderlyInfo = ref({
    name: '张爷爷',
    age: 85,
    room: '301',
    healthStatus: '良好',
    lastCheck: '2024-03-20'
})

const healthData = ref({
    bloodPressure: '120/80',
    heartRate: '75',
    temperature: '36.5',
    bloodSugar: '5.6'
})

const recentActivities = ref([
    {
        date: '2024-03-20',
        type: '日常检查',
        description: '血压、心率正常，精神状态良好'
    },
    {
        date: '2024-03-19',
        type: '用药提醒',
        description: '按时服用降压药'
    },
    {
        date: '2024-03-18',
        type: '活动参与',
        description: '参加晨练活动'
    }
])
</script>

<template>
    <div class="family-dashboard">
        <el-row :gutter="20">
            <!-- 老人基本信息卡片 -->
            <el-col :span="8">
                <el-card class="info-card">
                    <template #header>
                        <div class="card-header">
                            <span>老人基本信息</span>
                        </div>
                    </template>
                    <div class="info-content">
                        <div class="info-item">
                            <span class="label">姓名：</span>
                            <span class="value">{{ elderlyInfo.name }}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">年龄：</span>
                            <span class="value">{{ elderlyInfo.age }}岁</span>
                        </div>
                        <div class="info-item">
                            <span class="label">房间号：</span>
                            <span class="value">{{ elderlyInfo.room }}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">健康状况：</span>
                            <span class="value">{{ elderlyInfo.healthStatus }}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">最近检查：</span>
                            <span class="value">{{ elderlyInfo.lastCheck }}</span>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <!-- 健康数据卡片 -->
            <el-col :span="8">
                <el-card class="health-card">
                    <template #header>
                        <div class="card-header">
                            <span>健康数据</span>
                        </div>
                    </template>
                    <div class="health-content">
                        <div class="health-item">
                            <span class="label">血压：</span>
                            <span class="value">{{ healthData.bloodPressure }} mmHg</span>
                        </div>
                        <div class="health-item">
                            <span class="label">心率：</span>
                            <span class="value">{{ healthData.heartRate }} 次/分</span>
                        </div>
                        <div class="health-item">
                            <span class="label">体温：</span>
                            <span class="value">{{ healthData.temperature }} °C</span>
                        </div>
                        <div class="health-item">
                            <span class="label">血糖：</span>
                            <span class="value">{{ healthData.bloodSugar }} mmol/L</span>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <!-- 最近动态卡片 -->
            <el-col :span="8">
                <el-card class="activity-card">
                    <template #header>
                        <div class="card-header">
                            <span>最近动态</span>
                        </div>
                    </template>
                    <div class="activity-content">
                        <el-timeline>
                            <el-timeline-item
                                v-for="activity in recentActivities"
                                :key="activity.date"
                                :timestamp="activity.date"
                                placement="top"
                            >
                                <el-card>
                                    <h4>{{ activity.type }}</h4>
                                    <p>{{ activity.description }}</p>
                                </el-card>
                            </el-timeline-item>
                        </el-timeline>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<style scoped>
.family-dashboard {
    padding: 20px;
}

.info-card,
.health-card,
.activity-card {
    height: 100%;
    margin-bottom: 20px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.info-content,
.health-content {
    padding: 10px;
}

.info-item,
.health-item {
    margin-bottom: 15px;
    display: flex;
    align-items: center;
}

.label {
    color: #606266;
    width: 80px;
}

.value {
    color: #303133;
    font-weight: 500;
}

.activity-content {
    max-height: 400px;
    overflow-y: auto;
}

:deep(.el-timeline-item__content) {
    h4 {
        margin: 0;
        color: #303133;
    }
    p {
        margin: 5px 0 0;
        color: #606266;
    }
}
</style> 