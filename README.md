# 天泽智云教学平台系统

## 技术栈
- Frontend: React + Vite + Ant Design + Recharts
- Backend: Node.js + Express + Prisma
- Database: MySQL 8.0

## 启动指南
1. 确保 Docker Desktop 已启动。
2. 在项目根目录执行 `docker compose up --build`。
3. 等待数据库、后端、前端全部启动完成。

## 服务地址
- 前端: http://localhost:3000
- 后端: http://localhost:8000/api/health
- 后端文档: http://localhost:8000/api/health
- 数据库: localhost:3307

## 测试账号
- 管理员: `admin / 123456`

## 主要功能
- 车险首页与报价申请
- 保单中心查询
- 理赔服务提交与进度查看
- 后台登录
- 保单管理、理赔审核、客户管理、产品管理、数据统计

## 说明
- 所有页面文案均为中文。
- 所有列表和统计均来自真实数据库，不使用 mock。
- 删除操作使用独立的中文确认弹窗。
