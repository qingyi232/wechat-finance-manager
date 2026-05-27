// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 获取 AA 记账详情
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { id } = event

  try {
    const res = await db.collection('AARecords').where({
      _id: id,
      _openid: wxContext.OPENID
    }).get()

    if (res.data.length > 0) {
      return {
        success: true,
        data: res.data[0]
      }
    } else {
      return {
        success: false,
        errMsg: '未找到该记录'
      }
    }
  } catch (e) {
    console.error(e)
    return {
      success: false,
      errMsg: e.message
    }
  }
}
