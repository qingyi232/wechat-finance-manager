// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 获取预算数据
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { month } = event // 格式如 '2026-02'

  try {
    const res = await db.collection('Budgets').where({
      _openid: wxContext.OPENID,
      month: month
    }).get()

    if (res.data.length > 0) {
      return res.data[0]
    } else {
      // 如果没有设置预算，返回默认结构
      return {
        month: month,
        totalAmount: 0,
        categoryBudgets: []
      }
    }
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
