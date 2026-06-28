const STORAGE = require('../../utils/storage.js')
const DATE_UTIL = require('../../utils/date.js')

Page({
  data: {
    projectId: null,
    habit: null,
    stats: {
      totalDays: 0,
      consecutiveDays: 0,
      maxConsecutiveDays: 0
    },
    progress: 0,
    checkedToday: false,
    checkins: [],
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(),
    calendarDays: [],
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    today: DATE_UTIL.getToday()
  },

  onLoad(options) {
    if (options && options.id) {
      this.setData({ projectId: parseInt(options.id) })
      this.loadData()
    }
  },

  onShow() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  loadData() {
    const { projectId } = this.data
    
    if (!projectId) return

    const habits = STORAGE.getHabits()
    const habit = habits.find(h => h.id === projectId)
    
    if (!habit) {
      wx.showToast({ title: '项目不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }

    const stats = STORAGE.getStatistics(projectId)
    const checkins = STORAGE.getCheckinsByProject(projectId)
    const checkedToday = STORAGE.isCheckedToday(projectId)
    const progress = Math.min((stats.totalDays / habit.targetDays) * 100, 100)

    checkins.sort((a, b) => new Date(b.date) - new Date(a.date))

    this.setData({
      habit,
      stats,
      checkedToday,
      progress: Math.round(progress),
      checkins
    })

    this.updateCalendar()
  },

  updateCalendar() {
    const { currentYear, currentMonth } = this.data
    const calendarDays = DATE_UTIL.getDateArray(currentYear, currentMonth)
    this.setData({ calendarDays })
  },

  prevMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 0) {
      currentYear--
      currentMonth = 11
    } else {
      currentMonth--
    }
    this.setData({ currentYear, currentMonth })
    this.updateCalendar()
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 11) {
      currentYear++
      currentMonth = 0
    } else {
      currentMonth++
    }
    this.setData({ currentYear, currentMonth })
    this.updateCalendar()
  },

  isCheckedDate(date) {
    return this.data.checkins.some(c => c.date === date)
  },

  isToday(date) {
    return date === this.data.today
  },

  onDateClick(e) {
    const date = e.currentTarget.dataset.date
    const checkin = STORAGE.getCheckinByDate(this.data.projectId, date)
    
    if (checkin) {
      wx.showModal({
        title: date,
        content: checkin.note || '无备注',
        showCancel: false
      })
    }
  },

  showRecordDetail(e) {
    const { date, note } = e.currentTarget.dataset
    wx.showModal({
      title: date,
      content: note || '无备注',
      showCancel: false
    })
  },

  formatDay(dateStr) {
    return dateStr.split('-')[2]
  },

  formatMonth(dateStr) {
    const parts = dateStr.split('-')
    return `${parts[1]}月${parts[2]}日`
  },

  handleCheckin() {
    if (this.data.checkedToday) {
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
          const result = STORAGE.addCheckin({ 
            projectId: this.data.projectId, 
            note 
          })
          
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

  showDeleteConfirm() {
    wx.showModal({
      title: '删除项目',
      content: '确定要删除这个打卡项目吗？删除后所有打卡记录将被清除。',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          STORAGE.deleteHabit(this.data.projectId)
          wx.showToast({ title: '删除成功', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 1500)
        }
      }
    })
  }
})