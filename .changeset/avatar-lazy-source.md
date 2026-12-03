---
'@aifuxi/semi-ui-vue': patch
---

修复 Avatar 挂载后更新 `src` 时绕过原生懒加载的问题。图片加载由实际渲染的 `img` 处理，并继续支持加载失败回退与更换地址后重试。
