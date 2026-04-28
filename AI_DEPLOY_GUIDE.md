# PLUS 直播素材生成器 V5 AI 接入版｜部署说明

这个版本已经新增：

- 上传模板图后，点击「AI生成全新背景图」
- 前端会把最多 3 张模板图压缩后提交给 `/api/generate-background`
- 后端会先分析模板风格，再调用图片生成模型生成一张新的直播间背景图
- 生成结果会自动插入模板缩略图，并切换到右侧预览区

## 你从第六步开始操作

### 1. 上传到 GitHub

把这个压缩包解压后，上传整个文件夹到 GitHub 仓库。

必须包含这些文件：

```txt
index.html
style.css
script.js
package.json
api/generate-background.js
AI_DEPLOY_GUIDE.md
```

### 2. 在 Vercel 导入仓库

进入 Vercel，点击：

```txt
Add New Project → 选择你的 GitHub 仓库 → Deploy
```

### 3. 配置环境变量

部署完成后，进入项目：

```txt
Settings → Environment Variables
```

新增：

```txt
Name: OPENAI_API_KEY
Value: 你的 OpenAI API Key
```

可选变量：

```txt
OPENAI_TEXT_MODEL=gpt-4.1-mini
OPENAI_IMAGE_MODEL=gpt-image-1
```

如果你的账号支持更新的图片模型，也可以把 `OPENAI_IMAGE_MODEL` 改成你账号可用的图片模型。

### 4. 重新部署

环境变量保存后，进入：

```txt
Deployments → 选择最新部署 → Redeploy
```

### 5. 测试

打开 Vercel 给你的网址：

1. 上传至少 1 张模板图
2. 输入营销节点，例如「母亲节」或「618」
3. 点击「AI生成全新背景图」
4. 等待生成完成
5. 右侧预览区会自动切换到新背景图

## 常见问题

### 本地双击 index.html 为什么 AI 不工作？

AI 生图需要 `/api/generate-background` 后端接口，只有部署到 Vercel 后才会工作。

### 提示缺少 OPENAI_API_KEY

说明 Vercel 环境变量没有配置，或配置后没有重新部署。

### 提示 quota / billing

说明 OpenAI API 账号额度或账单设置有问题。

### 生成很慢

图片生成通常需要几十秒。若 Vercel 函数超时，可以稍后重试，或在 Vercel 查看 Functions 日志。
