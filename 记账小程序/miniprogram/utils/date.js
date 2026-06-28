const FORMAT_MAP = {
  'YYYY': (date) => date.getFullYear(),
  'MM': (date) => String(date.getMonth() + 1).padStart(2, '0'),
  'DD': (date) => String(date.getDate()).padStart(2, '0'),
  'HH': (date) => String(date.getHours()).padStart(2, '0'),
  'mm': (date) => String(date.getMinutes()).padStart(2, '0'),
  'ss': (date) => String(date.getSeconds()).padStart(2, '0')
}

function formatDate(date, pattern = 'YYYY-MM-DD') {
  if (!(date instanceof Date)) {
    date = new Date(date)
  }
  return pattern.replace(/YYYY|MM|DD|HH|mm|ss/g, (match) => FORMAT_MAP[match](date))
}

function getToday() {
  return formatDate(new Date())
}

function getMonthDays(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function isSameDay(date1, date2) {
  return formatDate(date1) === formatDate(date2)
}

function getDateArray(year, month) {
  const result = []
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDay = firstDay.getDay()
  const daysInMonth = lastDay.getDate()
  
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = startDay - 1; i >= 0; i--) {
    result.push({
      day: prevMonthLastDay - i,
      currentMonth: false,
      date: formatDate(new Date(year, month - 1, prevMonthLastDay - i))
    })
  }
  
  for (let i = 1; i <= daysInMonth; i++) {
    result.push({
      day: i,
      currentMonth: true,
      date: formatDate(new Date(year, month, i))
    })
  }
  
  const remaining = 42 - result.length
  for (let i = 1; i <= remaining; i++) {
    result.push({
      day: i,
      currentMonth: false,
      date: formatDate(new Date(year, month + 1, i))
    })
  }
  
  return result
}

function getConsecutiveDays(checkinDates, fromDate = getToday()) {
  if (!checkinDates || checkinDates.length === 0) return 0
  
  const dateSet = new Set(checkinDates)
  let consecutive = 0
  let current = fromDate
  
  while (dateSet.has(current)) {
    consecutive++
    const dateObj = new Date(current)
    dateObj.setDate(dateObj.getDate() - 1)
    current = formatDate(dateObj)
  }
  
  return consecutive
}

function getMaxConsecutiveDays(checkinDates) {
  if (!checkinDates || checkinDates.length === 0) return 0
  
  const sortedDates = [...checkinDates].sort()
  let maxConsecutive = 0
  let currentConsecutive = 1
  
  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = new Date(sortedDates[i - 1])
    const currDate = new Date(sortedDates[i])
    const diffDays = (currDate - prevDate) / (1000 * 60 * 60 * 24)
    
    if (diffDays === 1) {
      currentConsecutive++
    } else {
      maxConsecutive = Math.max(maxConsecutive, currentConsecutive)
      currentConsecutive = 1
    }
  }
  
  return Math.max(maxConsecutive, currentConsecutive)
}

module.exports = {
  formatDate,
  getToday,
  getMonthDays,
  isSameDay,
  getDateArray,
  getConsecutiveDays,
  getMaxConsecutiveDays
}