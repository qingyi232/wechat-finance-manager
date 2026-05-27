Page({
  data: {
    totalAmount: '',
    members: [
      { name: '我', share: '0.00' },
      { name: '好友1', share: '0.00' }
    ],
    splitMode: 'equal', // 'equal', 'custom'
    avgAmount: '0.00'
  },

  onAmountInput(e) {
    const val = e.detail.value;
    this.setData({ totalAmount: val }, () => {
      this.calculateShares();
    });
  },

  addMember() {
    const members = this.data.members;
    members.push({ name: `好友${members.length}`, share: '0.00' });
    this.setData({ members }, () => {
      this.calculateShares();
    });
  },

  deleteMember(e) {
    const index = e.currentTarget.dataset.index;
    const members = this.data.members;
    if (members.length <= 1) {
      wx.showToast({ title: '至少需要一个人', icon: 'none' });
      return;
    }
    members.splice(index, 1);
    this.setData({ members }, () => {
      this.calculateShares();
    });
  },

  onMemberNameInput(e) {
    const index = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const members = this.data.members;
    members[index].name = val;
    this.setData({ members });
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ splitMode: mode }, () => {
      this.calculateShares();
    });
  },

  calculateShares() {
    const { totalAmount, members, splitMode } = this.data;
    if (!totalAmount || isNaN(totalAmount)) return;

    const total = parseFloat(totalAmount);
    if (splitMode === 'equal') {
      const avg = (total / members.length).toFixed(2);
      const newMembers = members.map(m => ({ ...m, share: avg }));
      this.setData({ 
        members: newMembers,
        avgAmount: avg
      });
    }
  },

  saveAA() {
    if (!this.data.totalAmount || parseFloat(this.data.totalAmount) <= 0) {
      wx.showToast({ title: '请输入金额', icon: 'none' });
      return;
    }
    
    const { totalAmount, members, splitMode } = this.data;
    
    wx.showLoading({ title: '处理中...' });
    
    wx.cloud.callFunction({
      name: 'saveAARecord',
      data: {
        totalAmount: parseFloat(totalAmount),
        members,
        splitMode,
        date: new Date().toISOString()
      }
    }).then(res => {
      wx.hideLoading();
      wx.showModal({
        title: '结算成功',
        content: `总计 ¥${totalAmount}，已生成分账单。`,
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '保存失败', icon: 'none' });
      console.error(err);
    });
  }
})
