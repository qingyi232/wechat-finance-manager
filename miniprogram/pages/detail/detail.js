Page({
  data: {
    bill: {}
  },

  onLoad(options) {
    const id = options.id;
    if (id) {
      this.loadBillDetail(id);
    }
  },

  loadBillDetail(id) {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'getBillDetail',
      data: { id }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.data) {
        const item = res.result.data;
        this.setData({
          bill: {
            ...item,
            amountStr: item.amount.toFixed(2),
            dateStr: new Date(item.date).toLocaleDateString(),
            createTimeStr: new Date(item.createTime).toLocaleString(),
            categoryName: this.getCategoryName(item.category)
          }
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  },

  getCategoryName(id) {
    const names = {
      'food': '餐饮',
      'transport': '交通',
      'shopping': '购物',
      'home': '居住',
      'entertainment': '娱乐',
      'medical': '医疗',
      'education': '教育',
      'salary': '工资',
      'bonus': '奖金',
      'transfer_out': '转出',
      'transfer_in': '转入'
    };
    return names[id] || id;
  },

  editBill() {
    wx.navigateTo({
      url: `/pages/record/record?id=${this.data.bill._id}`,
    })
  },

  deleteBill() {
    wx.showModal({
      title: '删除提示',
      content: '确定要删除这条账单吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'deleteBill',
            data: { id: this.data.bill._id }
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
