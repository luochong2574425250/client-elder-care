<template>
  <div class="health-trend">
    <!-- 趋势分析控制面板 -->
    <div class="trend-controls">
      <el-card class="controls-card" shadow="never">
        <div class="controls-content">
          <div class="time-range">
            <el-radio-group v-model="timeRange" @change="updateTrend">
              <el-radio-button label="7days">近7天</el-radio-button>
              <el-radio-button label="30days">近30天</el-radio-button>
              <el-radio-button label="3months">近3个月</el-radio-button>
              <el-radio-button label="6months">近6个月</el-radio-button>
            </el-radio-group>
          </div>
          <div class="metric-selector">
            <el-checkbox-group v-model="selectedMetrics" @change="updateCharts">
              <el-checkbox label="bloodPressure">血压</el-checkbox>
              <el-checkbox label="heartRate">心率</el-checkbox>
              <el-checkbox label="temperature">体温</el-checkbox>
              <el-checkbox label="bloodSugar">血糖</el-checkbox>
              <el-checkbox label="weight">体重</el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 健康指标趋势图表 -->
    <div class="trend-charts">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="24" :md="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <el-icon class="header-icon"><TrendCharts /></el-icon>
                <span class="header-title">血压趋势</span>
                <el-tag :type="getTrendTag(trendAnalysis.bloodPressure.trend)" size="small">
                  {{ getTrendText(trendAnalysis.bloodPressure.trend) }}
                </el-tag>
              </div>
            </template>
            <div class="chart-container">
              <div class="chart-placeholder">
                <el-icon class="chart-icon"><DataLine /></el-icon>
                <div class="chart-info">
                  <div class="current-value">
                    当前值：{{ trendAnalysis.bloodPressure.current }}
                  </div>
                  <div class="trend-desc">
                    {{ trendAnalysis.bloodPressure.description }}
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="24" :md="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <el-icon class="header-icon"><TrendCharts /></el-icon>
                <span class="header-title">心率趋势</span>
                <el-tag :type="getTrendTag(trendAnalysis.heartRate.trend)" size="small">
                  {{ getTrendText(trendAnalysis.heartRate.trend) }}
                </el-tag>
              </div>
            </template>
            <div class="chart-container">
              <div class="chart-placeholder">
                <el-icon class="chart-icon"><Timer /></el-icon>
                <div class="chart-info">
                  <div class="current-value">
                    当前值：{{ trendAnalysis.heartRate.current }}
                  </div>
                  <div class="trend-desc">
                    {{ trendAnalysis.heartRate.description }}
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="24" :md="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <el-icon class="header-icon"><TrendCharts /></el-icon>
                <span class="header-title">血糖趋势</span>
                <el-tag :type="getTrendTag(trendAnalysis.bloodSugar.trend)" size="small">
                  {{ getTrendText(trendAnalysis.bloodSugar.trend) }}
                </el-tag>
              </div>
            </template>
            <div class="chart-container">
              <div class="chart-placeholder">
                <el-icon class="chart-icon"><DataBoard /></el-icon>
                <div class="chart-info">
                  <div class="current-value">
                    当前值：{{ trendAnalysis.bloodSugar.current }}
                  </div>
                  <div class="trend-desc">
                    {{ trendAnalysis.bloodSugar.description }}
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="24" :md="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <el-icon class="header-icon"><TrendCharts /></el-icon>
                <span class="header-title">体重趋势</span>
                <el-tag :type="getTrendTag(trendAnalysis.weight.trend)" size="small">
                  {{ getTrendText(trendAnalysis.weight.trend) }}
                </el-tag>
              </div>
            </template>
            <div class="chart-container">
              <div class="chart-placeholder">
                <el-icon class="chart-icon"><Scale /></el-icon>
                <div class="chart-info">
                  <div class="current-value">
                    当前值：{{ trendAnalysis.weight.current }}
                  </div>
                  <div class="trend-desc">
                    {{ trendAnalysis.weight.description }}
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 健康评估报告 -->
    <div class="health-assessment">
      <el-card class="assessment-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-title">健康评估报告</span>
            <div class="assessment-date">评估时间：{{ formatDate(new Date()) }}</div>
          </div>
        </template>
        
        <div class="assessment-content">
          <div class="overall-score">
            <div class="score-circle" :class="getScoreLevel(healthScore)">
              <div class="score-value">{{ healthScore }}</div>
              <div class="score-label">健康评分</div>
            </div>
            <div class="score-description">
              <h4>{{ getScoreTitle(healthScore) }}</h4>
              <p>{{ getScoreDescription(healthScore) }}</p>
            </div>
          </div>
          
          <div class="assessment-details">
            <div class="detail-section">
              <h4 class="section-title">主要健康指标</h4>
              <div class="indicators-grid">
                <div class="indicator-item" v-for="indicator in healthIndicators" :key="indicator.name">
                  <div class="indicator-name">{{ indicator.name }}</div>
                  <div class="indicator-status" :class="indicator.status">
                    <el-icon v-if="indicator.status === 'good'"><CircleCheckFilled /></el-icon>
                    <el-icon v-else-if="indicator.status === 'warning'"><WarningFilled /></el-icon>
                    <el-icon v-else><CircleCloseFilled /></el-icon>
                    <span>{{ getStatusText(indicator.status) }}</span>
                  </div>
                  <div class="indicator-value">{{ indicator.value }}</div>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4 class="section-title">健康建议</h4>
              <div class="recommendations">
                <div 
                  v-for="(recommendation, index) in healthRecommendations" 
                  :key="index"
                  class="recommendation-item"
                  :class="recommendation.type"
                >
                  <div class="recommendation-icon">
                    <el-icon v-if="recommendation.type === 'attention'"><WarningFilled /></el-icon>
                    <el-icon v-else-if="recommendation.type === 'suggestion'"><InfoFilled /></el-icon>
                    <el-icon v-else><CircleCheckFilled /></el-icon>
                  </div>
                  <div class="recommendation-content">
                    <div class="recommendation-title">{{ recommendation.title }}</div>
                    <div class="recommendation-desc">{{ recommendation.description }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  TrendCharts,
  DataLine,
  Timer,
  DataLine as DataBoard,
  Scale,
  Document,
  CircleCheckFilled,
  WarningFilled,
  CircleCloseFilled,
  InfoFilled
} from '@element-plus/icons-vue'

