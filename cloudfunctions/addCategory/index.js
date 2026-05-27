// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 添加自定义分类
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()

  const { name, icon, type, color, isEdit, id } = event

  try {
    if (isEdit && id) {
      return await db.collection('Categories').doc(id).update({
        data: {
          name,
          icon: icon || '账',
          color: color || 'bg-default',
          updateTime: db.serverDate()
        }
      })
    }
    return await db.collection('Categories').add({
      data: {
        _openid: wxContext.OPENID,
        name,
        icon: icon || '账',
        type,
        color: color || 'bg-default',
        isDefault: false,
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
