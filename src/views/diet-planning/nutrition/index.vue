<template>
  <div class="nutrition-analysis-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            营养分析
          </h2>
          <p class="page-description">分析菜单营养成分，确保老人饮食营养均衡</p>
        </div>
        <div class="header-right">
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </div>
      </div>
    </div>

    <!-- 营养概览卡片 -->
    <div class="nutrition-overview">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="nutrition-card calories">
            <div class="card-icon">
              <el-icon><Lightning /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ nutritionStats.calories }}</div>
              <div class="card-label">总热量 (卡)</div>
              <div class="card-progress">
                <el-progress 
                  :percentage="Math.round((nutritionStats.calories / 2200) * 100)" 
                  color="#f56c6c"
                  :show-text="false"
                />
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="nutrition-card protein">
            <div class="card-icon">
              <el-icon><Chicken /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ nutritionStats.protein }}g</div>
              <div class="card-label">蛋白质</div>
              <div class="card-progress">
                <el-progress 
                  :percentage="Math.round((nutritionStats.protein / 80) * 100)" 
                  color="#67c23a"
                  :show-text="false"
                />
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="nutrition-card carbs">
            <div class="card-icon">
              <el-icon><Wheat /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ nutritionStats.carbs }}g</div>
              <div class="card-label">碳水化合物</div>
              <div class="card-progress">
                <el-progress 
                  :percentage="Math.round((nutritionStats.carbs / 300) * 100)" 
                  color="#e6a23c"
                  :show-text="false"
                />
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="6" :lg="6">
          <div class="nutrition-card fat">
            <div class="card-icon">
              <el-icon><Grape /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-number">{{ nutritionStats.fat }}g</div>
              <div class="card-label">脂肪</div>
              <div class="card-progress">
                <el-progress 
                  :percentage="Math.round((nutritionStats.fat / 70) * 100)" 
                  color="#409eff"
                  :show-text="false"
                />
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 营养分析图表 -->
    <div class="nutrition-charts">
      <el-row :gutter="20">
        <!-- 营养成分分布 -->
        <el-col :xs="24" :sm="24" :md="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <el-icon class="chart-icon"><PieChart /></el-icon>
                <span class="chart-title">营养成分分布</span>
              </div>
            </template>
            <div class="chart-container">
              <div class="pie-chart-placeholder">
                <div class="nutrition-legend">
                  <div class="legend-item">
                    <div class="legend-color protein"></div>
                    <span class="legend-text">蛋白质 18%</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color carbs"></div>
                    <span class="legend-text">碳水化合物 55%</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color fat"></div>
                    <span class="legend-text">脂肪 27%</span>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 维生素含量 -->
        <el-col :xs="24" :sm="24" :md="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <el-icon class="chart-icon"><DataAnalysis /></el-icon>
                <span class="chart-title">维生素含量</span>
              </div>
            </template>
            <div class="chart-container">
              <div class="vitamin-content">
                <div class="vitamin-item">
                  <div class="vitamin-label">维生素A</div>
                  <div class="vitamin-bar">
                    <el-progress :percentage="85" color="#f56c6c" />
                  </div>
                  <div class="vitamin-value">850μg</div>
                </div>
                <div class="vitamin-item">
                  <div class="vitamin-label">维生素C</div>
                  <div class="vitamin-bar">
                    <el-progress :percentage="92" color="#67c23a" />
                  </div>
                  <div class="vitamin-value">92mg</div>
                </div>
                <div class="vitamin-item">
                  <div class="vitamin-label">维生素D</div>
                  <div class="vitamin-bar">
                    <el-progress :percentage="68" color="#e6a23c" />
                  </div>
                  <div class="vitamin-value">6.8μg</div>
                </div>
                <div class="vitamin-item">
                  <div class="vitamin-label">维生素E</div>
                  <div class="vitamin-bar">
                    <el-progress :percentage="75" color="#409eff" />
                  </div>
                  <div class="vitamin-value">11.2mg</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 营养建议 -->
    <el-card class="nutrition-suggestions-card" shadow="never">
      <template #header>
        <div class="suggestions-header">
          <el-icon class="suggestions-icon"><ChatDotRound /></el-icon>
          <span class="suggestions-title">营养建议</span>
        </div>
      </template>

      <div class="suggestions-content">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8" :lg="8">
            <div class="suggestion-card good">
              <div class="suggestion-header">
                <el-icon class="suggestion-icon"><SuccessFilled /></el-icon>
                <span class="suggestion-title">营养充足</span>
              </div>
              <div class="suggestion-content">
                <ul class="suggestion-list">
                  <li>蛋白质含量达标，有助于维持肌肉量</li>
                  <li>维生素C含量丰富，增强免疫力</li>
                  <li>膳食纤维充足，促进消化健康</li>
                </ul>
              </div>
            </div>
          </el-col>
          
          <el-col :xs="24" :sm="12" :md="8" :lg="8">
            <div class="suggestion-card warning">
              <div class="suggestion-header">
                <el-icon class="suggestion-icon"><WarningFilled /></el-icon>
                <span class="suggestion-title">需要注意</span>
              </div>
              <div class="suggestion-content">
                <ul class="suggestion-list">
                  <li>钠含量偏高，建议减少盐分摄入</li>
                  <li>维生素D略显不足，可增加鱼类</li>
                  <li>钙质摄入需要加强，多食用奶制品</li>
                </ul>
              </div>
            </div>
          </el-col>
          
          <el-col :xs="24" :sm="12" :md="8" :lg="8">
            <div class="suggestion-card improvement">
              <div class="suggestion-header">
                <el-icon class="suggestion-icon"><Tools /></el-icon>
                <span class="suggestion-title">改进建议</span>
              </div>
              <div class="suggestion-content">
                <ul class="suggestion-list">
                  <li>增加深色蔬菜，提高叶酸含量</li>
                  <li>适量添加坚果，补充不饱和脂肪酸</li>
                  <li>控制精制糖摄入，选择复合碳水</li>
                </ul>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 详细营养表 -->
    <el-card class="nutrition-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <el-icon class="table-icon"><Document /></el-icon>
          <span class="table-title">详细营养成分表</span>
        </div>
      </template>

      <el-table
        :data="nutritionDetails"
        class="nutrition-table"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa', color: '#606266' }"
      >
        <el-table-column label="营养成分" width="150">
          <template #default="scope">
            <div class="nutrient-name">{{ scope.row.name }}</div>
          </template>
        </el-table-column>
        
        <el-table-column label="含量" width="120" align="center">
          <template #default="scope">
            <div class="nutrient-amount">
              <span class="amount">{{ scope.row.amount }}</span>
              <span class="unit">{{ scope.row.unit }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="推荐摄入量" width="150" align="center">
          <template #default="scope">
            <div class="recommended-amount">{{ scope.row.recommended }}</div>
          </template>
        </el-table-column>
        
        <el-table-column label="达标率" width="150" align="center">
          <template #default="scope">
            <el-progress 
              :percentage="scope.row.percentage" 
              :color="getProgressColor(scope.row.percentage)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="评价" min-width="200">
          <template #default="scope">
            <el-tag :type="getEvaluationTag(scope.row.percentage)">
              {{ getEvaluationText(scope.row.percentage) }}
            </el-tag>
            <span class="evaluation-desc">{{ scope.row.evaluation }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import {
  TrendCharts,
  Timer as Lightning,
  Food as Chicken,
  Document as Wheat,
  CircleCheckFilled as Grape,
  TrendCharts as PieChart,
  DataLine as DataAnalysis,
  ChatDotRound,
  SuccessFilled,
  WarningFilled,
  Setting as Tools,
  Document
} from '@element-plus/icons-vue'

// 将图标组件标记为非响应式
const icons = {
  TrendCharts: markRaw(TrendCharts),
  Lightning: markRaw(Lightning),
  Chicken: markRaw(Chicken),
  Wheat: markRaw(Wheat),
  Grape: markRaw(Grape),
  PieChart: markRaw(PieChart),
  DataAnalysis: markRaw(DataAnalysis),
  ChatDotRound: markRaw(ChatDotRound),
  SuccessFilled: markRaw(SuccessFilled),
  WarningFilled: markRaw(WarningFilled),
  Tools: markRaw(Tools),
  Document: markRaw(Document)
}

// 页面状态
const selectedDate = ref('2024-01-15')

// 营养统计数据
const nutritionStats = ref({
  calories: 2150,
  protein: 72,
  carbs: 295,
  fat: 65
})

// 详细营养数据
const nutritionDetails = ref([
  { name: '热量', amount: 2150, unit: 'kcal', recommended: '2000-2200', percentage: 98, evaluation: '符合老年人日常需求' },
  { name: '蛋白质', amount: 72, unit: 'g', recommended: '65-80', percentage: 90, evaluation: '有助于维持肌肉量' },
  { name: '脂肪', amount: 65, unit: 'g', recommended: '60-70', percentage: 93, evaluation: '比例适中，注意饱和脂肪' },
  { name: '碳水化合物', amount: 295, unit: 'g', recommended: '280-320', percentage: 92, evaluation: '主要能量来源充足' },
  { name: '膳食纤维', amount: 28, unit: 'g', recommended: '25-30', percentage: 93, evaluation: '有助于消化健康' },
  { name: '钙', amount: 850, unit: 'mg', recommended: '1000-1200', percentage: 71, evaluation: '需要增加奶制品摄入' },
  { name: '铁', amount: 12, unit: 'mg', recommended: '10-15', percentage: 80, evaluation: '预防贫血，适量补充' },
  { name: '锌', amount: 9, unit: 'mg', recommended: '8-12', percentage: 75, evaluation: '增强免疫力，可适当增加' }
])

// 获取进度条颜色
const getProgressColor = (percentage) => {
  if (percentage >= 90) return '#67c23a'
  if (percentage >= 70) return '#e6a23c'
  return '#f56c6c'
}

// 获取评价标签类型
const getEvaluationTag = (percentage) => {
  if (percentage >= 90) return 'success'
  if (percentage >= 70) return 'warning'
  return 'danger'
}

// 获取评价文本
const getEvaluationText = (percentage) => {
  if (percentage >= 90) return '充足'
  if (percentage >= 70) return '一般'
  return '不足'
}

// 处理日期变化
const handleDateChange = (date) => {
  ElMessage.info(`切换到 ${date} 的营养分析`)
}

onMounted(() => {
  // 初始化数据
})
</script>
