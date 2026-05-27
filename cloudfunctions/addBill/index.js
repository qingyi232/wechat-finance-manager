// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command

  const { amount, type, category, date, remark } = event

  try {
    return await db.collection('Bills').add({
      data: {
        _openid: wxContext.OPENID,
        amount: parseFloat(amount),
        type,
        category,
        date: new Date(date),
        remark,
        createTime: db.serverDate(),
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
