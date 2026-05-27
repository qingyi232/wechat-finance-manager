// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 修改账单记录
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { id, amount, type, category, date, remark } = event

  try {
    return await db.collection('Bills').where({
      _id: id,
      _openid: wxContext.OPENID
    }).update({
      data: {
        amount: parseFloat(amount),
        type,
        category,
        date: new Date(date),
        remark,
        updateTime: db.serverDate()
      }
    })
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
