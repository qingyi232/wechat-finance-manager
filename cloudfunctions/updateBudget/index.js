// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 更新或设置预算
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { month, totalAmount, categoryBudgets } = event

  try {
    const res = await db.collection('Budgets').where({
      _openid: wxContext.OPENID,
      month: month
    }).get()

    if (res.data.length > 0) {
      // 更新已有预算
      return await db.collection('Budgets').doc(res.data[0]._id).update({
        data: {
          totalAmount: parseFloat(totalAmount),
          categoryBudgets,
          updateTime: db.serverDate()
        }
      })
    } else {
      // 新增预算
      return await db.collection('Budgets').add({
        data: {
          _openid: wxContext.OPENID,
          month: month,
          totalAmount: parseFloat(totalAmount),
          categoryBudgets,
          createTime: db.serverDate(),
          updateTime: db.serverDate()
        }
      })
    }
  } catch (e) {
    console.error(e)
    return {
      errCode: -1,
      errMsg: e.message
    }
  }
}
