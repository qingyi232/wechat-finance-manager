Page({
  data: {
    id: '', // 编辑模式下的账单ID
    type: 'expense', // 'expense', 'income', 'transfer'
    amount: '',
    categoryList: [],
    selectedCategory: '',
    date: '2026-02-20',
    remark: ''
  },

  onShow() {
    const app = getApp();
    if (!app.checkLogin()) {
      app.requireLogin();
    }
  },

  onLoad(options) {
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
    this.setData({ date: dateStr });
    
    if (options.id) {
      this.setData({ id: options.id });
      this.loadBillDetail(options.id);
      wx.setNavigationBarTitle({ title: '编辑账单' });
    } else {
      this.loadCategories();
    }
  },

  // 加载待编辑的账单详情
  loadBillDetail(id) {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'getBillDetail',
      data: { id }
    }).then(res => {
      wx.hideLoading();
      if (res.result && res.result.data) {
        const item = res.result.data;
        this.setData({
          type: item.type,
          amount: item.amount.toString(),
          date: new Date(item.date).toISOString().split('T')[0],
          remark: item.remark,
          selectedCategory: item.category
        }, () => {
          this.loadCategories(); // 加载对应类型的分类
        });
      }
    });
  },

  // 切换收支类型
  switchType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ type }, () => {
      this.loadCategories();
    });
  },

  // 加载分类
  loadCategories() {
    wx.cloud.callFunction({
      name: 'getCategories',
      data: { type: this.data.type }
    }).then(res => {
      if (res.result && res.result.data) {
        const list = res.result.data;
        const newState = { categoryList: list };
        // 如果是新增模式或切换了类型，且当前选中的分类不在新列表中，则默认选中第一个
        const currentSelectedInList = list.some(c => (c.id || c._id) === this.data.selectedCategory);
        if (!currentSelectedInList && list.length > 0) {
          newState.selectedCategory = list[0].id || list[0]._id;
        }
        this.setData(newState);
      }
    });
  },

  // 选择分类
  selectCategory(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ selectedCategory: id });
  },

  navToCategory() {
    wx.navigateTo({
      url: '/pages/category-manage/category-manage',
    })
  },

  // 输入金额
  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
  },

  // 选择日期
  bindDateChange(e) {
    this.setData({ date: e.detail.value });
  },

  // 输入备注 + 智能分类推荐
  onRemarkInput(e) {
    const remark = e.detail.value;
    this.setData({ remark });
    if (this.data.type === 'expense' && remark.length >= 2) {
      this.smartCategorySuggest(remark);
    }
  },

  smartCategorySuggest(remark) {
    const keywordMap = {
      'food': ['早餐', '午餐', '晚餐', '外卖', '餐厅', '饭', '吃', '火锅', '烧烤', '奶茶', '咖啡', '面包', '零食', '水果', '菜', '食堂', '小吃', '快餐', '饮料', '甜点', '蛋糕'],
      'transport': ['打车', '地铁', '公交', '加油', '油费', '停车', '高铁', '火车', '飞机', '滴滴', '出租车', '机票', '车费', '过路费', '骑车'],
      'shopping': ['淘宝', '京东', '拼多多', '购物', '衣服', '鞋', '包', '超市', '商场', '日用品', '化妆品', '护肤', '数码', '电器', '家具'],
      'home': ['房租', '水电', '物业', '燃气', '宽带', '房贷', '装修', '维修', '家政'],
      'entertainment': ['电影', '游戏', '唱歌', 'KTV', '旅游', '景点', '门票', '演出', '音乐', '运动', '健身', '球'],
      'medical': ['医院', '药', '看病', '挂号', '体检', '牙', '诊所', '医疗', '保健'],
      'education': ['书', '课程', '培训', '学费', '考试', '文具', '教材', '学习', '网课']
    };
    for (const [catId, keywords] of Object.entries(keywordMap)) {
      for (const kw of keywords) {
        if (remark.includes(kw)) {
          const inList = this.data.categoryList.some(c => (c.id || c._id) === catId);
          if (inList && this.data.selectedCategory !== catId) {
            this.setData({ selectedCategory: catId });
            wx.showToast({ title: `已智能匹配：${this.getCatName(catId)}`, icon: 'none', duration: 1000 });
          }
          return;
        }
      }
    }
  },

  getCatName(catId) {
    const names = { food: '餐饮', transport: '交通', shopping: '购物', home: '居住', entertainment: '娱乐', medical: '医疗', education: '教育' };
    return names[catId] || catId;
  },

  // 保存账单
  saveBill() {
    const { id, type, amount, selectedCategory, date, remark } = this.data;
    if (!amount || parseFloat(amount) <= 0) {
      wx.showToast({ title: '请输入有效金额', icon: 'none' });
      return;
    }
    
    wx.showLoading({ title: '保存中...' });
    
    const funcName = id ? 'updateBill' : 'addBill';
    const params = {
      amount: parseFloat(amount),
      type,
      category: selectedCategory,
      date,
      remark
    };
    if (id) params.id = id;

    wx.cloud.callFunction({
      name: funcName,
      data: params
    }).then(res => {
      wx.hideLoading();
      wx.showToast({ title: '保存成功', icon: 'success' });
      
      if (type === 'expense') {
        this.checkBudgetWarning(date);
      } else {
        setTimeout(() => {
          if (id) { wx.navigateBack(); }
          else { wx.switchTab({ url: '/pages/index/index' }); }
        }, 1500);
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '保存失败', icon: 'none' });
      console.error(err);
    });
  },

  checkBudgetWarning(date) {
    const month = date.substring(0, 7);
    const { id } = this.data;
    Promise.all([
      wx.cloud.callFunction({ name: 'getBudget', data: { month } }),
      wx.cloud.callFunction({ name: 'getStatistics', data: { month, type: 'expense' } })
    ]).then(results => {
      const budget = results[0].result;
      const stats = results[1].result;
      if (!budget || !budget.totalAmount || budget.totalAmount <= 0) {
        setTimeout(() => {
          if (id) { wx.navigateBack(); }
          else { wx.switchTab({ url: '/pages/index/index' }); }
        }, 1500);
        return;
      }
      let totalSpent = 0;
      if (stats && stats.list) {
        stats.list.forEach(item => totalSpent += item.totalAmount);
      }
      const percent = Math.round((totalSpent / budget.totalAmount) * 100);
      if (totalSpent > budget.totalAmount) {
        wx.showModal({
          title: '⚠️ 预算超支预警',
          content: `本月已支出 ¥${totalSpent.toFixed(2)}，超出预算 ¥${(totalSpent - budget.totalAmount).toFixed(2)}（预算 ¥${budget.totalAmount.toFixed(2)}），请注意控制支出！`,
          showCancel: false,
          success: () => {
            if (id) { wx.navigateBack(); }
            else { wx.switchTab({ url: '/pages/index/index' }); }
          }
        });
      } else if (percent >= 80) {
        wx.showModal({
          title: '⚠️ 预算预警提醒',
          content: `本月已使用预算 ${percent}%（¥${totalSpent.toFixed(2)} / ¥${budget.totalAmount.toFixed(2)}），剩余额度不多，请合理安排支出。`,
          showCancel: false,
          success: () => {
            if (id) { wx.navigateBack(); }
            else { wx.switchTab({ url: '/pages/index/index' }); }
          }
        });
      } else {
        setTimeout(() => {
          if (id) { wx.navigateBack(); }
          else { wx.switchTab({ url: '/pages/index/index' }); }
        }, 1500);
      }
    }).catch(() => {
      setTimeout(() => {
        if (id) { wx.navigateBack(); }
        else { wx.switchTab({ url: '/pages/index/index' }); }
      }, 1500);
    });
  }
})
