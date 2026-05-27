Page({
  data: {
    records: [],
    loading: false,
    page: 1,
    hasMore: true
  },

  onShow() {
    this.setData({ page: 1, records: [], hasMore: true }, () => {
      this.loadRecords();
    });
  },

  loadRecords() {
    if (!this.data.hasMore || this.data.loading) return;

    this.setData({ loading: true });
    wx.cloud.callFunction({
      name: 'getAARecords',
      data: {
        page: this.data.page,
        pageSize: 10
      }
    }).then(res => {
      if (res.result && res.result.data) {
        const newRecords = res.result.data.map(item => {
          const avg = (item.totalAmount / item.members.length).toFixed(2);
          return {
            ...item,
            totalAmountStr: item.totalAmount.toFixed(2),
            dateStr: new Date(item.date).toLocaleDateString(),
            avgAmount: avg
          };
        });

        this.setData({
          records: [...this.data.records, ...newRecords],
          loading: false,
          hasMore: res.result.data.length === 10,
          page: this.data.page + 1
        });
      } else {
        this.setData({ loading: false, hasMore: false });
      }
    }).catch(err => {
      this.setData({ loading: false });
      console.error(err);
    });
  },

  loadMore() {
    this.loadRecords();
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条 AA 记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'deleteAARecord',
            data: { id }
          }).then(() => {
            wx.hideLoading();
            wx.showToast({ title: '已删除', icon: 'success' });
            this.setData({ page: 1, records: [], hasMore: true }, () => {
              this.loadRecords();
            });
          }).catch(err => {
            wx.hideLoading();
            console.error(err);
          });
        }
      }
    });
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/aa-detail/aa-detail?id=${id}`,
    })
  },

  navToCreate() {
    wx.navigateTo({
      url: '/pages/aa-record/aa-record',
    })
  }
})
