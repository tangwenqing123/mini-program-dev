const STORAGE = require('../../utils/storage.js')

Page({
  data: {
    habits: [],
    showModal: false,
    newHabit: {
      name: '',
      targetDays: ''
    }
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  loadData() {
    const habits = STORAGE.getHabits()
    const habitsWithStats = habits.map(habit => {
      const stats = STORAGE.getStatistics(habit.id)
      const checkedToday = STORAGE.isCheckedToday(habit.id)
      const progress = Math.min((stats.totalDays / habit.targetDays) * 100, 100)
      
      return {
        ...habit,
        checkedToday,
        totalDays: stats.totalDays,
        completedDays: stats.totalDays,
        consecutiveDays: stats.consecutiveDays,
        maxConsecutiveDays: stats.maxConsecutiveDays,
        progress: Math.round(progress)
      }
    })
    this.setData({ habits: habitsWithStats })
  },

  showAddModal() {
    this.setData({ 
      showModal: true,
      newHabit: { name: '', targetDays: '' }
    })
  },

  hideAddModal() {
    this.setData({ showModal: false })
  },

  onNameInput(e) {
    this.setData({
      'newHabit.name': e.detail.value
    })
  },

  onTargetDaysInput(e) {
    this.setData({
      'newHabit.targetDays': e.detail.value
    })
  },

  addHabit() {
    const { name, targetDays } = this.data.newHabit
    
    if (!name.trim()) {
      wx.showToast({ title: '请输入项目名称', icon: 'none' })
      return
    }
    
    if (!targetDays || parseInt(targetDays) <= 0) {
      wx.showToast({ title: '请输入有效的目标天数', icon: 'none' })
      return
    }

    STORAGE.addHabit({
      name: name.trim(),
      targetDays: parseInt(targetDays)
    })

    this.hideAddModal()
    this.loadData()

    wx.showToast({ title: '添加成功', icon: 'success' })
  },

  handleCheckin(e) {
    const projectId = parseInt(e.currentTarget.dataset.id)
    const habit = this.data.habits.find(h => h.id === projectId)
    
    if (habit.checkedToday) {
      wx.showToast({ title: '今天已经打卡过了', icon: 'none' })
      return
    }

    wx.showModal({
      title: '打卡',
      editable: true,
      placeholderText: '添加备注（可选）',
      success: (res) => {
        if (res.confirm) {
          const note = res.content || ''
          const result = STORAGE.addCheckin({ projectId, note })
          
          if (result.success) {
            wx.showToast({ title: '打卡成功', icon: 'success' })
            this.loadData()
          } else {
            wx.showToast({ title: result.message, icon: 'none' })
          }
        }
      }
    })
  },

  goToDetail(e) {
    const projectId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${projectId}`
    })
  }
})