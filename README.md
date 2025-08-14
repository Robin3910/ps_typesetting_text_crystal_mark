# 文字类插件 - Adobe CEP扩展

一个专为Adobe Creative Suite设计的文字处理插件，支持CMYK颜色分析、文字生成和图层管理功能。

## 📋 功能特性

### 🎨 CMYK颜色分析
- 基于CMYK色彩空间进行颜色分析
- 专为印刷需求优化
- 支持RGB到CMYK的精确转换
- 选择这个是因为给的模版是CMYK，图片复制粘贴上去颜色会跟网页上的不一样，所以加入了CMYK分析操作
### 📝 文字处理
- 上传TXT文件进行文字分析
- 一键生成定制文字内容
- 智能文字图层创建和管理

### 🔍 图层管理
- 自动查找指定图层
- 批量删除白色图层
- 智能对象图层创建

### 🎯 支持的Adobe应用
- **After Effects** (AEFT)
- **Premiere Pro** (PPRO)
- **Illustrator** (ILST)
- **Photoshop** (PHXS)
- **Flash Professional** (FLPR)

## 🚀 安装说明
前置操作：安装并运行所有.reg文件

1. **下载插件**
   - 将整个插件文件夹复制到Adobe CEP扩展目录：
     - **Windows**: `C:\Users\[用户名]\AppData\Roaming\Adobe\CEP\extensions\`(如果没有CEP和extensions目录需手动创建，APPData需要打开隐藏文件才能看到)
     - **macOS**: `~/Library/Application Support/Adobe/CEP/extensions/`

2. **启用调试模式**
   - 创建或编辑注册表项（Windows）：
     ```
     HKEY_CURRENT_USER\Software\Adobe\CSXS.11
     PlayerDebugMode = 1
     ```
   - 或编辑文件（macOS）：
     ```bash
     defaults write com.adobe.CSXS.11 PlayerDebugMode 1
     ```
  具体调试操作请参考https://zhuanlan.zhihu.com/p/559290141该文章（非开发人员课跳过此步）
  
3. **重启Adobe应用**
   - 关闭所有Adobe应用程序
   - 重新打开目标Adobe应用


## 📖 使用指南

### 基本操作

1. **启动插件**
   - 在Adobe应用中，选择 `窗口 > 扩展 > 文字类目插件`
   - 插件面板将显示在右侧

2. **上传文字文件**
   - 点击 `📁 上传TXT文件` 按钮
   - 选择包含文字内容的TXT文件
   - 系统将自动分析文件内容

3. **生成定制文字**
   - 上传文件后，点击 `✨ 一键生成定制文字`
   - 插件将根据分析结果创建文字图层

### 高级功能

#### CMYK颜色分析
- 插件使用CMYK色彩空间进行颜色分析
- 更适合印刷和出版需求
- 支持精确的颜色转换

#### 图层管理
- **查找图层**: 快速定位指定名称的图层
- **删除白色图层**: 批量删除符合条件白色图层
- **智能对象**: 自动创建带边框的智能对象图层

#### 文字配置
```javascript
const TEXT_CONFIG = {
    fontSize: 75,           // 字体大小（点）
    spacingX: 1800,         // X方向间距（像素）
    spacingY: 800,          // Y方向间距（像素）
    startX: 340,            // 起始X位置
    startY: 250,            // 起始Y位置
    maxPerRow: 4            // 每行最大文字数量
};
```

## 🛠️ 技术规格

### 系统要求
- Adobe Creative Suite 2020或更高版本
- Windows 10+ 或 macOS 10.14+
- 支持CEP 9.0运行时环境

### 插件信息
- **Bundle ID**: `com.my.test.body`
- **版本**: 1.0
- **扩展ID**: `com.my.test.helloword`
- **CEP版本**: 9.0

### 文件结构
```
文字类插件/
├── CSXS/
│   └── manifest.xml          # 插件配置文件
├── host/
│   └── main.jsx             # ExtendScript主机脚本
├── js/
│   └── csinterface.js       # CEP接口库
├── index.html               # 主界面
├── script.js                # 主要JavaScript逻辑
└── styles.css               # 样式文件
```

## 🐛 故障排除

### 常见问题

1. **插件无法加载**
   - 确保已启用调试模式
   - 检查CEP扩展目录路径
   - 重启Adobe应用程序

2. **Photoshop连接失败**
   - 确保Photoshop已打开
   - 检查CSInterface初始化状态
   - 查看浏览器控制台错误信息

3. **文件上传失败**
   - 确保文件格式为TXT
   - 检查文件编码（推荐UTF-8）
   - 验证文件大小限制
    
### 调试模式
- 打开浏览器开发者工具查看控制台输出
- 检查网络请求和错误信息
- 使用Adobe CEP调试工具
