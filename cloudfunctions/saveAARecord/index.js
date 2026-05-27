// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 保存 AA 记账记录
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { totalAmount, members, splitMode, date } = event

  try {
    return await db.collection('AARecords').add({
      data: {
        _openid: wxContext.OPENID,
        totalAmount: parseFloat(totalAmount),
        members,
        splitMode,
        date: date ? new Date(date) : db.serverDate(),
        status: 'settled',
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
