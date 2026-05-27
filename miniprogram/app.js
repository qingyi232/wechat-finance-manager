App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'cloud1-1g34p5wc31e41bd6', 
        traceUser: true,
      });
      
      // 初始化默认分类
      this.initSystemData();
    }

    // 从本地缓存恢复登录状态
    const userInfo = wx.getStorageSync('userInfo');
    this.globalData = {
      userInfo: userInfo || null,
      isLoggedIn: !!userInfo
    };
  },

  initSystemData() {
    wx.cloud.callFunction({
      name: 'initCategories'
    }).then(res => {
      console.log('系统初始化状态:', res.result);
    }).catch(err => {
      console.error('初始化失败:', err);
    });
  },

  // 检查是否已登录
  checkLogin() {
    return this.globalData.isLoggedIn;
  },

  // 要求登录，未登录时弹窗引导到"我的"页面登录
  requireLogin(callback) {
    if (this.globalData.isLoggedIn) {
      if (callback) callback();
      return true;
    }
    wx.showModal({
      title: '请先登录',
      content: '您需要登录后才能使用该功能，是否前往登录？',
      confirmText: '去登录',
      success: (res) => {
        if (res.confirm) {
          wx.switchTab({ url: '/pages/mine/mine' });
        }
      }
    });
    return false;
  },

  // 设置登录状态
  setLoginState(userInfo) {
    this.globalData.userInfo = userInfo;
    this.globalData.isLoggedIn = true;
    wx.setStorageSync('userInfo', userInfo);
  },

  // 清除登录状态
  clearLoginState() {
    this.globalData.userInfo = null;
    this.globalData.isLoggedIn = false;
    wx.removeStorageSync('userInfo');
  },

  // 封装全局调用方法，方便后续扩展逻辑
  call(name, data = {}) {
    return wx.cloud.callFunction({
      name,
      data
    });
  }
});
