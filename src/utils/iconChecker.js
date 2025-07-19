// Element Plus Icons 可用图标检查工具
import * as ElementPlusIcons from '@element-plus/icons-vue'

// 获取所有可用的图标名称
export const getAvailableIcons = () => {
  return Object.keys(ElementPlusIcons)
}

// 检查图标是否存在
export const checkIconExists = (iconName) => {
  return iconName in ElementPlusIcons
}

// 图标替代方案
export const iconFallbacks = {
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

// 获取安全的图标名称
export const getSafeIcon = (iconName) => {
  // 首先检查是否直接存在
  if (checkIconExists(iconName)) {
    return iconName
  }
  
  // 检查是否有替代方案
  if (iconFallbacks[iconName]) {
    return iconFallbacks[iconName]
  }
  
  // 返回默认图标
  return 'Document'
}

// 验证项目中使用的图标
export const validateProjectIcons = () => {
  const usedIcons = [
    'Heart', 'Scale', 'Tools', 'Money', 'DataBoard', 'Medicine',
    'Lightning', 'Chicken', 'Wheat', 'Grape', 'PieChart', 'DataAnalysis',
    'Wallet', 'PriceTag', 'Notebook', 'Switch',
    'User', 'UserFilled', 'FirstAidKit', 'Food', 'Clock',
    'Document', 'Edit', 'View', 'Plus', 'Setting'
  ]
  
  console.log('Icon validation results:')
  const results = {}
  usedIcons.forEach(name => {
    const exists = checkIconExists(name)
    const safe = getSafeIcon(name)
    results[name] = { exists, safe }
    
    if (!exists) {
      console.warn(`❌ Icon "${name}" does not exist. Using fallback: "${safe}"`)
    } else {
      console.log(`✅ Icon "${name}" is available`)
    }
  })
  
  return results
}
