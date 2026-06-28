var storage = require('../../utils/storage.js');

Page({
  data: {
    type: 'expense',
    amount: '',
    selectedCategory: '',
    remark: '',
    date: '',
    categories: {
      income: ['工资', '奖金', '理财', '其他'],
      expense: ['餐饮', '交通', '购物', '娱乐', '医疗', '其他']
    }
  },

  onLoad: function() {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth() + 1;
    if (month < 10) month = '0' + month;
    var day = now.getDate();
    if (day < 10) day = '0' + day;
    var date = year + '-' + month + '-' + day;
    this.setData({
      date: date,
      selectedCategory: '餐饮'
    });
  },

  switchType: function(e) {
    var type = e.currentTarget.dataset.type;
    this.setData({
      type: type
    });
    if (type === 'income') {
      this.setData({ selectedCategory: '工资' });
    } else {
      this.setData({ selectedCategory: '餐饮' });
    }
  },

  onAmountInput: function(e) {
    var value = e.detail.value;
    value = value.replace(/[^\d.]/g, '');
    var parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts[1];
    }
    if (parts[1] && parts[1].length > 2) {
      value = parts[0] + '.' + parts[1].slice(0, 2);
    }
    this.setData({ amount: value });
  },

  selectCategory: function(e) {
    var category = e.currentTarget.dataset.category;
    this.setData({ selectedCategory: category });
  },

  onRemarkInput: function(e) {
    this.setData({ remark: e.detail.value });
  },

  onDateChange: function(e) {
    this.setData({ date: e.detail.value });
  },

  getCategoryIcon: function(category) {
    var icons = {
      '工资': '💼', '奖金': '🎁', '理财': '📊',
      '餐饮': '🍜', '交通': '🚗', '购物': '🛍️',
      '娱乐': '🎮', '医疗': '🏥', '其他': '📌'
    };
    return icons[category] || '📌';
  },

  getCurrentCategories: function() {
    if (this.data.type === 'income') {
      return this.data.categories.income;
    }
    return this.data.categories.expense;
  },

  onSave: function() {
    var amount = this.data.amount;
    var type = this.data.type;
    var selectedCategory = this.data.selectedCategory;
    var remark = this.data.remark;
    var date = this.data.date;
    
    var numAmount = parseFloat(amount);
    if (!amount || numAmount <= 0) {
      wx.showToast({
        title: '请输入有效金额',
        icon: 'none'
      });
      return;
    }

    var record = {
      id: Date.now(),
      amount: numAmount,
      type: type,
      category: selectedCategory,
      remark: remark || '',
      date: date
    };

    storage.saveRecord(record);
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
    setTimeout(function() {
      wx.navigateBack();
    }, 1000);
  }
});
