Page({
  data: {
    month: '',
    score: 0,
    savingsRate: 0,
    dailyAvg: 0,
    netAmount: 0,
    totalExpense: '0.00',
    totalIncome: '0.00',
    topCategory: '',
    topPercent: 0,
    analysisList: [],
    suggestionList: [],
    loading: true
  },

  onLoad() {
    const now = new Date();
    const month = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    this.setData({ month }, () => {
      this.loadReportData();
    });
  },

  getDaysInMonth(monthStr) {
    const [year, mon] = monthStr.split('-').map(Number);
    return new Date(year, mon, 0).getDate();
  },

  loadReportData() {
    this.setData({ loading: true });

    Promise.all([
      wx.cloud.callFunction({
        name: 'getStatistics',
        data: { month: this.data.month, type: 'expense' }
      }),
      wx.cloud.callFunction({
        name: 'getStatistics',
        data: { month: this.data.month, type: 'income' }
      }),
      wx.cloud.callFunction({
        name: 'getCategories',
        data: { type: 'expense' }
      })
    ]).then(results => {
      const expenseStats = results[0].result.list || [];
      const incomeStats = results[1].result.list || [];
      const categories = results[2].result && results[2].result.data || [];
      const catMap = {};
      categories.forEach(c => catMap[c.id || c._id] = c);

      let totalExpense = 0;
      let totalIncome = 0;
      expenseStats.forEach(item => totalExpense += item.totalAmount);
      incomeStats.forEach(item => totalIncome += item.totalAmount);

      const netAmount = totalIncome - totalExpense;
      const savingsRate = totalIncome > 0 ? Math.round((netAmount / totalIncome) * 100) : 0;
      const days = this.getDaysInMonth(this.data.month);
      const dailyAvg = totalExpense > 0 ? (totalExpense / days).toFixed(2) : '0.00';

      let score = 60;
      if (savingsRate > 50) score = 95;
      else if (savingsRate > 30) score = 85;
      else if (savingsRate > 10) score = 75;
      else if (savingsRate > 0) score = 65;

      // 生成真实智能分析
      const analysisList = [];
      if (expenseStats.length > 0) {
        const top = expenseStats[0];
        const topName = (catMap[top._id] || {}).name || top._id;
        const topPercent = totalExpense > 0 ? Math.round((top.totalAmount / totalExpense) * 100) : 0;
        analysisList.push({
          type: 'warning',
          text: `${topName}支出占比最高（${topPercent}%），金额 ¥${top.totalAmount.toFixed(2)}。`
        });
        this.setData({ topCategory: topName, topPercent });
      }
      if (netAmount >= 0) {
        analysisList.push({
          type: 'success',
          text: `本月结余 ¥${netAmount.toFixed(2)}，储蓄率 ${savingsRate}%，财务状况健康。`
        });
      } else {
        analysisList.push({
          type: 'danger',
          text: `本月超支 ¥${Math.abs(netAmount).toFixed(2)}，建议控制支出或增加收入。`
        });
      }
      analysisList.push({
        type: 'primary',
        text: `日均支出 ¥${dailyAvg}，本月共 ${days} 天。`
      });

      // 生成真实理财建议
      const suggestionList = [];
      if (savingsRate < 10) {
        suggestionList.push({ title: '提高储蓄率', content: '当前储蓄率偏低，建议每月收入的20%以上用于储蓄，逐步建立财务安全垫。' });
      }
      if (totalExpense > 0 && expenseStats.length > 0) {
        const topName = (catMap[expenseStats[0]._id] || {}).name || expenseStats[0]._id;
        suggestionList.push({ title: `优化${topName}支出`, content: `${topName}是您最大的支出项，建议设置该分类的月度预算上限，有意识地控制消费。` });
      }
      if (netAmount > 0) {
        suggestionList.push({ title: '合理规划结余', content: `本月有 ¥${netAmount.toFixed(2)} 结余，可考虑存入定期或理财产品，让钱生钱。` });
      }
      if (suggestionList.length === 0) {
        suggestionList.push({ title: '坚持记账习惯', content: '持续记录每笔收支，是财务管理的第一步。数据越完整，分析越精准。' });
      }

      this.setData({
        netAmount: netAmount.toFixed(2),
        totalExpense: totalExpense.toFixed(2),
        totalIncome: totalIncome.toFixed(2),
        savingsRate,
        dailyAvg,
        score,
        analysisList,
        suggestionList,
        loading: false
      });
    }).catch(err => {
      this.setData({ loading: false });
      console.error(err);
    });
  },

  saveAsImage() {
    wx.showToast({ title: '请截屏保存', icon: 'none', duration: 2000 });
  },

  onShareAppMessage() {
    return {
      title: `这是我${this.data.month}的财务报告，财务健康度${this.data.score}分！`,
      path: '/pages/report/report'
    }
  }
})
