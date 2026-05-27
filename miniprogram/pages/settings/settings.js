Page({
  data: {
    remindOpen: false,
    remindTime: '20:00'
  },

  onLoad() {
    const settings = wx.getStorageSync('settings') || {};
    this.setData({
      remindOpen: settings.remindOpen || false,
      remindTime: settings.remindTime || '20:00'
    });
  },

  toggleRemind(e) {
    const status = e.detail.value;
    this.setData({ remindOpen: status });
    this.updateSettings();
  },

  bindTimeChange(e) {
    this.setData({ remindTime: e.detail.value });
    this.updateSettings();
  },

  updateSettings() {
    const settings = {
      remindOpen: this.data.remindOpen,
      remindTime: this.data.remindTime
    };
    wx.setStorageSync('settings', settings);
  },

  clearCache() {
    wx.showModal({
      title: '提示',
      content: '清除缓存将同时退出登录，确定继续吗？',
      success: (res) => {
        if (res.confirm) {
          const app = getApp();
          app.clearLoginState();
          wx.clearStorageSync();
          wx.showToast({ title: '清除成功', icon: 'success' });
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/mine/mine' });
          }, 1500);
        }
      }
    });
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？退出后需要重新登录才能使用。',
      success: (res) => {
        if (res.confirm) {
          const app = getApp();
          app.clearLoginState();
          wx.reLaunch({ url: '/pages/mine/mine' });
        }
      }
    });
  }
})
