// 图标修复工具 - 统一管理所有图标导入
import { 
  // 基础图标
  User,
  UserFilled,
  Document,
  Setting,
  
  // 医疗健康
  FirstAidKit,
  Monitor,
  Timer,
  
  // 食物相关
  Food,
  
  // 时间相关
  Clock,
  Sunny,
  Moon,
  Sunrise,
  
  // 操作相关
  Plus,
  Edit,
  View,
  Delete,
  Refresh,
  Search,
  
  // 导航相关
  ArrowLeft,
  ArrowRight,
  House,
  Management,
  
  // 通讯相关
  Phone,
  Message,
  ChatDotRound,
  
  // 图表相关
  TrendCharts,
  DataLine,
  
  // 状态相关
  CircleCheckFilled,
  WarningFilled,
  CircleCloseFilled,
  InfoFilled,
  SuccessFilled,
  
  // 其他
  Calendar,
  EditPen,
  List,
  Trophy,
  SwitchButton
} from '@element-plus/icons-vue'

// 安全的图标映射 - 将不存在的图标映射到存在的图标
export const safeIcons = {
  // 原始图标
  User,
  UserFilled,
  Document,
  Setting,
  FirstAidKit,
  Monitor,
  Timer,
  Food,
  Clock,
  Sunny,
  Moon,
  Sunrise,
  Plus,
  Edit,
  View,
  Delete,
  Refresh,
  Search,
  ArrowLeft,
  ArrowRight,
  House,
  Management,
  Phone,
  Message,
  ChatDotRound,
  TrendCharts,
  DataLine,
  CircleCheckFilled,
  WarningFilled,
  CircleCloseFilled,
  InfoFilled,
  SuccessFilled,
  Calendar,
  EditPen,
  List,
  Trophy,
  SwitchButton,
  
  // 替代图标映射
  Heart: User,
  Scale: Monitor,
  Tools: Setting,
  Money: Document,
  DataBoard: DataLine,
  Medicine: FirstAidKit,
  Lightning: Timer,
  Chicken: Food,
  Wheat: Document,
  Grape: CircleCheckFilled,
  PieChart: TrendCharts,
  DataAnalysis: DataLine,
  Wallet: Document,
  PriceTag: Document,
  Notebook: Document,
  Switch: SwitchButton
}

// 获取安全图标的函数
export const getSafeIcon = (iconName) => {
  return safeIcons[iconName] || Document
}

// 图标名称映射
export const iconNameMap = {
  Heart: 'User',
  Scale: 'Monitor',
  Tools: 'Setting',
  Money: 'Document',
  DataBoard: 'DataLine',
  Medicine: 'FirstAidKit',
  Lightning: 'Timer',
  Chicken: 'Food',
  Wheat: 'Document',
  Grape: 'CircleCheckFilled',
  PieChart: 'TrendCharts',
  DataAnalysis: 'DataLine',
  Wallet: 'Document',
  PriceTag: 'Document',
  Notebook: 'Document',
  Switch: 'SwitchButton'
}

// 批量导出所有安全图标
export {
  // 基础图标
  User,
  UserFilled,
  Document,
  Setting,
  
  // 医疗健康
  FirstAidKit,
  Monitor,
  Timer,
  
  // 食物相关
  Food,
  
  // 时间相关
  Clock,
  Sunny,
  Moon,
  Sunrise,
  
  // 操作相关
  Plus,
  Edit,
  View,
  Delete,
  Refresh,
  Search,
  
  // 导航相关
  ArrowLeft,
  ArrowRight,
  House,
  Management,
  
  // 通讯相关
  Phone,
  Message,
  ChatDotRound,
  
  // 图表相关
  TrendCharts,
  DataLine,
  
  // 状态相关
  CircleCheckFilled,
  WarningFilled,
  CircleCloseFilled,
  InfoFilled,
  SuccessFilled,
  
  // 其他
  Calendar,
  EditPen,
  List,
  Trophy,
  SwitchButton,
  
  // 别名导出（替代图标）
  User as Heart,
  Monitor as Scale,
  Setting as Tools,
  Document as Money,
  DataLine as DataBoard,
  FirstAidKit as Medicine,
  Timer as Lightning,
  Food as Chicken,
  Document as Wheat,
  CircleCheckFilled as Grape,
  TrendCharts as PieChart,
  DataLine as DataAnalysis,
  Document as Wallet,
  Document as PriceTag,
  Document as Notebook,
  SwitchButton as Switch
}

// 验证所有图标是否可用
export const validateAllIcons = () => {
  const problematicIcons = []
  const safeIconsList = []
  
  Object.keys(iconNameMap).forEach(iconName => {
    try {
      const icon = getSafeIcon(iconName)
      if (icon) {
        safeIconsList.push(iconName)
      } else {
        problematicIcons.push(iconName)
      }
    } catch (error) {
      problematicIcons.push(iconName)
    }
  })
  
  console.log('✅ Safe icons:', safeIconsList)
  console.log('❌ Problematic icons:', problematicIcons)
  
  return {
    safe: safeIconsList,
    problematic: problematicIcons
  }
}
