// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 获取账单列表
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command

  const { month } = event // 格式如 '2026-02'
  
  try {
    // 简单实现：按月份筛选并按时间倒序
    const start = new Date(`${month}-01`)
    const end = new Date(start)
    end.setMonth(start.getMonth() + 1)

    return await db.collection('Bills')
      .where({
        _openid: wxContext.OPENID,
        date: _.gte(start).and(_.lt(end))
      })
      .orderBy('date', 'desc')
      .orderBy('createTime', 'desc')
      .get()
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
