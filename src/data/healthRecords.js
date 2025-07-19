// 健康记录数据
export const healthRecordsData = {
  '1': [ // 张奶奶
    {
      id: 1,
      elderlyId: '1',
      checkTime: '2024-01-15 14:30:00',
      bloodPressure: '125/82',
      heartRate: '75',
      temperature: '36.6',
      bloodSugar: '6.2',
      oxygenSaturation: '98',
      status: 'normal',
      remarks: '各项指标正常，老人精神状态良好',
      operatorName: '李小红'
    },
    {
      id: 2,
      elderlyId: '1',
      checkTime: '2024-01-14 09:00:00',
      bloodPressure: '140/90',
      heartRate: '82',
      temperature: '36.8',
      bloodSugar: '7.1',
      oxygenSaturation: '96',
      status: 'attention',
      remarks: '血压偏高，需要关注，已通知医生',
      operatorName: '李小红'
    },
    {
      id: 3,
      elderlyId: '1',
      checkTime: '2024-01-13 16:00:00',
      bloodPressure: '120/78',
      heartRate: '70',
      temperature: '36.4',
      bloodSugar: '5.8',
      oxygenSaturation: '99',
      status: 'normal',
      remarks: '健康状况良好',
      operatorName: '李小红'
    }
  ],
  '2': [ // 王爷爷
    {
      id: 4,
      elderlyId: '2',
      checkTime: '2024-01-15 10:00:00',
      bloodPressure: '160/95',
      heartRate: '88',
      temperature: '36.9',
      bloodSugar: '8.2',
      oxygenSaturation: '94',
      status: 'attention',
      remarks: '血压较高，心率偏快，需要密切监测',
      operatorName: '李小红'
    },
    {
      id: 5,
      elderlyId: '2',
      checkTime: '2024-01-14 15:30:00',
      bloodPressure: '155/92',
      heartRate: '85',
      temperature: '36.7',
      bloodSugar: '7.8',
      oxygenSaturation: '95',
      status: 'attention',
      remarks: '血压持续偏高，已调整用药',
      operatorName: '李小红'
    }
  ],
  '3': [ // 刘奶奶
    {
      id: 6,
      elderlyId: '3',
      checkTime: '2024-01-15 11:00:00',
      bloodPressure: '118/75',
      heartRate: '68',
      temperature: '36.5',
      bloodSugar: '5.5',
      oxygenSaturation: '99',
      status: 'normal',
      remarks: '各项指标正常，状态良好',
      operatorName: '张护士'
    },
    {
      id: 7,
      elderlyId: '3',
      checkTime: '2024-01-14 11:00:00',
      bloodPressure: '115/72',
      heartRate: '65',
      temperature: '36.3',
      bloodSugar: '5.2',
      oxygenSaturation: '98',
      status: 'normal',
      remarks: '健康状况稳定',
      operatorName: '张护士'
    }
  ],
  '4': [ // 陈爷爷
    {
      id: 8,
      elderlyId: '4',
      checkTime: '2024-01-15 09:30:00',
      bloodPressure: '145/88',
      heartRate: '78',
      temperature: '36.8',
      bloodSugar: '6.8',
      oxygenSaturation: '96',
      status: 'attention',
      remarks: '帕金森症状稳定，血压略高',
      operatorName: '张护士'
    }
  ],
  '5': [ // 李奶奶
    {
      id: 9,
      elderlyId: '5',
      checkTime: '2024-01-15 08:00:00',
      bloodPressure: '110/70',
      heartRate: '72',
      temperature: '36.4',
      bloodSugar: '6.5',
      oxygenSaturation: '98',
      status: 'normal',
      remarks: '糖尿病控制良好，各项指标正常',
      operatorName: '王美丽'
    }
  ],
  '6': [ // 赵爷爷
    {
      id: 10,
      elderlyId: '6',
      checkTime: '2024-01-15 07:30:00',
      bloodPressure: '170/100',
      heartRate: '92',
      temperature: '37.1',
      bloodSugar: '7.5',
      oxygenSaturation: '92',
      status: 'abnormal',
      remarks: '血压很高，体温偏高，需要紧急处理',
      operatorName: '王美丽'
    }
  ],
  '7': [ // 孙奶奶
    {
      id: 11,
      elderlyId: '7',
      checkTime: '2024-01-15 12:00:00',
      bloodPressure: '122/78',
      heartRate: '70',
      temperature: '36.5',
      bloodSugar: '5.8',
      oxygenSaturation: '97',
      status: 'normal',
      remarks: '健康状况良好，关节炎症状轻微',
      operatorName: '赵护士'
    }
  ],
  '8': [ // 周爷爷
    {
      id: 12,
      elderlyId: '8',
      checkTime: '2024-01-15 13:00:00',
      bloodPressure: '135/85',
      heartRate: '76',
      temperature: '36.6',
      bloodSugar: '6.0',
      oxygenSaturation: '95',
      status: 'normal',
      remarks: '支气管炎症状稳定，整体状况良好',
      operatorName: '赵护士'
    }
  ]
}

