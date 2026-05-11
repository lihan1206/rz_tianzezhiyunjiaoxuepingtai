一、项目名称解析：“天择智云教学平台”
我们先从名字入手，拆解关键词：

关键词	含义分析
天择	源自“天择者”或“适者生存”，暗示“智能匹配”、“精准推荐”、“个性化学习路径”，带有 AI/智能推荐色彩
智云	“智能”+“云”，表示系统具备智能化功能，并基于云计算平台运行（如 SaaS 模式）
教学平台	明确核心是教育类平台，提供课程、学习、考试、管理等功能
✅ 核心功能定位：

一个以 个性化学习推荐 为核心，支持 课程学习、作业考试、成绩管理、用户管理 的 轻量级在线教学平台，强调“智能匹配”和“云服务”特性。

二、核心功能模块设计（简单易实现，优先上线）
我们不追求复杂功能，而是聚焦“天择智云”命名所体现的 智能推荐、云平台、教学管理 三大核心。

✅ 核心功能模块（按优先级排序）
模块	功能描述	是否与“天择智云”相关	实现难度
1. 用户系统	用户注册、登录、角色管理（学生/教师/管理员）	✔️ 是基础，体现平台身份管理	低
2. 课程管理	教师创建课程、上传资料、设置学习计划	✔️ 教学核心功能	中
3. 学习中心	学生查看课程、学习资料、观看视频、做练习	✔️ 体现“教学”功能	中
4. 智能推荐系统	基于学习行为（如学习时长、答题正确率）推荐课程或资料	✔️ 体现“智云”和“天择”	中（可简化）
5. 作业与考试	教师布置作业，学生提交，系统自动批改（选择题）	✔️ 教学闭环	中
6. 成绩管理	学生查看成绩，教师查看成绩统计	✔️ 体现教学成果	低
7. 通知系统	平台消息推送（如课程更新、作业提醒）	✔️ 提升用户体验	低
8. 管理后台	管理员可管理用户、课程、系统配置	✔️ 体现“云平台”管理属性	中
三、功能模块详细说明（简洁、易实现）
1. 用户系统（简单登录 + 角色控制）
功能：
用户注册（邮箱/手机号 + 密码）
用户登录（JWT 认证）
用户角色：学生、教师、管理员
实现方式：
前端：HTML + JS（表单验证）
后端：Spring Boot（Spring Security）
数据库：user 表（id, username, password, role, email）
2. 课程管理（教师发布课程）
功能：
教师创建课程（标题、简介、封面、学习周期）
上传学习资料（支持 PDF、PPT、视频链接）
设置课程章节（可选）
实现方式：
前端：表单提交
后端：REST API（POST /courses）
数据库：course 表（id, title, description, teacher_id, cover_url, created_at）
3. 学习中心（学生学习）
功能：
学生查看课程列表（按推荐、最近、分类）
点击课程 → 查看资料、视频、练习
学习进度记录（如：已看 3/5 章节）
实现方式：
前端：列表展示 + 点击跳转
后端：获取课程详情 + 学习记录
数据库：learning_progress（user_id, course_id, progress）
4. 智能推荐系统（轻量级 AI）
功能：
基于用户学习行为推荐课程（例如：用户学完“Python基础”，推荐“Python进阶”）
推荐逻辑：按课程标签匹配、学习时长、答题正确率
实现方式：
简单推荐算法（基于标签匹配）
示例：用户学了“数学”，系统推荐“高等数学”课程
技术：
后端：Java 逻辑判断
不需要复杂模型（如推荐引擎），避免复杂部署
风险提示：
若需复杂推荐（如协同过滤），需机器学习模型 → 建议先用简单规则推荐，后续扩展
5. 作业与考试（自动化评估）
功能：
教师创建作业（题目、答案、截止时间）
学生提交答案（支持选择题、填空题）
系统自动批改（选择题）
实现方式：
前端：表单提交
后端：判断用户答案与正确答案是否匹配
数据库：assignment（id, title, content, type, answers, teacher_id）
submission（id, assignment_id, user_id, answer, score）
6. 成绩管理
功能：
学生查看自己成绩（作业、考试）
教师查看成绩统计（平均分、通过率）
实现方式：
后端：查询 submission 表
前端：表格展示
7. 通知系统
功能：
新课程发布 → 推送通知
作业截止提醒
实现方式：
简单：数据库记录通知（notification 表）
前端轮询或 WebSocket（可选）
8. 管理后台（管理员权限）
功能：
管理所有用户
审核课程
查看系统日志
实现方式：
前端：Admin 页面（简单表格）
后端：Spring Security 控制权限
四、技术选型（简单、稳定、易部署）
层面	技术选型	说明
前端	HTML + CSS + JavaScript (Vanilla JS)	不用框架，简单易改
后端	Java + Spring Boot	成熟稳定，适合快速开发
数据库	MySQL	易部署，支持事务
部署	云服务器（如阿里云/腾讯云）	支持“云平台”概念
认证	JWT	无状态，适合前后端分离
推荐系统	简单逻辑判断	无需机器学习，避免复杂依赖
五、数据库设计（简单结构）
主要表结构：
-- 用户表
CREATE TABLE user (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    role ENUM('student', 'teacher', 'admin') NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 课程表
CREATE TABLE course (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    teacher_id INT NOT NULL,
    cover_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES user(id)
);

-- 学习进度表
CREATE TABLE learning_progress (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    progress INT DEFAULT 0, -- 0~100
    last_seen TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (course_id) REFERENCES course(id)
);

-- 作业表
CREATE TABLE assignment (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    content TEXT,
    type ENUM('multiple_choice', 'fill_in_blank') NOT NULL,
    answers JSON, -- 存储正确答案（如 ["A", "B"]）
    teacher_id INT NOT NULL,
    deadline DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES user(id)
);

-- 提交表
CREATE TABLE submission (
    id INT PRIMARY KEY AUTO_INCREMENT,
    assignment_id INT NOT NULL,
    user_id INT NOT NULL,
    answer JSON, -- 存储用户答案
    score INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assignment_id) REFERENCES assignment(id),
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 通知表
CREATE TABLE notification (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    content TEXT,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);
六、部署方案（简单、云上运行）
所需环境：
组件	说明
服务器	阿里云 ECS / 腾讯云 CVM（1核2G）
数据库	阿里云 RDS（MySQL）
前端	静态文件托管（如 GitHub Pages / 阿里云 OSS）
后端	Spring Boot JAR 包部署到服务器
域名	可选，如 tianzhe.cloud
部署流程（简要）：
上传代码到服务器（GitHub）
部署 Spring Boot 后端（用 java -jar 运行）
配置 MySQL 连接
前端 HTML/JS 静态文件放至 Nginx 或直接托管
配置反向代理（Nginx）
申请 HTTPS（Let's Encrypt）
七、风险与挑战评估
风险	说明	应对方案
推荐系统复杂	想做智能推荐，但技术门槛高	✅ 改为“标签匹配推荐”，用简单逻辑
视频播放需CDN	若支持视频，需CDN	✅ 先支持PDF/PPT，后期扩展
用户并发高	多学生同时学习	✅ 用轻量级数据库，限制并发
权限控制复杂	不同角色权限不同	✅ 用 Spring Security 简单控制
八、下一步行动建议
✅ 我们已经完成需求分析、功能规划、技术选型、数据库设计、部署方案。

现在，我们可以进入 代码开发阶段。

🚀 建议开发顺序：
搭建后端基础（Spring Boot + MySQL）
实现用户系统（注册/登录/角色）
实现课程管理（教师创建课程）
实现学习中心（学生查看课程）
实现作业系统（提交 + 批改）
实现成绩与通知
实现简单推荐（标签匹配）
前端页面开发（HTML + JS）
部署上线
九、是否需要扩展？
如果后续需要扩展功能，比如：

AI智能推荐（需机器学习模型）
移动端APP（需Flutter/React Native）
在线直播（需WebRTC）
支付系统（需第三方支付）
可以分阶段迭代，先上线核心功能，再扩展。

✅ 总结
项目	内容
系统名称	天择智云教学平台
核心理念	智能推荐 + 云教学平台
功能重点	用户管理、课程学习、作业考试、成绩管理、简单推荐
技术选型	Java + Spring Boot + MySQL + HTML/JS
部署方式	云服务器 + 静态托管
目标	快速上线，简单易维护，体现“天择智云”核心
