# 数据库设计方案

## 集合列表 (Collections)

### 1. Bills (账单明细)
用于存储每一笔收入、支出或转账记录。
- `_id`: String (自动生成)
- `_openid`: String (用户唯一标识)
- `amount`: Number (金额)
- `type`: String ('expense' | 'income' | 'transfer')
- `category`: String (分类ID, 如 'food', 'transport')
- `date`: Date (记录日期)
- `remark`: String (备注)
- `createTime`: Date (创建时间)
- `updateTime`: Date (更新时间)

### 2. Categories (分类配置)
预置和用户自定义的分类图标及名称。
- `_id`: String
- `_openid`: String (系统预置为空, 用户自定义则有值)
- `name`: String (分类名称)
- `icon`: String (图标名称或路径)
- `type`: String ('expense' | 'income')
- `isDefault`: Boolean (是否为系统默认)

### 3. Budgets (预算管理)
存储用户的月度总预算或分类预算。
- `_id`: String
- `_openid`: String
- `month`: String (格式如 '2026-02')
- `totalAmount`: Number (总预算金额)
- `categoryBudgets`: Array (分类预算列表)
  - `categoryId`: String
  - `amount`: Number

### 4. AARecords (AA 记账)
存储 AA 聚餐或群记账的结算记录。
- `_id`: String
- `_openid`: String (发起人)
- `totalAmount`: Number (总金额)
- `members`: Array (参与成员)
  - `name`: String
  - `share`: Number
- `splitMode`: String ('equal' | 'custom')
- `date`: Date
- `status`: String ('settled' | 'pending')

### 5. Users (用户信息)
存储用户的基本配置和统计汇总。
- `_id`: String
- `_openid`: String
- `nickname`: String
- `avatarUrl`: String
- `totalAssets`: Number (总资产)
- `totalLiabilities`: Number (总负债)
- `currency`: String (默认 'CNY')
