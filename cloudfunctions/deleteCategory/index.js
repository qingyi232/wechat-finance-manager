// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 删除自定义分类
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { id } = event

  try {
    // 只能删除非默认的自定义分类
    return await db.collection('Categories').where({
      _id: id,
      _openid: wxContext.OPENID,
      isDefault: false
    }).remove()
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
