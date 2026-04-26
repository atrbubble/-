# 视频分享站（可部署）

## 本地运行

```bash
npm install
npm start
```

打开 `http://localhost:3000`

## Render 部署

1. 把本目录代码推送到 GitHub 仓库  
2. 登录 Render，点击 New + -> Blueprint  
3. 选择你的 GitHub 仓库  
4. Render 会自动识别 `render.yaml` 并创建服务  
5. 部署成功后会得到一个公网域名

## 说明

- 上传接口：`POST /api/upload`
- 播放页面：`/watch/:filename`
- 默认视频存储目录：`./uploads`
- 云端建议通过 `UPLOAD_DIR` 环境变量挂载持久化磁盘
