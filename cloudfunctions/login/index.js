// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 用户登录/注册及基本信息同步
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const OPENID = wxContext.OPENID

  const { nickname, avatarUrl } = event

  try {
    const userRes = await db.collection('Users').where({
      _openid: OPENID
    }).get()

    if (userRes.data.length > 0) {
      // 更新现有用户信息
      await db.collection('Users').doc(userRes.data[0]._id).update({
        data: {
          nickname,
          avatarUrl,
          updateTime: db.serverDate()
        }
      })
      return { success: true, data: userRes.data[0] }
    } else {
      // 新增用户记录
      const newUser = {
        _openid: OPENID,
        nickname: nickname || '微信用户',
        avatarUrl: avatarUrl || '',
        totalAssets: 0,
        totalLiabilities: 0,
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }
      const addRes = await db.collection('Users').add({
        data: newUser
      })
      return { success: true, data: { ...newUser, _id: addRes._id } }
    }
  } catch (e) {
    console.error(e)
    return { success: false, errMsg: e.message }
  }
}
