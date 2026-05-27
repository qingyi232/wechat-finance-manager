# 基于微信小程序的个人财务管理系统

## 项目概述
本系统是一款轻量化、便捷化的个人财务管理工具，旨在帮助用户随时随地记录收支、管理预算、分析财务状况。系统采用清爽的微信绿风格（#07C160），拒绝单调的蓝紫渐变，提供极致的用户体验。

## 核心功能
- **账单明细**：清晰展示每日、每月的收支记录，支持长按删除、按月筛选。
- **快捷记账**：极简的记账流程，支持支出、收入、转账三种类型，支持编辑与备注。
- **数据统计**：
  - **收支构成**：环形图展示各类目占比。
  - **排行榜**：支出/收入 Top 榜单。
  - **动态分析**：自动计算结余、储蓄率及日均支出。
- **预算管理**：设置月度总预算，支持查看分类预算使用进度，实时预警。
- **财务报告**：自动生成月度财务健康度评分、智能分析及理财建议。
- **AA 记账**：
  - 社交分账功能，支持按人头平分或自定义金额。
  - 独立的 AA 记录列表与详情页，支持状态管理（已结算/待处理）。
- **分类管理**：支持自定义添加分类，提供丰富的图标与颜色选择。
- **多维搜索**：支持按备注、分类、日期、金额等多维度检索账单。
- **数据导出**：支持将账单数据导出为 Excel/CSV 格式，支持本地预览与分享。

## 技术栈
- **前端**：微信小程序原生框架 (WXML, WXSS, JavaScript)
- **后端**：微信小程序云开发 (云函数, 云数据库, 云存储)
- **UI 设计**：清爽微信绿风格，高对比度配色，包含骨架屏加载与交互动效。

## 目录结构
- `miniprogram/`: 小程序前端代码
  - `pages/`: 页面目录 (含 index, detail, record, statistics, budget, mine, aa-list, aa-detail, report, search, export, category-manage, category-add 等)
  - `images/`: 本地图标及资源
  - `app.js`: 全局逻辑
  - `app.json`: 全局配置
  - `app.wxss`: 全局样式
- `cloudfunctions/`: 云函数代码
  - `addBill`, `deleteBill`, `updateBill`, `getBills`, `getBillDetail`: 账单管理
  - `getStatistics`: 统计分析
  - `getBudget`, `updateBudget`: 预算管理
  - `addCategory`, `getCategories`: 分类管理
  - `addAARecord`, `getAARecords`, `getAADetail`, `deleteAARecord`: AA记账
  - `exportBills`: 数据导出
  - `login`: 用户登录
  - `initCategories`: 初始化分类
- `db_design.md`: 数据库集合结构设计

## 安装与运行
1. **导入项目**：使用微信开发者工具导入项目根目录。
2. **开启云开发**：
   - 在工具栏点击“云开发”按钮，开通云开发环境。
   - 获取环境 ID (Environment ID)。
3. **配置环境 ID**：
   - 打开 `miniprogram/app.js` 文件。
   - 将 `env: 'cloud1-xxxxxx'` 中的 `cloud1-xxxxxx` 替换为您真实的环境 ID。
4. **创建数据库集合**：
   - 在云开发控制台 -> 数据库中，手动创建以下集合：
     - `Bills` (账单)
     - `Categories` (分类)
     - `Budgets` (预算)
     - `AARecords` (AA记录)
     - `Users` (用户)
5. **部署云函数**：
   - 右键点击 `cloudfunctions` 文件夹，选择“同步云函数列表”。
   - 右键点击每个云函数文件夹（如 `addBill` 等），选择“上传并部署：云端安装依赖”。
   - **重要**：务必部署 `initCategories` 云函数。
6. **初始化数据**：
   - 首次运行小程序时，系统会自动调用 `initCategories` 初始化默认分类数据。
7. **预览体验**：
   - 点击“编译”即可在模拟器中体验。
   - 点击“真机调试”可扫描二维码在手机上体验（需确保手机微信已登录开发者账号）。

## 注意事项
- 首页图标与 TabBar 图标需自行准备图片资源放入 `miniprogram/images/` 目录。
- 导出功能依赖云存储，请确保云开发环境的存储权限已开启。
