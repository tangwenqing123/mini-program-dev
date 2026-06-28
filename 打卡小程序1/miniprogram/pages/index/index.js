// pages/index/index.js
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 统计数据
    totalIncome: '0.00',
    totalExpense: '0.00',
    balance: '0.00',
    // 记录分组列表
    groupedRecords: [],
    // 空状态标志
    isEmpty: true
  },

  onLoad() {
    console.log('首页加载');
  },

  onReady() {
    console.log('首页渲染完成');
    this.loadData();
  },

  onShow() {
    console.log('首页显示');
    // 短暂延迟后刷新数据
    setTimeout(() => {
      this.loadData();
    }, 200);
  },

  onPullDownRefresh() {
    console.log('下拉刷新');
    this.loadData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 300);
  },

  // 加载数据
  loadData() {
    console.log('加载数据开始');
    let records = [];

    try {
      const result = storage.getRecords();
      records = result || [];
      console.log('获取记录数:', records.length);
    } catch (e) {
      console.error('获取记录失败:', e);
    }

    // 确保是数组
    if (!Array.isArray(records)) {
      records = [];
    }

    // 按日期降序排序
    try {
      records = records.slice().sort((a, b) => {
        const dateA = a && a.date ? new Date(a.date) : new Date(0);
        const dateB = b && b.date ? new Date(b.date) : new Date(0);
        return dateB - dateA;
      });
    } catch (e) {
      console.error('排序失败:', e);
    }

    // 分组
    const groupedRecords = this.groupRecordsByDate(records);

    // 计算本月统计
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    let monthRecords = [];
    try {
      monthRecords = storage.getMonthRecords(year, month) || [];
    } catch (e) {
      console.error('获取月度记录失败:', e);
    }

    let totalIncome = 0;
    let totalExpense = 0;

    if (Array.isArray(monthRecords)) {
      monthRecords.forEach(record => {
        if (record && record.type === 'income') {
          totalIncome += Number(record.amount) || 0;
        } else if (record && record.type === 'expense') {
          totalExpense += Number(record.amount) || 0;
        }
      });
    }

    const incomeStr = totalIncome.toFixed(2);
    const expenseStr = totalExpense.toFixed(2);
    const balanceStr = (totalIncome - totalExpense).toFixed(2);

    console.log('统计数据:', { income: incomeStr, expense: expenseStr, balance: balanceStr });

    this.setData({
      groupedRecords: groupedRecords,
      isEmpty: groupedRecords.length === 0,
      totalIncome: incomeStr,
      totalExpense: expenseStr,
      balance: balanceStr
    });

    console.log('数据加载完成');
  },

  // 按日期分组记录
  groupRecordsByDate(records) {
    if (!records || records.length === 0) {
      return [];
    }

    const today = this.getTodayStr();
    const yesterday = this.getYesterdayStr();

    const groups = {
      '今天': [],
      '昨天': [],
      '更早': []
    };

    records.forEach(record => {
      if (!record || !record.date) return;

      if (record.date === today) {
        groups['今天'].push(record);
      } else if (record.date === yesterday) {
        groups['昨天'].push(record);
      } else {
        groups['更早'].push(record);
      }
    });

    // 过滤空分组
    const result = [];
    if (groups['今天'].length > 0) result.push({ title: '今天', list: groups['今天'] });
    if (groups['昨天'].length > 0) result.push({ title: '昨天', list: groups['昨天'] });
    if (groups['更早'].length > 0) result.push({ title: '更早', list: groups['更早'] });

    return result;
  },

  // 获取今天的日期字符串
  getTodayStr() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 获取昨天的日期字符串
  getYesterdayStr() {
    const now = new Date();
    now.setDate(now.getDate() - 1);
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 长按删除记录
  handleDelete(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;

    wx.showModal({
      title: '提示',
      content: '确定删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            storage.deleteRecord(id);
            this.loadData();
            wx.showToast({ title: '删除成功', icon: 'success' });
          } catch (e) {
            console.error('删除失败:', e);
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  // 跳转到添加页面
  goToAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    });
  }
});
