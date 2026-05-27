Page({
  data: {
    currentMonth: '',
    totalBudget: 0,
    usedAmount: 0,
    percent: 0,
    categoryBudgets: [],
    categories: {}
  },
  onLoad() {
    const now = new Date();
    const month = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    this.setData({ currentMonth: month });
  },
  onShow() {
    const app = getApp();
    if (!app.checkLogin()) {
      this.setData({ totalBudget: 0, usedAmount: 0, percent: 0, categoryBudgets: [] });
      app.requireLogin();
      return;
    }
    if (this.data.currentMonth) {
      this.loadData();
    }
  },
  onMonthChange(e) {
    this.setData({
      currentMonth: e.detail.value
    }, () => {
      this.loadBudgetData();
    });
  },
  loadData() {
    // 先获取分类信息，再获取预算和统计
    wx.cloud.callFunction({
      name: 'getCategories',
      data: { type: 'expense' }
    }).then(res => {
      if (res.result && res.result.data) {
        const catMap = {};
        res.result.data.forEach(c => catMap[c.id || c._id] = c);
        this.setData({ categories: catMap });
        this.loadBudgetData();
      }
    });
  },
  loadBudgetData() {
    wx.showLoading({ title: '加载中...' });
    
    // 设置超时保护，防止一直卡在 loading
    const timer = setTimeout(() => {
      wx.hideLoading();
      console.warn('loadBudgetData timeout');
    }, 10000);

    const clearTimer = () => clearTimeout(timer);

    // 分步加载，避免 Promise.all 导致的问题
    wx.cloud.callFunction({
      name: 'getBudget',
      data: { month: this.data.currentMonth }
    }).then(res => {
      const budgetRes = res.result;
      
      // 获取支出统计
      wx.cloud.callFunction({
        name: 'getStatistics',
        data: { month: this.data.currentMonth, type: 'expense' }
      }).then(statsRes => {
        clearTimer();
        wx.hideLoading();
        
        const statsData = statsRes.result;
        this.renderBudget(budgetRes, statsData);
      }).catch(err => {
        clearTimer();
        wx.hideLoading();
        console.error('getStatistics failed', err);
        // 即使统计失败，也尝试渲染预算（支出为0）
        this.renderBudget(budgetRes, null);
      });
    }).catch(err => {
      clearTimer();
      wx.hideLoading();
      console.error('getBudget failed', err);
      // 预算获取失败，可能是未创建集合，按默认处理
      this.renderBudget(null, null);
    });
  },

  renderBudget(budgetRes, statsRes) {
    let totalBudget = (budgetRes && budgetRes.totalAmount) ? budgetRes.totalAmount : 0;
    let usedAmount = 0;
    
    // 处理支出统计
    const statsMap = {};
    if (statsRes && statsRes.list) {
      statsRes.list.forEach(item => {
        usedAmount += item.totalAmount;
        statsMap[item._id] = item.totalAmount;
      });
    }

    // 处理分类预算进度
    const categoryBudgets = (budgetRes && budgetRes.categoryBudgets) ? budgetRes.categoryBudgets.map(cb => {
      const spent = statsMap[cb.categoryId] || 0;
      const per = cb.amount > 0 ? Math.min(Math.round((spent / cb.amount) * 100), 100) : 0;
      const catInfo = this.data.categories[cb.categoryId] || { name: cb.categoryId, color: 'bg-default' };
      return {
        ...cb,
        spent: spent.toFixed(2),
        percent: per,
        name: catInfo.name,
        color: catInfo.color
      };
    }) : [];

    const totalPercent = totalBudget > 0 ? Math.min(Math.round((usedAmount / totalBudget) * 100), 100) : 0;
    const remain = totalBudget - usedAmount;

    this.setData({
      totalBudget: totalBudget.toFixed(2),
      usedAmount: usedAmount.toFixed(2),
      remainAmount: remain > 0 ? remain.toFixed(2) : '0.00',
      percent: totalPercent,
      categoryBudgets
    });
  },
  navToSetBudget() {
    wx.navigateTo({
      url: '/pages/budget-set/budget-set',
    })
  }
})
