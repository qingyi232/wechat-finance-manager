// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 搜索账单记录
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command

  const { keyword, month, type } = event
  const where = {
    _openid: wxContext.OPENID
  }

  // 关键词搜索（备注或类型名称模糊匹配）
  if (keyword) {
    where.remark = db.RegExp({
      regexp: keyword,
      options: 'i',
    })
  }

  // 月份筛选
  if (month) {
    const start = new Date(`${month}-01`)
    const end = new Date(start)
    end.setMonth(start.getMonth() + 1)
    where.date = _.gte(start).and(_.lt(end))
  }

  // 类型筛选
  if (type) {
    where.type = type
  }

  try {
    return await db.collection('Bills')
      .where(where)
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
