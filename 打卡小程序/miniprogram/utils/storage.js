var STORAGE_KEY = 'records';

function getRecords() {
  try {
    var data = wx.getStorageSync(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('读取记录失败', e);
    return [];
  }
}

function saveRecord(record) {
  var records = getRecords();
  records.push(record);
  try {
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (e) {
    console.error('保存记录失败', e);
    return false;
  }
}

function deleteRecord(id) {
  var records = getRecords();
  var newRecords = [];
  for (var i = 0; i < records.length; i++) {
    if (records[i].id !== id) {
      newRecords.push(records[i]);
    }
  }
  try {
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(newRecords));
    return true;
  } catch (e) {
    console.error('删除记录失败', e);
    return false;
  }
}

module.exports = {
  getRecords: getRecords,
  saveRecord: saveRecord,
  deleteRecord: deleteRecord
};
