// 老人基础信息数据
export const elderlyList = [
  {
    id: '1',
    name: '张奶奶',
    gender: 2, // 1-男, 2-女
    age: 78,
    idCard: '110101194501234567',
    phone: '13800138001',
    admissionDate: '2023-06-15',
    roomNumber: '101',
    bedNumber: 'A',
    caregiverName: '李小红',
    caregiverId: '1',
    emergencyContact: '张小明 (儿子) 13900139001',
    bloodType: 'A',
    allergies: '青霉素过敏',
    medicalHistory: '高血压、糖尿病',
    careLevel: 2, // 1-轻度, 2-中度, 3-重度
    healthStatus: 'stable', // good, stable, attention, poor
    monthlyFee: 4500,
    status: 'active', // active, inactive, discharged
    avatar: null,
    address: '北京市朝阳区xxx街道xxx号',
    familyMembers: [
      {
        id: 1,
        name: '张小明',
        relation: '儿子',
        phone: '13900139001',
        address: '北京市朝阳区xxx街道',
        isPrimary: true
      },
      {
        id: 2,
        name: '李小红',
        relation: '女儿',
        phone: '13800138002',
        address: '北京市海淀区xxx小区',
        isPrimary: false
      }
    ]
  },
  {
    id: '2',
    name: '王爷爷',
    gender: 1,
    age: 82,
    idCard: '110101194201234568',
    phone: '13800138002',
    admissionDate: '2023-05-20',
    roomNumber: '102',
    bedNumber: 'B',
    caregiverName: '李小红',
    caregiverId: '1',
    emergencyContact: '王小华 (女儿) 13900139002',
    bloodType: 'B',
    allergies: '无',
    medicalHistory: '冠心病、高血脂',
    careLevel: 3,
    healthStatus: 'attention',
    monthlyFee: 5200,
    status: 'active',
    avatar: null,
    address: '北京市西城区xxx胡同xxx号',
    familyMembers: [
      {
        id: 1,
        name: '王小华',
        relation: '女儿',
        phone: '13900139002',
        address: '北京市西城区xxx小区',
        isPrimary: true
      },
      {
        id: 2,
        name: '王小军',
        relation: '儿子',
        phone: '13700137002',
        address: '上海市浦东新区xxx路',
        isPrimary: false
      }
    ]
  },
  {
    id: '3',
    name: '刘奶奶',
    gender: 2,
    age: 75,
    idCard: '110101194801234569',
    phone: '13800138003',
    admissionDate: '2023-07-10',
    roomNumber: '103',
    bedNumber: 'A',
    caregiverName: '张护士',
    caregiverId: '2',
    emergencyContact: '刘小东 (儿子) 13900139003',
    bloodType: 'O',
    allergies: '海鲜过敏',
    medicalHistory: '骨质疏松、轻度认知障碍',
    careLevel: 2,
    healthStatus: 'good',
    monthlyFee: 4200,
    status: 'active',
    avatar: null,
    address: '北京市东城区xxx街xxx号',
    familyMembers: [
      {
        id: 1,
        name: '刘小东',
        relation: '儿子',
        phone: '13900139003',
        address: '北京市东城区xxx街道',
        isPrimary: true
      }
    ]
  },
  {
    id: '4',
    name: '陈爷爷',
    gender: 1,
    age: 79,
    idCard: '110101194401234570',
    phone: '13800138004',
    admissionDate: '2023-04-25',
    roomNumber: '104',
    bedNumber: 'B',
    caregiverName: '张护士',
    caregiverId: '2',
    emergencyContact: '陈小丽 (女儿) 13900139004',
    bloodType: 'AB',
    allergies: '无',
    medicalHistory: '帕金森病、高血压',
    careLevel: 3,
    healthStatus: 'attention',
    monthlyFee: 5800,
    status: 'active',
    avatar: null,
    address: '北京市丰台区xxx路xxx号',
    familyMembers: [
      {
        id: 1,
        name: '陈小丽',
        relation: '女儿',
        phone: '13900139004',
        address: '北京市丰台区xxx小区',
        isPrimary: true
      },
      {
        id: 2,
        name: '陈小强',
        relation: '儿子',
        phone: '13600136004',
        address: '深圳市南山区xxx路',
        isPrimary: false
      }
    ]
  },
  {
    id: '5',
    name: '李奶奶',
    gender: 2,
    age: 73,
    idCard: '110101195001234571',
    phone: '13800138005',
    admissionDate: '2023-08-05',
    roomNumber: '105',
    bedNumber: 'A',
    caregiverName: '王美丽',
    caregiverId: '3',
    emergencyContact: '李小明 (儿子) 13900139005',
    bloodType: 'A',
    allergies: '花粉过敏',
    medicalHistory: '糖尿病、白内障',
    careLevel: 1,
    healthStatus: 'good',
    monthlyFee: 3800,
    status: 'active',
    avatar: null,
    address: '北京市石景山区xxx街xxx号',
    familyMembers: [
      {
        id: 1,
        name: '李小明',
        relation: '儿子',
        phone: '13900139005',
        address: '北京市石景山区xxx小区',
        isPrimary: true
      },
      {
        id: 2,
        name: '李小芳',
        relation: '女儿',
        phone: '13500135005',
        address: '天津市和平区xxx路',
        isPrimary: false
      }
    ]
  },
  {
    id: '6',
    name: '赵爷爷',
    gender: 1,
    age: 85,
    idCard: '110101193801234572',
    phone: '13800138006',
    admissionDate: '2023-03-12',
    roomNumber: '106',
    bedNumber: 'B',
    caregiverName: '王美丽',
    caregiverId: '3',
    emergencyContact: '赵小红 (女儿) 13900139006',
    bloodType: 'B',
    allergies: '药物过敏（阿司匹林）',
    medicalHistory: '脑梗后遗症、高血压',
    careLevel: 3,
    healthStatus: 'poor',
    monthlyFee: 6200,
    status: 'active',
    avatar: null,
    address: '北京市门头沟区xxx镇xxx村',
    familyMembers: [
      {
        id: 1,
        name: '赵小红',
        relation: '女儿',
        phone: '13900139006',
        address: '北京市海淀区xxx路',
        isPrimary: true
      },
      {
        id: 2,
        name: '赵小军',
        relation: '儿子',
        phone: '13400134006',
        address: '广州市天河区xxx街',
        isPrimary: false
      }
    ]
  },
  {
    id: '7',
    name: '孙奶奶',
    gender: 2,
    age: 76,
    idCard: '110101194701234573',
    phone: '13800138007',
    admissionDate: '2023-09-18',
    roomNumber: '107',
    bedNumber: 'A',
    caregiverName: '赵护士',
    caregiverId: '4',
    emergencyContact: '孙小华 (儿子) 13900139007',
    bloodType: 'O',
    allergies: '无',
    medicalHistory: '关节炎、轻度贫血',
    careLevel: 1,
    healthStatus: 'stable',
    monthlyFee: 4000,
    status: 'active',
    avatar: null,
    address: '北京市通州区xxx街道xxx号',
    familyMembers: [
      {
        id: 1,
        name: '孙小华',
        relation: '儿子',
        phone: '13900139007',
        address: '北京市通州区xxx小区',
        isPrimary: true
      }
    ]
  },
  {
    id: '8',
    name: '周爷爷',
    gender: 1,
    age: 80,
    idCard: '110101194301234574',
    phone: '13800138008',
    admissionDate: '2023-02-28',
    roomNumber: '108',
    bedNumber: 'B',
    caregiverName: '赵护士',
    caregiverId: '4',
    emergencyContact: '周小丽 (女儿) 13900139008',
    bloodType: 'AB',
    allergies: '无',
    medicalHistory: '慢性支气管炎、高血压',
    careLevel: 2,
    healthStatus: 'stable',
    monthlyFee: 4800,
    status: 'active',
    avatar: null,
    address: '北京市昌平区xxx镇xxx村',
    familyMembers: [
      {
        id: 1,
        name: '周小丽',
        relation: '女儿',
        phone: '13900139008',
        address: '北京市昌平区xxx小区',
        isPrimary: true
      },
      {
        id: 2,
        name: '周小强',
        relation: '儿子',
        phone: '13300133008',
        address: '杭州市西湖区xxx路',
        isPrimary: false
      }
    ]
  }
]

// 根据ID获取老人信息
export const getElderlyById = (id) => {
  return elderlyList.find(elderly => elderly.id === id) || null
}

// 获取所有老人列表
export const getAllElderly = () => {
  return elderlyList
}

// 根据护工ID获取负责的老人
export const getElderlyByCaregiverId = (caregiverId) => {
  return elderlyList.filter(elderly => elderly.caregiverId === caregiverId)
}

// 护工信息
export const caregiverList = [
  {
    id: '1',
    name: '李小红',
    phone: '13700137001',
    elderlyCount: 2
  },
  {
    id: '2',
    name: '张护士',
    phone: '13700137002',
    elderlyCount: 2
  },
  {
    id: '3',
    name: '王美丽',
    phone: '13700137003',
    elderlyCount: 2
  },
  {
    id: '4',
    name: '赵护士',
    phone: '13700137004',
    elderlyCount: 2
  }
]
