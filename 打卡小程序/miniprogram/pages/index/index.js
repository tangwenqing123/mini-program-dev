var storage = require('../../utils/storage.js');

Page({
  data: {
    records: [],
    groupedRecords: [],
    monthlyIncome: '0.00',
    monthlyExpense: '0.00',
    monthlyBalance: '0.00'
  },

  onLoad: function() {
    this.loadData();
  },

  onShow: function() {},

  onPullDownRefresh: function() {
    this.loadData();
    wx.stopPullDownRefresh();
  },

  loadData: function() {
    var records = storage.getRecords();
    records.sort(function(a, b) {
      return b.id - a.id;
    });
    var stats = this.calculateMonthlyStats(records);
    var grouped = this.groupRecordsByDate(records);
    this.setData({
      records: records,
      groupedRecords: grouped,
      monthlyIncome: stats.monthlyIncome,
      monthlyExpense: stats.monthlyExpense,
      monthlyBalance: stats.monthlyBalance
    });
  },

  calculateMonthlyStats: function(records) {
    var now = new Date();
    var currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    var monthRecords = [];
    for (var i = 0; i < records.length; i++) {
      if (records[i].date.indexOf(currentMonth) === 0) {
        monthRecords.push(records[i]);
      }
    }
    
    var income = 0;
    var expense = 0;
    
    for (var i = 0; i < monthRecords.length; i++) {
      var r = monthRecords[i];
      if (r.type === 'income') {
        income += r.amount;
      } else {
        expense += r.amount;
      }
    }
    
    var balance = income - expense;
    
    return {
      monthlyIncome: income.toFixed(2),
      monthlyExpense: expense.toFixed(2),
      monthlyBalance: balance.toFixed(2)
    };
  },

  groupRecordsByDate: function(records) {
    var today = new Date();
    var todayStr = this.formatDate(today);
    var yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    var yesterdayStr = this.formatDate(yesterday);
    
    var todayGroup = [];
    var yesterdayGroup = [];
    var otherGroup = [];
    
    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      if (record.date === todayStr) {
        todayGroup.push(record);
      } else if (record.date === yesterdayStr) {
        yesterdayGroup.push(record);
      } else {
        otherGroup.push(record);
      }
    }
    
    var result = [];
    if (todayGroup.length > 0) {
      result.push({ key: '今天', records: todayGroup });
    }
    if (yesterdayGroup.length > 0) {
      result.push({ key: '昨天', records: yesterdayGroup });
    }
    if (otherGroup.length > 0) {
      result.push({ key: '更早', records: otherGroup });
    }
    return result;
  },

  formatDate: function(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  },

  getCategoryIcon: function(category) {
    var icons = {
      '工资': '💼', '奖金': '🎁', '理财': '📊',
      '餐饮': '🍜', '交通': '🚗', '购物': '🛍️',
      '娱乐': '🎮', '医疗': '🏥', '其他': '📌'
    };
    return icons[category] || '📌';
  },

  goToAdd: function() {
    wx.navigateTo({ url: '/pages/add/add' });
  },

  handleLongPress: function(e) {
    var id = parseInt(e.currentTarget.dataset.id);
    var that = this;
    wx.showModal({
      title: '提示',
      content: '确定删除这条记录吗？',
      success: function(res) {
        if (res.confirm) {
          storage.deleteRecord(id);
          that.loadData();
          wx.showToast({ title: '删除成功', icon: 'success' });
        }
      }
    });
  }
});
