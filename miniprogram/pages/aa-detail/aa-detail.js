Page({
  data: {
    record: {}
  },

  onLoad(options) {
    const id = options.id;
    if (id) {
      this.loadDetail(id);
    }
  },

  loadDetail(id) {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'getAADetail',
      data: { id }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.data) {
        const item = res.result.data;
        this.setData({
          record: {
            ...item,
            totalAmountStr: item.totalAmount.toFixed(2),
            dateStr: new Date(item.date).toLocaleDateString(),
            createTimeStr: new Date(item.createTime).toLocaleString()
          }
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  },

  deleteRecord() {
    wx.showModal({
      title: '提示',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'deleteAARecord',
            data: { id: this.data.record._id }
          }).then(() => {
            wx.hideLoading();
            wx.showToast({ title: '已删除', icon: 'success' });
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          }).catch(err => {
            wx.hideLoading();
            console.error(err);
          });
        }
      }
    });
  }
})