// Props
const props = defineProps({
  elderlyId: {
    type: String,
    required: true
  },
  elderlyName: {
    type: String,
    required: true
  }
})

// 响应式数据
const timeRange = ref('30days')
const selectedMetrics = ref(['bloodPressure', 'heartRate', 'bloodSugar'])
const healthScore = ref(78)

// 趋势分析数据
const trendAnalysis = ref({
  bloodPressure: {
    current: '125/82 mmHg',
    trend: 'stable',
    description: '血压控制良好，保持在正常范围内'
  },
  heartRate: {
    current: '75 次/分',
    trend: 'improving',
    description: '心率稳定，较上月有所改善'
  },
  bloodSugar: {
    current: '6.2 mmol/L',
    trend: 'attention',
    description: '血糖略有升高，需要关注饮食控制'
  },
  weight: {
    current: '65.5 kg',
    trend: 'stable',
    description: '体重保持稳定，营养状况良好'
  }
})

// 健康指标
const healthIndicators = ref([
  { name: '血压', status: 'good', value: '正常' },
  { name: '心率', status: 'good', value: '正常' },
  { name: '血糖', status: 'warning', value: '偏高' },
  { name: '体重', status: 'good', value: '正常' },
  { name: '睡眠', status: 'good', value: '良好' },
  { name: '食欲', status: 'good', value: '正常' }
])

// 健康建议
const healthRecommendations = ref([
  {
    type: 'attention',
    title: '血糖控制',
    description: '建议减少糖分摄入，增加蔬菜比例，定期监测血糖变化'
  },
  {
    type: 'suggestion',
    title: '适量运动',
    description: '建议每天进行30分钟轻度运动，如散步或太极拳'
  },
  {
    type: 'normal',
    title: '保持现状',
    description: '目前整体健康状况良好，继续保持现有的生活习惯'
  }
])

// 方法
const getTrendTag = (trend) => {
  const tags = {
    'improving': 'success',
    'stable': 'info',
    'attention': 'warning',
    'declining': 'danger'
  }
  return tags[trend] || 'info'
}

const getTrendText = (trend) => {
  const texts = {
    'improving': '改善中',
    'stable': '稳定',
    'attention': '需关注',
    'declining': '下降'
  }
  return texts[trend] || '稳定'
}

const getScoreLevel = (score) => {
  if (score >= 80) return 'excellent'
  if (score >= 70) return 'good'
  if (score >= 60) return 'fair'
  return 'poor'
}

const getScoreTitle = (score) => {
  if (score >= 80) return '健康状况优秀'
  if (score >= 70) return '健康状况良好'
  if (score >= 60) return '健康状况一般'
  return '健康状况需要改善'
}

const getScoreDescription = (score) => {
  if (score >= 80) return '各项健康指标表现优秀，请继续保持良好的生活习惯。'
  if (score >= 70) return '整体健康状况良好，部分指标需要持续关注。'
  if (score >= 60) return '健康状况基本正常，建议加强日常护理和健康管理。'
  return '健康状况需要重点关注，建议及时调整护理方案。'
}

const getStatusText = (status) => {
  const texts = {
    'good': '正常',
    'warning': '关注',
    'danger': '异常'
  }
  return texts[status] || '未知'
}

const formatDate = (date) => {
  return date.toLocaleDateString('zh-CN')
}

const updateTrend = () => {
  ElMessage.info(`切换到${timeRange.value}趋势分析`)
}

const updateCharts = () => {
  ElMessage.info('更新图表显示')
}

onMounted(() => {
  // 初始化图表数据
})
</script>

