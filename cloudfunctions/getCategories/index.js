// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 获取分类列表
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command

  const { type } = event // 'expense' | 'income'

  try {
    // 查询系统默认分类和该用户自定义的分类
    return await db.collection('Categories')
      .where(_.or([
        { isDefault: true, type },
        { _openid: wxContext.OPENID, type }
      ]))
      .orderBy('createTime', 'asc')
      .get()
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
