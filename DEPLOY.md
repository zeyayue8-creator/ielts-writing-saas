# 剑雅写作闯关工作室 · 免费部署与上线配置指南（国内直连友好）

> 本文档说明如何将本全栈应用（React + Node.js + Prisma）从零免费部署到支持**中国大陆直连**且可接入 **Google Gemini 官方 API + 真实 QQ/163 邮箱验证码** 的线上环境。

---

## 一、推荐免费托管方案（兼顾国内直连 + Google Gemini 连通性）

| 角色 | 推荐平台 | 免费额度 | 地域选择要求 |
| :--- | :--- | :--- | :--- |
| **代码仓库** | **GitHub** | 免费公开/私有仓库 | 任意 |
| **容器托管** | **ClawCloud Run**（首选）或 **Zeabur** | ClawCloud Run 每月提供约 **$5 免费体验额度**（GitHub 满 180 天账号可领）；Zeabur 提供免费额度与东京/新加坡节点 | **必须选「新加坡 (Singapore)」或「东京 (Tokyo)」**<br/>⚠️ 切勿选香港！Google Gemini API 屏蔽香港 IP，会导致调用失败 |
| **云端数据库** | **Neon Serverless PostgreSQL** | 免费永久层（0.5 GB 存储，够千名学员以上） | 选 **Singapore**（与后端同区延迟最低） |

> 💡 **国内访问优化提示**：若后续绑定自己的域名，可将域名接入 Cloudflare（或国内备案后接入腾讯云/阿里云 CDN）作为前置加速。

---

## 二、准备真实邮箱 16 位 SMTP 授权码（以 QQ 邮箱 / 163 邮箱为例）

> ⚠️ **注意**：SMTP 密码字段**不是**您的邮箱登录密码，而是邮箱开启 SMTP 服务后生成的 **16 位独立授权码**。

### 方式 A：QQ 邮箱（最常用）
1. 登录网页版 QQ 邮箱 → 右上角 **「设置」→「账号」**。
2. 向下找到 **POP3/IMAP/SMTP/Exchange/CardDAV/CalDAV 服务**。
3. 开启 **「POP3/SMTP 服务」** 或 **「IMAP/SMTP 服务」**，按提示用微信/短信验证后，系统会给出一段 **16 位英文字母授权码**（请妥善保存）。
4. 对应站长后台参数（在「站长管理 → 官方 AI / SMTP / 定价」中点「**QQ 邮箱预设**」可自动填入前 3 项）：
   - `SMTP Host`：`smtp.qq.com`
   - `端口`：`465`（SSL 加密）
   - `发件人邮箱`：`你的QQ号@qq.com`
   - `SMTP 授权码`：粘贴刚刚获得的 16 位授权码

### 方式 B：163 网易邮箱
1. 登录 163 邮箱网页版 → **「设置」→「POP3/SMTP/IMAP」** → 开启 **IMAP/SMTP 服务** → 新增授权密码。
2. 在站长后台点击「**163 邮箱预设**」：
   - `SMTP Host`：`smtp.163.com`
   - `端口`：`465`（SSL 加密）
   - `发件人邮箱`：`你的账号@163.com`
   - `SMTP 授权码`：粘贴授权码

---

## 三、获取 Google Gemini 官方免费 API Key（对接您当前的 Google 账号）

1. 打开 Google AI Studio 密钥页面：`https://aistudio.google.com/apikey`
2. 使用您当前的 Google 账号登录，点击 **「Create API key」**，生成一个 `AIzaSy...` 开头的 Key。
3. 推荐配置（本网站默认已设为最优性价比组合）：
   - 模型供应商：`gemini`（Google Gemini）
   - 默认模型：`gemini-3.5-flash-lite`（免费额度高、速度快、足够批改雅思作文与生成 1:1 计费服务，升级正式商用时绑卡即可无缝扩容）
   - 官方 API Key：填入 `AIzaSy...`
4. 保存后在站长后台点击 **「测试 AI 接口连通性」**，提示连接成功即代表配置完成！

> ⚠️ **本地电脑直连提示**：如果您在本机（`http://127.0.0.1:4000/`）测试 Google Gemini API，本机需具备正常访问 `generativelanguage.googleapis.com` 的网络环境；一旦部署到新加坡或东京云节点，服务器可直接高速访问 Google AI 与国内用户直连！

---

## 四、云端环境变量清单

部署到 ClawCloud Run / Zeabur 时，在平台环境变量面板设置以下字段：

| 变量名 | 说明 | 示例值 |
| :--- | :--- | :--- |
| `NODE_ENV` | 开启生产模式（强制走真实 SMTP 发信） | `production` |
| `PORT` | 容器监听端口（Dockerfile 已默认 8080） | `8080` |
| `DATABASE_URL` | Neon PostgreSQL 连接字符串（`docker-entrypoint.sh` 检测到 `postgres` 会自动切换 Prisma 为 PostgreSQL 模式并建表） | `postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require` |
| `JWT_SECRET` | 64 位随机密钥（登录签名用，不可泄露） | `请生成随机字符串` |
| `ENCRYPTION_KEY` | 64 位十六进制密钥（AES-256-GCM 加密用户/站长 API Key 用，**切勿修改丢失**） | `请用 openssl rand -hex 32 生成` |
| `APP_ORIGIN` | 允许的前端访问域名 | `https://你的公网域名` |

---

## 五、部署步骤（Docker + GitHub 一键发布）

1. **推送代码到 GitHub**：在 GitHub 新建私有或公开仓库 `ielts-writing-saas`，将本目录推送上去（`.env` 与本地 `dev.db` 已被 `.gitignore` 自动屏蔽，不会泄露密钥）。
2. **创建免费数据库（Neon）**：在 `neon.tech` 注册并新建项目（Region 选 **AWS Asia Pacific (Singapore)**），复制 `Connection String`。
3. **部署容器（ClawCloud Run / Zeabur）**：
   - 新建应用 → 连接 GitHub 仓库 `ielts-writing-saas`（自动识别根目录 `Dockerfile`）。
   - 节点选择 **Singapore（新加坡）** 或 **Tokyo（东京）**。
   - 填入上面第 4 节的环境变量与端口号 `8080`，启动部署。
4. **首账号初始化与线上测试**：
   - 打开线上分配的 `https://...` 公网网址。
   - **第一时间注册第一个账号**（自动成为站长管理员），并在「站长管理」里填入 QQ/163 SMTP 授权码与 Gemini API Key，点击「发送测试邮件」和「测试 AI 接口连通性」验证通过。
5. **后续更新维护**：
   - 只需在本地修改代码后执行 `git add . && git commit -m "update" && git push`，托管平台会自动重新构建并零停机上线新版本；云端 PostgreSQL 中的用户账号、积分与写作档案会永久保留。