// 饮食记录数据
export const dietRecordsData = {
  '1': [ // 张奶奶
    {
      id: 1,
      elderlyId: '1',
      mealDate: '2024-01-15',
      mealType: 'breakfast',
      mealTime: '07:45',
      appetite: 'good',
      waterIntake: 200,
      needAssistance: false,
      specialSituations: [],
      remarks: '用餐正常，精神状态良好',
      operatorName: '李小红'
    },
    {
      id: 2,
      elderlyId: '1',
      mealDate: '2024-01-15',
      mealType: 'lunch',
      mealTime: '12:15',
      appetite: 'normal',
      waterIntake: 300,
      needAssistance: false,
      specialSituations: [],
      remarks: '食量正常',
      operatorName: '李小红'
    },
    {
      id: 3,
      elderlyId: '1',
      mealDate: '2024-01-14',
      mealType: 'dinner',
      mealTime: '18:30',
      appetite: 'poor',
      waterIntake: 150,
      needAssistance: true,
      specialSituations: ['食欲不振', '需要协助'],
      remarks: '食欲不佳，已通知营养师调整菜谱',
      operatorName: '李小红'
    }
  ],
  '2': [ // 王爷爷
    {
      id: 4,
      elderlyId: '2',
      mealDate: '2024-01-15',
      mealType: 'breakfast',
      mealTime: '08:00',
      appetite: 'normal',
      waterIntake: 180,
      needAssistance: true,
      specialSituations: ['需要协助'],
      remarks: '需要协助用餐，食量正常',
      operatorName: '李小红'
    }
  ],
  '3': [ // 刘奶奶
    {
      id: 5,
      elderlyId: '3',
      mealDate: '2024-01-15',
      mealType: 'breakfast',
      mealTime: '07:30',
      appetite: 'good',
      waterIntake: 220,
      needAssistance: false,
      specialSituations: [],
      remarks: '用餐良好，无异常',
      operatorName: '张护士'
    }
  ]
}

// 护理记录数据
export const careRecordsData = {
  '1': [ // 张奶奶
    {
      id: 1,
      elderlyId: '1',
      careTime: '2024-01-15 14:30:00',
      careType: 'daily',
      urgency: 'normal',
      duration: 30,
      careItems: ['洗漱', '翻身', '按摩'],
      elderlyStatus: 'good',
      description: '协助老人完成日常洗漱，进行定时翻身护理，腿部按摩放松',
      remarks: '老人配合度良好，精神状态佳',
      operatorName: '李小红'
    },
    {
      id: 2,
      elderlyId: '1',
      careTime: '2024-01-15 09:00:00',
      careType: 'medical',
      urgency: 'urgent',
      duration: 45,
      careItems: ['换药', '测量生命体征'],
      elderlyStatus: 'attention',
      description: '更换伤口敷料，测量血压、体温等生命体征',
      remarks: '伤口愈合良好，血压稍高需要关注',
      operatorName: '李小红'
    }
  ],
  '2': [ // 王爷爷
    {
      id: 3,
      elderlyId: '2',
      careTime: '2024-01-15 10:30:00',
      careType: 'medical',
      urgency: 'urgent',
      duration: 60,
      careItems: ['用药管理', '血压监测'],
      elderlyStatus: 'attention',
      description: '协助服药，密切监测血压变化',
      remarks: '血压控制需要加强，已联系医生',
      operatorName: '李小红'
    }
  ]
}

// 家属沟通记录数据
export const communicationRecordsData = {
  '1': [ // 张奶奶
    {
      id: 1,
      elderlyId: '1',
      communicationTime: '2024-01-15 14:30:00',
      type: 'phone',
      familyMemberName: '张小明',
      duration: 15,
      topic: '老人健康状况汇报',
      summary: '向家属汇报了老人近期的健康状况，包括血压控制情况和日常生活状态。家属对护理工作表示满意。',
      familyFeedback: '感谢护理人员的细心照顾，希望继续保持。',
      followUpRequired: false,
      followUpDescription: '',
      operatorName: '李小红'
    },
    {
      id: 2,
      elderlyId: '1',
      communicationTime: '2024-01-12 10:00:00',
      type: 'wechat',
      familyMemberName: '李小红',
      duration: null,
      topic: '营养餐调整讨论',
      summary: '与家属讨论老人的饮食偏好，调整营养餐搭配。家属提供了老人喜欢的食物清单。',
      familyFeedback: '希望能够增加老人喜欢的家常菜，减少过于清淡的食物。',
      followUpRequired: true,
      followUpDescription: '联系营养师调整菜谱，一周后反馈效果',
      operatorName: '李小红'
    }
  ]
}

// 根据老人ID获取健康记录
export const getHealthRecordsByElderlyId = (elderlyId) => {
  return healthRecordsData[elderlyId] || []
}

// 根据老人ID获取饮食记录
export const getDietRecordsByElderlyId = (elderlyId) => {
  return dietRecordsData[elderlyId] || []
}

// 根据老人ID获取护理记录
export const getCareRecordsByElderlyId = (elderlyId) => {
  return careRecordsData[elderlyId] || []
}

// 根据老人ID获取家属沟通记录
export const getCommunicationRecordsByElderlyId = (elderlyId) => {
  return communicationRecordsData[elderlyId] || []
}
