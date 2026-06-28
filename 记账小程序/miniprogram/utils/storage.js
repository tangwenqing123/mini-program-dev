const DATE_UTIL = require('./date.js')

const HABITS_KEY = 'habits'
const CHECKINS_KEY = 'checkins'

function getHabits() {
  try {
    const data = wx.getStorageSync(HABITS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveHabits(habits) {
  wx.setStorageSync(HABITS_KEY, JSON.stringify(habits))
}

function getCheckins() {
  try {
    const data = wx.getStorageSync(CHECKINS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveCheckins(checkins) {
  wx.setStorageSync(CHECKINS_KEY, JSON.stringify(checkins))
}

function addHabit(habit) {
  const habits = getHabits()
  const newHabit = {
    id: Date.now(),
    name: habit.name,
    targetDays: habit.targetDays,
    createdAt: DATE_UTIL.getToday()
  }
  habits.push(newHabit)
  saveHabits(habits)
  return newHabit
}

function deleteHabit(habitId) {
  const habits = getHabits().filter(h => h.id !== habitId)
  const checkins = getCheckins().filter(c => c.projectId !== habitId)
  saveHabits(habits)
  saveCheckins(checkins)
}

function addCheckin(checkin) {
  const checkins = getCheckins()
  const today = DATE_UTIL.getToday()
  
  const exists = checkins.some(c => c.projectId === checkin.projectId && c.date === today)
  if (exists) {
    return { success: false, message: '今天已经打卡过了' }
  }
  
  const newCheckin = {
    id: Date.now(),
    projectId: checkin.projectId,
    date: today,
    note: checkin.note || '',
    createdAt: new Date().toISOString()
  }
  
  checkins.push(newCheckin)
  saveCheckins(checkins)
  return { success: true, message: '打卡成功', data: newCheckin }
}

function getCheckinsByProject(projectId) {
  return getCheckins().filter(c => c.projectId === projectId)
}

function isCheckedToday(projectId) {
  const today = DATE_UTIL.getToday()
  const checkins = getCheckinsByProject(projectId)
  return checkins.some(c => c.date === today)
}

function getStatistics(projectId) {
  const checkins = getCheckinsByProject(projectId)
  const checkinDates = checkins.map(c => c.date)
  
  const totalDays = checkins.length
  const consecutiveDays = DATE_UTIL.getConsecutiveDays(checkinDates)
  const maxConsecutiveDays = DATE_UTIL.getMaxConsecutiveDays(checkinDates)
  
  return {
    totalDays,
    consecutiveDays,
    maxConsecutiveDays
  }
}

function getCheckinByDate(projectId, date) {
  const checkins = getCheckinsByProject(projectId)
  return checkins.find(c => c.date === date)
}

module.exports = {
  getHabits,
  saveHabits,
  getCheckins,
  saveCheckins,
  addHabit,
  deleteHabit,
  addCheckin,
  getCheckinsByProject,
  isCheckedToday,
  getStatistics,
  getCheckinByDate
}