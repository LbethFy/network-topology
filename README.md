# NetTopo - 网络拓扑图编辑器

一个开源的、可交互的网络拓扑图 Web 应用，基于 [vis-network](https://visjs.github.io/vis-network/docs/network/) 构建。

## 在线演示

https://network-topology-app-qkwyonna.devinapps.com

## 功能特性

- **11 种网络设备类型**: 路由器、交换机、防火墙、负载均衡、服务器、PC、笔记本、手机、打印机、云/Internet、无线 AP
- **拖拽添加**: 从左侧设备模板面板拖拽设备到画布
- **连线模式**: 点击工具栏 "连线" 按钮或按 `E` 键进入连线模式，依次点击两个节点即可连线
- **属性编辑**: 点击节点或连线，右侧属性面板可编辑名称、IP 地址、颜色、备注等
- **右键菜单**: 右键节点可编辑属性、复制节点、从此节点连线、删除；右键画布可快速添加设备
- **导入/导出**: 支持 JSON 格式的拓扑数据导入和导出
- **截图导出**: 将当前拓扑图导出为 PNG 图片
- **暗色主题**: 专业的深色 UI 设计

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `E` | 切换连线模式 |
| `Delete` / `Backspace` | 删除选中节点或连线 |
| `Esc` | 退出连线模式 |
| `Ctrl + A` | 全选所有节点 |
| 双击节点 | 快速重命名 |
| 滚轮 | 缩放画布 |
| 拖拽空白区域 | 平移画布 |

## 本地运行

无需安装任何依赖，直接用浏览器打开 `index.html` 即可：

```bash
# 方法 1: 直接打开
open index.html

# 方法 2: 使用 Python 启动本地服务器
python3 -m http.server 8080
# 然后访问 http://localhost:8080

# 方法 3: 使用 Node.js
npx serve .
```

## 数据格式

导出的 JSON 格式示例：

```json
{
  "version": "1.0",
  "created": "2025-01-01T00:00:00.000Z",
  "nodes": [
    {
      "id": "node_1",
      "label": "核心路由器",
      "x": 0,
      "y": 0,
      "deviceType": "router",
      "ip": "192.168.1.1",
      "description": "主路由器",
      "color": "#3b82f6"
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "from": "node_1",
      "to": "node_2",
      "label": "GE0/0",
      "bandwidth": "1Gbps",
      "linkType": "ethernet",
      "dashes": false,
      "color": ""
    }
  ]
}
```

## 技术栈

- **vis-network** v9.1.9 - 图形可视化库 (开源, MIT/Apache-2.0)
- **Font Awesome** 6 - 图标库 (用于 UI 控件)
- 原生 HTML / CSS / JavaScript - 无框架依赖

## 项目结构

```
├── index.html    # 主页面
├── style.css     # 样式文件
├── app.js        # 应用逻辑
└── README.md     # 说明文档
```

## License

MIT
