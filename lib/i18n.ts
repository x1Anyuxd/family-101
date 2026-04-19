/**
 * 简体中文翻译和常量
 */

export const i18n = {
  // 标签页
  tabs: {
    home: '首页',
    records: '记录',
    statistics: '统计',
    budget: '预算',
    settings: '设置',
  },

  // 首页
  home: {
    title: '家庭记账',
    income: '收入',
    expense: '支出',
    balance: '结余',
    recentTransactions: '最近记账',
    viewAll: '查看全部',
    noTransactions: '本月暂无记账',
    tapToAdd: '点击下方按钮新增一笔记账',
    addTransaction: '记账',
  },

  // 记账页
  addTransaction: {
    title: '新增记账',
    income: '收入',
    expense: '支出',
    takePhoto: '拍照',
    selectPhoto: '相冊',
    category: '分类',
    date: '日期',
    note: '备注',
    save: '保存',
    cancel: '取消',
    enterAmount: '请输入金额',
    selectCategory: '选择分类',
    optional: '选填',
  },

  // 记录页
  records: {
    title: '记录',
    month: '月',
    export: '导出',
    delete: '删除',
    noRecords: '暂无记录',
    confirmDelete: '确定删除此记账？',
    deleteSuccess: '删除成功',
  },

  // 统计页
  statistics: {
    title: '统计',
    weeklyTrend: '周度趋势',
    categoryBreakdown: '分类占比',
    income: '收入',
    expense: '支出',
    noData: '暂无数据',
  },

  // 预算页
  budget: {
    title: '预算',
    addBudget: '新增预算',
    editBudget: '编辑预算',
    setBudget: '设置预算',
    spent: '已用',
    remaining: '剩余',
    overBudget: '已超支',
    noBudget: '暂无预算',
  },

  // 设置页
  settings: {
    title: '设置',
    theme: '主题',
    language: '语言',
    about: '关于',
    version: '版本',
    selectTheme: '选择主题',
  },

  // 分类
  categories: {
    food: '餐饮',
    transport: '交通',
    shopping: '购物',
    housing: '住房',
    entertain: '娱乐',
    medical: '医疗',
    education: '教育',
    utilities: '水电',
    clothing: '服饰',
    other_exp: '其他',
    salary: '薪资',
    bonus: '奖金',
    investment: '投资',
    other_inc: '其他',
  },

  // 通用
  common: {
    confirm: '确定',
    cancel: '取消',
    delete: '删除',
    edit: '编辑',
    add: '新增',
    save: '保存',
    close: '关闭',
    loading: '加载中...',
    error: '错误',
    success: '成功',
    warning: '警告',
    noData: '暂无数据',
    empty: '空',
  },

  // 消息
  messages: {
    deleteSuccess: '删除成功',
    saveSucess: '保存成功',
    exportSuccess: '导出成功',
    exportFailed: '导出失败',
    invalidAmount: '请输入有效金额',
    selectCategory: '请选择分类',
    selectDate: '请选择日期',
    confirmDelete: '确定要删除吗？',
    noTransactions: '暂无交易记录',
    recognizing: '正在识别账单...',
    recognitionFailed: '识别失败',
  },
};

export default i18n;
