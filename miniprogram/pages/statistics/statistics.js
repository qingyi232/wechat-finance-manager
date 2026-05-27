const CHART_COLORS = {
  'bg-food': '#FFB74D',
  'bg-transport': '#64B5F6',
  'bg-shopping': '#EF9A9A',
  'bg-home': '#CE93D8',
  'bg-entertainment': '#80DEEA',
  'bg-medical': '#A5D6A7',
  'bg-education': '#9FA8DA',
  'bg-salary': '#FFE082',
  'bg-bonus': '#FFAB91',
  'bg-default': '#BDBDBD'
};

Page({
  data: {
    activeTab: 'expense',
    currentMonth: '',
    totalAmount: '0.00',
    chartData: [],
    categories: {},
    pieStyle: '',
    legendList: []
  },
  onLoad() {
    const now = new Date();
    const month = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    this.setData({ currentMonth: month });
  },
  onShow() {
    const app = getApp();
    if (!app.checkLogin()) {
      this.setData({ chartData: [], totalAmount: '0.00', legendList: [], pieStyle: 'background: #F0F0F0;' });
      app.requireLogin();
      return;
    }
    if (this.data.currentMonth) {
      this.loadData();
    }
  },
  switchTab(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ activeTab: type }, () => {
      this.loadData();
    });
  },
  onMonthChange(e) {
    this.setData({
      currentMonth: e.detail.value
    }, () => {
      this.loadStatistics();
    });
  },
  loadData() {
    // 先加载所有分类，再加载统计数据
    wx.cloud.callFunction({
      name: 'getCategories',
      data: { type: this.data.activeTab }
    }).then(res => {
      if (res.result && res.result.data) {
        const catMap = {};
        res.result.data.forEach(c => catMap[c.id || c._id] = c);
        this.setData({ categories: catMap });
        this.loadStatistics();
      }
    });
  },
  loadStatistics() {
    wx.showLoading({ title: '统计中...' });
    wx.cloud.callFunction({
      name: 'getStatistics',
      data: {
        month: this.data.currentMonth,
        type: this.data.activeTab
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.list) {
        let total = 0;
        const list = res.result.list.map(item => {
          total += item.totalAmount;
          const catInfo = this.data.categories[item._id] || { name: item._id, icon: '账', color: 'bg-default' };
          return {
            ...item,
            amountStr: item.totalAmount.toFixed(2),
            name: catInfo.name,
            icon: catInfo.icon,
            color: catInfo.color
          };
        });
        const legendList = list.map(item => ({
          name: item.name,
          percent: total > 0 ? Math.round((item.totalAmount / total) * 100) : 0,
          chartColor: CHART_COLORS[item.color] || CHART_COLORS['bg-default']
        }));
        this.setData({
          chartData: list,
          totalAmount: total.toFixed(2),
          pieStyle: this.buildPieStyle(list, total),
          legendList
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error(err);
    });
  },
  buildPieStyle(list, total) {
    if (!list || list.length === 0 || total === 0) {
      return 'background: #F0F0F0;';
    }
    const segments = [];
    let cumPercent = 0;
    list.forEach(item => {
      const percent = (item.totalAmount / total) * 100;
      const color = CHART_COLORS[item.color] || CHART_COLORS['bg-default'];
      const start = cumPercent;
      cumPercent += percent;
      segments.push(`${color} ${start.toFixed(2)}% ${cumPercent.toFixed(2)}%`);
    });
    return `background: conic-gradient(${segments.join(', ')});`;
  },

  navToReport() {
    wx.navigateTo({
      url: '/pages/report/report',
    })
  }
})
