Page({
  data: {
    keyword: '',
    filterMonth: '',
    filterType: 'all', // 'all', 'expense', 'income'
    results: []
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value }, () => {
      this.doSearch();
    });
  },

  clearSearch() {
    this.setData({ keyword: '', results: [] });
  },

  onMonthChange(e) {
    this.setData({ filterMonth: e.detail.value }, () => {
      this.doSearch();
    });
  },

  toggleTypeFilter() {
    const types = ['all', 'expense', 'income'];
    let nextIdx = (types.indexOf(this.data.filterType) + 1) % types.length;
    this.setData({ filterType: types[nextIdx] }, () => {
      this.doSearch();
    });
  },

  doSearch() {
    const { keyword, filterMonth, filterType } = this.data;
    if (!keyword && !filterMonth && filterType === 'all') {
      this.setData({ results: [] });
      return;
    }

    wx.showLoading({ title: '搜索中...' });
    
    // 调用云函数搜索账单
    wx.cloud.callFunction({
      name: 'searchBills',
      data: {
        keyword,
        month: filterMonth,
        type: filterType === 'all' ? '' : filterType
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.data) {
        const results = res.result.data.map(item => ({
          ...item,
          amountStr: item.amount.toFixed(2),
          dateStr: new Date(item.date).toLocaleDateString(),
          categoryName: this.getCategoryName(item.category)
        }));
        this.setData({ results });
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

  goBack() {
    wx.navigateBack();
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`,
    })
  }
})
