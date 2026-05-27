Page({
  data: {
    totalAmount: '',
    categories: [],
    month: ''
  },

  onLoad() {
    const now = new Date();
    const month = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    this.setData({ month });
    this.loadCategories();
  },

  loadCategories() {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'getCategories',
      data: { type: 'expense' }
    }).then(res => {
      if (res.result && res.result.data) {
        const categories = res.result.data.map(c => ({
          id: c.id || c._id,
          name: c.name,
          icon: c.icon,
          color: c.color,
          amount: ''
        }));
        this.setData({ categories });
        this.loadCurrentBudget();
      } else {
        wx.hideLoading();
      }
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  },

  loadCurrentBudget() {
    wx.cloud.callFunction({
      name: 'getBudget',
      data: { month: this.data.month }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.totalAmount > 0) {
        const categories = this.data.categories.map(c => {
          const match = (res.result.categoryBudgets || []).find(cb => cb.categoryId === c.id);
          return {
            ...c,
            amount: match ? match.amount.toString() : ''
          };
        });
        this.setData({
          totalAmount: res.result.totalAmount.toString(),
          categories
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  },

  onTotalAmountInput(e) {
    this.setData({ totalAmount: e.detail.value });
  },

  onCategoryAmountInput(e) {
    const index = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const categories = this.data.categories;
    categories[index].amount = val;
    this.setData({ categories });
  },

  saveBudget() {
    const { totalAmount, categories, month } = this.data;
    if (!totalAmount || parseFloat(totalAmount) <= 0) {
      wx.showToast({ title: '请输入总预算', icon: 'none' });
      return;
    }

    const categoryBudgets = categories
      .filter(c => c.amount && parseFloat(c.amount) > 0)
      .map(c => ({
        categoryId: c.id,
        amount: parseFloat(c.amount)
      }));

    wx.showLoading({ title: '保存中...' });
    wx.cloud.callFunction({
      name: 'updateBudget',
      data: {
        month,
        totalAmount: parseFloat(totalAmount),
        categoryBudgets
      }
    }).then(() => {
      wx.hideLoading();
      wx.showToast({ title: '设置成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  }
})
