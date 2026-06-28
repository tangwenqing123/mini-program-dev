// 存储工具类 - 封装记账记录的数据操作
const STORAGE_KEY = 'records';

// 获取全部记录
function getRecords() {
  try {
    const data = wx.getStorageSync(STORAGE_KEY);
    if (!data) return [];
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.error('getRecords 错误:', e);
    return [];
  }
}

// 保存单条记录
function saveRecord(record) {
  if (!record) return;
  try {
    const records = getRecords();
    records.push(record);
    wx.setStorageSync(STORAGE_KEY, records);
    console.log('保存成功, 当前记录数:', records.length);
  } catch (e) {
    console.error('saveRecord 错误:', e);
    throw e;
  }
}

// 根据ID删除记录
function deleteRecord(id) {
  if (!id && id !== 0) return;
  try {
    const records = getRecords();
    const newRecords = records.filter(item => item && item.id !== id);
    wx.setStorageSync(STORAGE_KEY, newRecords);
    console.log('删除成功, 剩余记录数:', newRecords.length);
  } catch (e) {
    console.error('deleteRecord 错误:', e);
    throw e;
  }
}

// 获取指定年月的所有记录
function getMonthRecords(year, month) {
  if (!year || !month) return [];
  const records = getRecords();
  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  return records.filter(item => item && item.date && item.date.startsWith(monthStr));
}

// 直接覆盖写入记录数组
function updateRecords(records) {
  if (!Array.isArray(records)) return;
  try {
    wx.setStorageSync(STORAGE_KEY, records);
  } catch (e) {
    console.error('updateRecords 错误:', e);
    throw e;
  }
}

// 导出模块
module.exports = {
  getRecords,
  saveRecord,
  deleteRecord,
  getMonthRecords,
  updateRecords
};
