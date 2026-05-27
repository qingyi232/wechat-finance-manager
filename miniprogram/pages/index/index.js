Page({
  data: {
    currentMonth: '',
    expense: '0.00',
    income: '0.00',
    bills: [],
    loading: true,
    categories: {}
  },
  onLoad() {
    const now = new Date();
    const month = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    this.setData({ currentMonth: month });
    this.loadAllCategories();
  },
  onShow() {
    const app = getApp();
    if (!app.checkLogin()) {
      this.setData({ bills: [], expense: '0.00', income: '0.00', loading: false });
      app.requireLogin();
      return;
    }
    if (this.data.currentMonth) {
      this.loadBills();
    }
  },
  loadAllCategories() {
    // 获取支出和收入的所有分类
    Promise.all([
      wx.cloud.callFunction({ name: 'getCategories', data: { type: 'expense' } }),
      wx.cloud.callFunction({ name: 'getCategories', data: { type: 'income' } })
    ]).then(results => {
      const catMap = {};
      results.forEach(res => {
        if (res.result && res.result.data) {
          res.result.data.forEach(c => catMap[c.id || c._id] = c);
        }
      });
      this.setData({ categories: catMap });
    });
  },
  onMonthChange(e) {
    this.setData({
      currentMonth: e.detail.value
    }, () => {
      this.loadBills();
    });
  },
  loadBills() {
    this.setData({ loading: true });
    wx.cloud.callFunction({
      name: 'getBills',
      data: {
        month: this.data.currentMonth
      }
    }).then(res => {
      if (res.result && res.result.data) {
        let expense = 0;
        let income = 0;
        const bills = res.result.data.map(item => {
          if (item.type === 'expense') expense += item.amount;
          if (item.type === 'income') income += item.amount;
          return {
            ...item,
            amountStr: item.amount.toFixed(2),
            dateStr: new Date(item.date).toLocaleDateString()
          };
        });
        this.setData({
          bills,
          expense: expense.toFixed(2),
          income: income.toFixed(2),
          loading: false
        });
      } else {
        this.setData({ loading: false });
      }
    }).catch(err => {
      this.setData({ loading: false });
      console.error(err);
    });
  },
  navToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`,
    })
  },
  deleteBill(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条账单吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'deleteBill',
            data: { id }
          }).then(() => {
            wx.hideLoading();
            wx.showToast({ title: '已删除', icon: 'success' });
            this.loadBills();
          }).catch(err => {
            wx.hideLoading();
            console.error(err);
          });
        }
      }
    });
  },
  navToSearch() {
    wx.navigateTo({
      url: '/pages/search/search',
    })
  },
  navToRecord() {
    wx.switchTab({
      url: '/pages/record/record',
    })
  }
})
