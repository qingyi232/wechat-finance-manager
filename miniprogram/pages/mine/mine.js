const app = getApp();

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    assets: {
      total: '0.00',
      liabilities: '0.00',
      net: '0.00'
    },
    showAmount: true
  },

  onShow() {
    this.checkLoginState();
  },

  checkLoginState() {
    if (app.checkLogin()) {
      this.setData({
        userInfo: app.globalData.userInfo,
        hasUserInfo: true
      });
      this.loadUserData();
    } else {
      this.setData({
        userInfo: null,
        hasUserInfo: false,
        assets: { total: '0.00', liabilities: '0.00', net: '0.00' }
      });
    }
  },

  // 获取用户数据和资产汇总（仅登录后调用）
  loadUserData() {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    wx.cloud.callFunction({
      name: 'getBills',
      data: { month: currentMonth }
    }).then(res => {
      if (res.result && res.result.data) {
        let income = 0;
        let expense = 0;
        res.result.data.forEach(item => {
          if (item.type === 'income') income += item.amount;
          if (item.type === 'expense') expense += item.amount;
        });
        
        this.setData({
          'assets.total': income.toFixed(2),
          'assets.liabilities': expense.toFixed(2),
          'assets.net': (income - expense).toFixed(2)
        });
      }
    });
  },

  // 切换金额显示
  toggleAmount() {
    this.setData({
      showAmount: !this.data.showAmount
    });
  },

  // 登录授权
  login() {
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (res) => {
        const userInfo = {
          nickname: res.userInfo.nickName,
          avatarUrl: res.userInfo.avatarUrl
        };
        wx.showLoading({ title: '登录中...' });
        
        wx.cloud.callFunction({
          name: 'login',
          data: {
            nickname: userInfo.nickname,
            avatarUrl: userInfo.avatarUrl
          }
        }).then(loginRes => {
          wx.hideLoading();
          if (loginRes.result && loginRes.result.success) {
            app.setLoginState(userInfo);
            this.setData({
              userInfo: userInfo,
              hasUserInfo: true
            });
            wx.showToast({ title: '登录成功', icon: 'success' });
            this.loadUserData();
          }
        }).catch(err => {
          wx.hideLoading();
          console.error(err);
          wx.showToast({ title: '登录失败', icon: 'none' });
        });
      },
      fail: () => {
        wx.showToast({ title: '已取消登录', icon: 'none' });
      }
    });
  },

  navToAA() {
    if (!app.checkLogin()) { app.requireLogin(); return; }
    wx.navigateTo({
      url: '/pages/aa-list/aa-list',
    })
  },
  navToCategory() {
    if (!app.checkLogin()) { app.requireLogin(); return; }
    wx.navigateTo({
      url: '/pages/category-manage/category-manage',
    })
  },
  navToExport() {
    if (!app.checkLogin()) { app.requireLogin(); return; }
    wx.navigateTo({
      url: '/pages/export/export',
    })
  },
  navToHelp() {
    wx.navigateTo({
      url: '/pages/help/help',
    })
  },
  navToAbout() {
    wx.navigateTo({
      url: '/pages/about/about',
    })
  },
  navToSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings',
    })
  }
})
