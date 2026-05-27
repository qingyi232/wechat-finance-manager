Page({
  data: {
    name: '',
    type: 'expense',
    selectedIcon: '💳',
    selectedColor: 'bg-default',
    icons: ['💳', '🍜', '🚗', '🛒', '🏠', '🎮', '💊', '📚', '💰', '🏆', '🚌', '🐱', '🎁', '✈️', '🎓', '👔', '💄', '📱', '⚽', '🥬'],
    colors: [
      { id: 'bg-food' },
      { id: 'bg-transport' },
      { id: 'bg-shopping' },
      { id: 'bg-home' },
      { id: 'bg-entertainment' },
      { id: 'bg-medical' },
      { id: 'bg-education' },
      { id: 'bg-salary' },
      { id: 'bg-bonus' },
      { id: 'bg-default' }
    ]
  },

  onLoad(options) {
    if (options.type) {
      this.setData({ type: options.type });
    }
    if (options.editId) {
      this.setData({
        editId: options.editId,
        name: options.name || '',
        selectedIcon: decodeURIComponent(options.icon || '💳'),
        selectedColor: options.color || 'bg-default'
      });
      wx.setNavigationBarTitle({ title: '编辑分类' });
    }
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  switchType(e) {
    this.setData({ type: e.currentTarget.dataset.type });
  },

  selectIcon(e) {
    this.setData({ selectedIcon: e.currentTarget.dataset.icon });
  },

  selectColor(e) {
    this.setData({ selectedColor: e.currentTarget.dataset.id });
  },

  saveCategory() {
    const { name, type, selectedIcon, selectedColor, editId } = this.data;
    if (!name) {
      wx.showToast({ title: '请输入分类名称', icon: 'none' });
      return;
    }

    if (editId) {
      wx.showLoading({ title: '保存中...' });
      wx.cloud.callFunction({
        name: 'addCategory',
        data: {
          id: editId,
          name,
          type,
          icon: selectedIcon,
          color: selectedColor,
          isEdit: true
        }
      }).then(res => {
        wx.hideLoading();
        wx.showToast({ title: '修改成功', icon: 'success' });
        setTimeout(() => { wx.navigateBack(); }, 1500);
      }).catch(err => {
        wx.hideLoading();
        console.error(err);
        wx.showToast({ title: '修改失败', icon: 'none' });
      });
    } else {
      wx.showLoading({ title: '正在添加...' });
      wx.cloud.callFunction({
        name: 'addCategory',
        data: {
          name,
          type,
          icon: selectedIcon,
          color: selectedColor
        }
      }).then(res => {
        wx.hideLoading();
        if (res.result && res.result._id) {
          wx.showToast({ title: '添加成功', icon: 'success' });
          setTimeout(() => { wx.navigateBack(); }, 1500);
        } else {
          wx.showToast({ title: '添加失败', icon: 'none' });
        }
      }).catch(err => {
        wx.hideLoading();
        console.error(err);
        wx.showToast({ title: '系统错误', icon: 'none' });
      });
    }
  }
})
