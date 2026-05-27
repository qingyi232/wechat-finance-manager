Page({
  data: {
    type: 'expense',
    categories: []
  },

  onShow() {
    this.loadCategories();
  },

  switchType(e) {
    this.setData({ type: e.currentTarget.dataset.type }, () => {
      this.loadCategories();
    });
  },

  loadCategories() {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'getCategories',
      data: { type: this.data.type }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.data) {
        this.setData({
          categories: res.result.data
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  },

  addCategory() {
    wx.navigateTo({
      url: `/pages/category-add/category-add?type=${this.data.type}`,
    })
  },

  editCategory(e) {
    const id = e.currentTarget.dataset.id;
    const cat = this.data.categories.find(c => (c.id || c._id) === id);
    if (cat) {
      wx.navigateTo({
        url: `/pages/category-add/category-add?type=${this.data.type}&editId=${cat._id}&name=${cat.name}&icon=${encodeURIComponent(cat.icon)}&color=${cat.color}`,
      })
    }
  },

  deleteCategory(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除提示',
      content: '确定要删除该分类吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'deleteCategory',
            data: { id }
          }).then(() => {
            wx.hideLoading();
            wx.showToast({ title: '已删除', icon: 'success' });
            this.loadCategories();
          }).catch(err => {
            wx.hideLoading();
            console.error(err);
          });
        }
      }
    });
  }
})
