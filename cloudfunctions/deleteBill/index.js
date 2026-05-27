// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 删除账单记录
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { id } = event

  try {
    return await db.collection('Bills').where({
      _id: id,
      _openid: wxContext.OPENID
    }).remove()
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
