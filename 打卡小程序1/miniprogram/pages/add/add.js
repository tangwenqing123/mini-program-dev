// pages/add/add.js
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 当前类型：income-收入 expense-支出
    currentType: 'expense',
    // 金额
    amount: '',
    // 选中的分类
    selectedCategory: '餐饮',
    // 备注
    remark: '',
    // 日期
    date: '',
    // 分类列表
    categories: {
      income: ['工资', '奖金', '理财', '其他'],
      expense: ['餐饮', '交通', '购物', '娱乐', '医疗', '其他']
    },
    // 分类图标映射
    categoryIcons: {
      '餐饮': '🍜', '交通': '🚗', '购物': '🛍️', '娱乐': '🎮',
      '医疗': '🏥', '其他': '📝', '工资': '💰', '奖金': '🎁', '理财': '📈'
    }
  },

  onLoad() {
    // 初始化日期为今天
    const today = this.formatDate(new Date());
    this.setData({ date: today });
  },

  // 切换类型（收入/支出）
  switchType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      currentType: type,
      selectedCategory: this.data.categories[type][0]
    });
  },

  // 输入金额
  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
  },

  // 输入备注
  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  // 选择日期
  onDateChange(e) {
    this.setData({ date: e.detail.value });
  },

  // 选择分类
  selectCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ selectedCategory: category });
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 保存记录
  onSave() {
    const { amount, currentType, selectedCategory, remark, date } = this.data;

    // 校验金额
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      wx.showToast({ title: '请输入有效金额', icon: 'none' });
      return;
    }

    // 创建记录对象
    const record = {
      id: Date.now(),
      amount: parsedAmount,
      type: currentType,
      category: selectedCategory,
      remark: remark ? remark.trim() : '',
      date: date
    };

    try {
      storage.saveRecord(record);
      wx.showToast({ title: '保存成功', icon: 'success' });

      // 延迟返回
      setTimeout(() => {
        wx.navigateBack();
      }, 300);
    } catch (e) {
      console.error('保存失败:', e);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  }
});
