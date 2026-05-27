// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 初始化默认分类
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command

  const defaultCategories = [
    { id: 'food', name: '餐饮', icon: '🍜', color: 'bg-food', type: 'expense', isDefault: true },
    { id: 'transport', name: '交通', icon: '🚗', color: 'bg-transport', type: 'expense', isDefault: true },
    { id: 'shopping', name: '购物', icon: '🛒', color: 'bg-shopping', type: 'expense', isDefault: true },
    { id: 'home', name: '居住', icon: '🏠', color: 'bg-home', type: 'expense', isDefault: true },
    { id: 'entertainment', name: '娱乐', icon: '🎮', color: 'bg-entertainment', type: 'expense', isDefault: true },
    { id: 'medical', name: '医疗', icon: '💊', color: 'bg-medical', type: 'expense', isDefault: true },
    { id: 'education', name: '教育', icon: '📚', color: 'bg-education', type: 'expense', isDefault: true },
    { id: 'transfer_out', name: '转出', icon: '📤', color: 'bg-default', type: 'expense', isDefault: true },
    { id: 'salary', name: '工资', icon: '💰', color: 'bg-salary', type: 'income', isDefault: true },
    { id: 'bonus', name: '奖金', icon: '🏆', color: 'bg-bonus', type: 'income', isDefault: true },
    { id: 'transfer_in', name: '转入', icon: '📥', color: 'bg-default', type: 'income', isDefault: true }
  ]

  try {
    const { data } = await db.collection('Categories').where({
      _openid: wxContext.OPENID
    }).get()

    if (data.length === 0) {
      // 批量添加默认分类
      for (const cat of defaultCategories) {
        await db.collection('Categories').add({
          data: {
            ...cat,
            _openid: wxContext.OPENID,
            createTime: db.serverDate()
          }
        })
      }
      return { success: true, message: '初始化成功' }
    }

    // 更新已有默认分类的图标，并补充缺失的默认分类
    for (const cat of defaultCategories) {
      const existing = data.find(d => d.id === cat.id)
      if (existing) {
        if (existing.icon !== cat.icon) {
          await db.collection('Categories').doc(existing._id).update({
            data: { icon: cat.icon }
          })
        }
      } else {
        await db.collection('Categories').add({
          data: {
            ...cat,
            _openid: wxContext.OPENID,
            createTime: db.serverDate()
          }
        })
      }
    }
    return { success: true, message: '已存在分类' }
  } catch (e) {
    console.error(e)
    return { success: false, message: e.message }
  }
}
