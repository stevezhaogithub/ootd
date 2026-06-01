# ootd · 机器学习从入门到精通

一个面向初学者的机器学习 / 深度学习交互式学习系统：**边读原理、边写代码**。
所有代码示例都在浏览器内直接运行（无需安装任何环境）。

## 特性

- **分级学习路径**：Path → Course → Lesson，循序渐进。
- **浏览器内运行 Python**：基于 [Pyodide](https://pyodide.org/)（WebAssembly），
  支持 `numpy` / `pandas` / `scikit-learn` / `matplotlib`，零后端沙箱、无安全风险。
- **原理可视化**：交互式动画（如梯度下降）帮助建立直觉。
- **课程即 MDX**：Markdown 中可嵌入 `<CodeRunner/>`、`<GradientDescentViz/>`、`<Quiz/>`。
- **数学公式**：KaTeX 渲染。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | Next.js 16（App Router）+ React 19 + TypeScript + Tailwind CSS 4 |
| 代码执行 | Pyodide（Web Worker）+ Monaco Editor |
| 课程内容 | MDX（`@mdx-js/mdx`，服务端编译）+ remark-math / rehype-katex |
| 后端 | Python + FastAPI + SQLAlchemy |
| 数据库 | SQLite（开发）/ PostgreSQL（生产） |

## 目录结构

```
ootd/
├── web/        # Next.js 前端
│   └── src/
│       ├── app/          # 路由（首页 / learn / playground）
│       ├── components/   # CodeRunner, Quiz, GradientDescentViz, Lesson ...
│       └── lib/          # content.ts（读课程）, pyodide.worker.ts, usePyodide.ts
├── api/        # FastAPI 后端
│   └── app/    # main, routers/, models, db, content_loader
└── content/    # 课程内容（MDX + JSON 元数据）
    └── <path>/<course>/<lesson>.mdx
```

## 本地运行

### 前端

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

### 后端

```bash
cd api
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000   # http://localhost:8000/docs
```

## 构建与测试

```bash
# 前端生产构建（建议限制内存，详见下文“注意事项”）
cd web && NODE_OPTIONS=--max-old-space-size=2048 npm run build

# Lint
cd web && npm run lint

# 端到端冒烟测试（需先启动 `next start -p 3100`）
cd web && node scripts/smoke-lesson.cjs
```

## 编写一节新课

1. 在 `content/<path>/<course>/` 下新建 `NN-slug.mdx`。
2. frontmatter 至少包含 `title`、`order`、`summary`。
3. 正文用 Markdown；需要可运行代码时插入：

   ```mdx
   <CodeRunner initialCode={`import numpy as np
   print(np.arange(5))
   `} />
   ```

## 注意事项

- 开发时**同一时间只运行一个 dev/prod 服务器**；生产构建会派生多个 worker，
  叠加其它重型进程（多个服务器、Playwright Chromium）容易耗尽内存。构建时建议
  设置 `NODE_OPTIONS=--max-old-space-size=2048`。
- 课程 MDX 用 `@mdx-js/mdx` 在**服务端编译**（见 `web/src/components/Lesson.tsx`），
  不使用 `next-mdx-remote`（其在 Next 16 + React 19 下不稳定）。
