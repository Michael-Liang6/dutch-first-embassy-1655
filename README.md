# 公元1655年至1657年荷兰第一次访华使团释读浅论

**副标题**：并非“毫无希望的开端”？——荷兰东印度公司第一次访华使团的历史重审、史料考辨与跨文化镜像  
**汇报人**：梁子润 Michael Liang  
**汇报时间**：2026年12月7日

## 站点入口与双屏演示快捷键

- **主放映舞台（16:9 自适应缩放）**：`index.html`
- **电脑端双屏隐秘提词台**：在主页面按 `P` 键（或直接访问 `/presenter.html`）
- **手机端随身提词卡**：访问 `/mobile-notes.html`
- **常用快捷键**：
  - `→` / `↓` / `Space`：下一页（视频全屏时 `Space` 控制播放/暂停）
  - `←` / `↑`：上一页
  - `O`：42 页全局目录抽屉
  - `B`：开关章节自适应真实采样室内乐 BGM（左上角胶囊悬浮可无级调音）
  - `M`：开关切页与交互器物微拟音
  - `F`：全屏放映；`Esc`：退出全屏或关闭抽屉

---

## 一键推送到 GitHub 并绑定独立域名

本项目已完成全静态化与大体积视频流媒体优化（单文件均 `< 75 MB`，无任何构建依赖，自带 `.nojekyll` 与 `.github/workflows/deploy-pages.yml`）。

### 第一步：在 GitHub 新建空仓库
在你的 GitHub 账号下新建一个 Public 仓库（例如 `dutch-first-embassy-1655`，**不要**勾选初始化 README）。

### 第二步：执行一键部署与域名绑定脚本
在终端进入本项目目录运行：

```zsh
# 若使用子域名（推荐，如 voc1655.yourdomain.com）：
./scripts/deploy-github.sh https://github.com/<你的GitHub用户名>/dutch-first-embassy-1655.git voc1655.yourdomain.com

# 若使用根域名（如 yourdomain.com）：
./scripts/deploy-github.sh https://github.com/<你的GitHub用户名>/dutch-first-embassy-1655.git yourdomain.com
```

### 第三步：开启 GitHub Pages 与域名 DNS 解析
1. 进入 GitHub 仓库 **Settings → Pages**，将 **Build and deployment → Source** 设为 **GitHub Actions**（工作流将在约 30 秒内自动发布整站）。
2. 在你的域名 DNS 服务商（Cloudflare / 阿里云 / DNSPod / Namecheap 等）添加解析：
   - **子域名（如 `voc1655.yourdomain.com`）**：添加 `CNAME` 记录，主机记录填 `voc1655`，记录值填 `<你的GitHub用户名>.github.io`（若用 Cloudflare，建议先设为 `DNS Only` 灰云以便签发证书）。
   - **根域名（如 `yourdomain.com`）**：添加 4 条 `A` 记录（主机记录 `@`），分别指向 GitHub Pages 官方 IP：`185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`。
3. 在 **Settings → Pages → Custom domain** 确认域名验证通过后，勾选 **Enforce HTTPS**，即可通过你的独立域名访问。
