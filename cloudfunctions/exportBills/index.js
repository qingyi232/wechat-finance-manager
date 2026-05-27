// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

/**
 * 导出账单数据为 CSV 格式
 */
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command

  const { startDate, endDate, includeRemark, includeSummary } = event

  try {
    // 1. 查询时间范围内的账单
    const start = new Date(`${startDate}-01`)
    const end = new Date(`${endDate}-01`)
    end.setMonth(end.getMonth() + 1) // 包含结束月份

    const { data: bills } = await db.collection('Bills')
      .where({
        _openid: wxContext.OPENID,
        date: _.gte(start).and(_.lt(end))
      })
      .orderBy('date', 'desc')
      .get()

    if (bills.length === 0) {
      return { success: false, errMsg: '所选范围内没有账单数据' }
    }

    // 2. 生成 CSV 内容
    let csvContent = '\uFEFF'; // BOM 头，解决 Excel 打开乱码
    csvContent += '日期,类型,分类,金额,备注\n';

    bills.forEach(bill => {
      const dateStr = new Date(bill.date).toLocaleDateString();
      const typeStr = bill.type === 'expense' ? '支出' : (bill.type === 'income' ? '收入' : '转账');
      const categoryStr = bill.category; // 这里实际应用中可能需要关联查询分类名称
      const amountStr = bill.amount.toFixed(2);
      const remarkStr = includeRemark ? (bill.remark || '').replace(/,/g, '，') : ''; // 替换逗号防止格式错乱
      
      csvContent += `${dateStr},${typeStr},${categoryStr},${amountStr},${remarkStr}\n`;
    });

    // 3. 上传到云存储生成临时链接（可选，或者直接返回字符串）
    // 为了方便用户下载，我们上传到云存储
    const fileName = `财务导出_${startDate}_${endDate}.csv`;
    const uploadRes = await cloud.uploadFile({
      cloudPath: `exports/${wxContext.OPENID}/${Date.now()}_${fileName}`,
      fileContent: Buffer.from(csvContent, 'utf8')
    });

    return {
      success: true,
      fileID: uploadRes.fileID,
      fileName: fileName
    }

  } catch (e) {
    console.error(e)
    return {
      success: false,
      errMsg: e.message
    }
  }
}
