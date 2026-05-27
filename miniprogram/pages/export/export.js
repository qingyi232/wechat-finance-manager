Page({
  data: {
    startDate: '',
    endDate: '',
    includeRemark: true,
    includeSummary: true
  },

  onLoad() {
    const now = new Date();
    const year = now.getFullYear();
    const mon = (now.getMonth() + 1).toString().padStart(2, '0');
    const lastMon = now.getMonth() === 0
      ? `${year - 1}-12`
      : `${year}-${now.getMonth().toString().padStart(2, '0')}`;
    this.setData({
      startDate: lastMon,
      endDate: `${year}-${mon}`
    });
  },

  bindStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
  },

  bindEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
  },

  toggleRemark(e) {
    this.setData({ includeRemark: e.detail.value });
  },

  toggleSummary(e) {
    this.setData({ includeSummary: e.detail.value });
  },

  startExport() {
    const { startDate, endDate, includeRemark, includeSummary } = this.data;
    
    wx.showLoading({ title: '正在导出数据...' });
    
    wx.cloud.callFunction({
      name: 'exportBills',
      data: { startDate, endDate, includeRemark, includeSummary }
    }).then(res => {
      if (res.result && res.result.success) {
        const fileID = res.result.fileID;
        // 下载并打开文件
        wx.cloud.downloadFile({
          fileID: fileID,
          success: res => {
            wx.hideLoading();
            wx.openDocument({
              filePath: res.tempFilePath,
              fileType: 'csv',
              showMenu: true,
              success: function () {
                console.log('打开文档成功');
              },
              fail: function(err) {
                wx.showToast({ title: '预览失败，请尝试在手机上运行', icon: 'none' });
              }
            });
          },
          fail: err => {
            wx.hideLoading();
            wx.showToast({ title: '下载失败', icon: 'none' });
          }
        });
      } else {
        wx.hideLoading();
        wx.showToast({ title: res.result.errMsg || '导出失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '系统错误', icon: 'none' });
      console.error(err);
    });
  }
})