<style lang="scss" scoped>
.health-trend {
  .trend-controls {
    margin-bottom: 24px;
    
    .controls-card {
      border-radius: 12px;
      
      .controls-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 24px;
        
        .time-range {
          .el-radio-group {
            .el-radio-button {
              margin-right: 0;
            }
          }
        }
        
        .metric-selector {
          .el-checkbox-group {
            display: flex;
            gap: 16px;
          }
        }
      }
    }
  }
  
  .trend-charts {
    margin-bottom: 24px;
    
    .chart-card {
      border-radius: 12px;
      margin-bottom: 20px;
      
      .chart-header {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .header-icon {
          color: #409eff;
        }
        
        .header-title {
          font-weight: 600;
          color: #303133;
          flex: 1;
        }
      }
      
      .chart-container {
        height: 200px;
        
        .chart-placeholder {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border-radius: 8px;
          
          .chart-icon {
            font-size: 48px;
            color: #c0c4cc;
            margin-bottom: 16px;
          }
          
          .chart-info {
            text-align: center;
            
            .current-value {
              font-size: 18px;
              font-weight: 600;
              color: #303133;
              margin-bottom: 8px;
            }
            
            .trend-desc {
              font-size: 14px;
              color: #606266;
              line-height: 1.5;
            }
          }
        }
      }
    }
  }
  
  .health-assessment {
    .assessment-card {
      border-radius: 12px;
      
      .card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .header-icon {
          color: #67c23a;
        }
        
        .header-title {
          font-weight: 600;
          color: #303133;
          flex: 1;
        }
        
        .assessment-date {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .assessment-content {
        .overall-score {
          display: flex;
          align-items: center;
          gap: 32px;
          margin-bottom: 32px;
          padding: 24px;
          background: linear-gradient(135deg, #f0f9ff, #e6f7ff);
          border-radius: 12px;
          
          .score-circle {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            position: relative;
            
            &.excellent {
              background: linear-gradient(135deg, #67c23a, #81c784);
              color: white;
            }
            
            &.good {
              background: linear-gradient(135deg, #409eff, #64b5f6);
              color: white;
            }
            
            &.fair {
              background: linear-gradient(135deg, #e6a23c, #ffb74d);
              color: white;
            }
            
            &.poor {
              background: linear-gradient(135deg, #f56c6c, #ff8a80);
              color: white;
            }
            
            .score-value {
              font-size: 32px;
              font-weight: 600;
              margin-bottom: 4px;
            }
            
            .score-label {
              font-size: 12px;
              opacity: 0.9;
            }
          }
          
          .score-description {
            flex: 1;
            
            h4 {
              margin: 0 0 12px 0;
              font-size: 20px;
              color: #303133;
            }
            
            p {
              margin: 0;
              font-size: 14px;
              color: #606266;
              line-height: 1.6;
            }
          }
        }
        
        .assessment-details {
          .detail-section {
            margin-bottom: 32px;
            
            &:last-child {
              margin-bottom: 0;
            }
            
            .section-title {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #409eff;
            }
            
            .indicators-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
              gap: 16px;
              
              .indicator-item {
                padding: 16px;
                background: #f8f9fa;
                border-radius: 8px;
                text-align: center;
                
                .indicator-name {
                  font-size: 14px;
                  color: #606266;
                  margin-bottom: 8px;
                }
                
                .indicator-status {
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  gap: 4px;
                  margin-bottom: 8px;
                  font-size: 12px;
                  
                  &.good {
                    color: #67c23a;
                  }
                  
                  &.warning {
                    color: #e6a23c;
                  }
                  
                  &.danger {
                    color: #f56c6c;
                  }
                }
                
                .indicator-value {
                  font-size: 16px;
                  font-weight: 500;
                  color: #303133;
                }
              }
            }
            
            .recommendations {
              .recommendation-item {
                display: flex;
                gap: 12px;
                padding: 16px;
                margin-bottom: 12px;
                border-radius: 8px;
                
                &:last-child {
                  margin-bottom: 0;
                }
                
                .recommendation-icon {
                  flex-shrink: 0;
                  width: 24px;
                  height: 24px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }
                
                .recommendation-content {
                  flex: 1;
                  
                  .recommendation-title {
                    font-size: 14px;
                    font-weight: 500;
                    color: #303133;
                    margin-bottom: 4px;
                  }
                  
                  .recommendation-desc {
                    font-size: 12px;
                    color: #606266;
                    line-height: 1.5;
                  }
                }
                
                &.attention {
                  background: #fdf6ec;
                  border-left: 4px solid #e6a23c;
                  
                  .recommendation-icon {
                    color: #e6a23c;
                  }
                }
                
                &.suggestion {
                  background: #f0f9ff;
                  border-left: 4px solid #409eff;
                  
                  .recommendation-icon {
                    color: #409eff;
                  }
                }
                
                &.normal {
                  background: #f0f9ff;
                  border-left: 4px solid #67c23a;
                  
                  .recommendation-icon {
                    color: #67c23a;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .controls-content {
    flex-direction: column;
    gap: 16px;
    
    .metric-selector {
      .el-checkbox-group {
        flex-direction: column;
        gap: 8px;
      }
    }
  }
  
  .overall-score {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .indicators-grid {
    grid-template-columns: 1fr !important;
  }
}
</style>
