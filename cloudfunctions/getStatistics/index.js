// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 获取统计数据
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const $ = db.command.aggregate

  const { month, type = 'expense' } = event

  try {
    const start = new Date(`${month}-01`)
    const end = new Date(start)
    end.setMonth(start.getMonth() + 1)

    // 聚合统计：按分类分组求和
    return await db.collection('Bills').aggregate()
      .match({
        _openid: wxContext.OPENID,
        type: type,
        date: db.command.gte(start).and(db.command.lt(end))
      })
      .group({
        _id: '$category',
        totalAmount: $.sum('$amount')
      })
      .sort({
        totalAmount: -1
      })
      .end()
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
