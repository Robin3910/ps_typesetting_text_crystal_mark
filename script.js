
// 检查CSInterface是否正确加载
let cs;
try {
    cs = new CSInterface();
    console.log('CSInterface初始化成功');
} catch (error) {
    console.error('CSInterface初始化失败:', error);
    alert('插件初始化失败，请确保在Adobe应用程序中运行此插件');
}

// 测试CMYK转换函数
function testCmykConversion() {
    console.log('测试CMYK转换函数...');
    
    // 测试红色
    const redCmyk = rgbToCmyk(255, 0, 0);
    console.log('红色 RGB(255,0,0) -> CMYK:', redCmyk);
    
    // 测试绿色
    const greenCmyk = rgbToCmyk(0, 255, 0);
    console.log('绿色 RGB(0,255,0) -> CMYK:', greenCmyk);
    
    // 测试蓝色
    const blueCmyk = rgbToCmyk(0, 0, 255);
    console.log('蓝色 RGB(0,0,255) -> CMYK:', blueCmyk);
    
    // 测试黑色
    const blackCmyk = rgbToCmyk(0, 0, 0);
    console.log('黑色 RGB(0,0,0) -> CMYK:', blackCmyk);
    
    // 测试白色
    const whiteCmyk = rgbToCmyk(255, 255, 255);
    console.log('白色 RGB(255,255,255) -> CMYK:', whiteCmyk);
    
    // 测试转换回RGB
    const redRgb = cmykToRgb(redCmyk.c, redCmyk.m, redCmyk.y, redCmyk.k);
    console.log('红色 CMYK -> RGB:', redRgb);
}

// 页面加载时运行测试
document.addEventListener('DOMContentLoaded', function() {
    testCmykConversion();
});



// 文件上传处理逻辑
const uploadBtn = document.getElementById("uploadBtn");
const fileInput = document.getElementById("fileInput");
const resultContainer = document.getElementById("resultContainer");
const fileInfo = document.getElementById("fileInfo");
const charStats = document.getElementById("charStats");
const generateTextBtn = document.getElementById("generateTextBtn");
const findLayeBtn = document.getElementById("findLayerBtn");
const duplicateBtn = document.getElementById("duplicateBtn");

// 全局变量存储订单数据
let globalOrderData = null;

// ==================== 配置参数 ====================
// 文字生成配置
const TEXT_CONFIG = {
    fontSize: 75,           // 默认字体大小（点）
    defaultFont: 'AdobeHeitiStd-Regular', // 默认字体
    spacingX: 1800,         // X方向文字间距（像素，约12cm）
    spacingY: 500,         // Y方向文字间距（像素，约5cm）
    startX: 340,            // 起始X位置（像素）
    startY: 270,            // 起始Y位置（像素）
    maxPerRow: 4           // 每行最大文字数量
};





// 检查品类信息是否包含10.5
function checkCategoryFor10_5(categoryName) {
    if (!categoryName) return false;
    
    // 使用正则表达式匹配包含10.5的文本
    // 匹配10.5，包括前后可能有其他字符的情况
    const pattern = /10\.5/;
    return pattern.test(categoryName);
}

// 解析类目名称中的字体大小信息
function parseCategorySize(categoryName) {
    if (!categoryName) return null;
    
    // 根据类目名称确定字体大小
    const categoryLower = categoryName.toLowerCase();
    
    // 如果包含"数字cm*数字cm"格式，使用较小字体
    if (categoryLower.match(/\d+(?:\.\d+)?\s*cm\s*\*\s*\d+(?:\.\d+)?\s*cm/i)) {
        return { fontSize: 60 };
    }
    // 其他情况使用默认字体
    else {
        return { fontSize: 75 };
    }
}

// 点击上传按钮时触发文件选择
uploadBtn.addEventListener("click", function() {
    fileInput.click();
});

// 文件选择后的处理逻辑
fileInput.addEventListener("change", function(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
});

// 一键生成定制文字按钮事件
generateTextBtn.addEventListener("click", function() {
    console.log('一键生成按钮被点击');
    console.log('globalOrderData:', globalOrderData);
    if (globalOrderData) {
        console.log('开始生成定制文字...');
        generateCustomText(globalOrderData);
    } else {
        console.log('globalOrderData为空，请先上传文件');
        alert('请先上传订单文件');
    }
});

// 查找图层按钮事件
findLayerBtn.addEventListener("click", function() {
    showLayerSearchDialog();
});

// 多方向复制功能事件监听器
duplicateBtn.addEventListener("click", function() {
    // 获取用户选择的方向
    const direction = document.getElementById("duplicateDirection").value;
    
    // 调用通用的复制函数
    duplicateLayer(direction);
});

// 文件处理函数
function processFile(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const content = e.target.result;
        // 检查是否为订单数据格式
        if (content.includes("批次号") && content.includes("订单编号")) {
            const orderData = parseOrderData(content);
            displayOrderTable(file, orderData);
            console.log(orderData);
            
        }
    };

    reader.onerror = function() {
        alert("文件读取失败，请重试");
    };

    reader.readAsText(file, 'UTF-8');
}

// 解析订单数据
function parseOrderData(content) {
    const lines = content.split('\n');
    const orders = [];
    let currentOrder = {};
    let isInOrder = false;
    
    // 解析批次信息
    const batchInfo = {
        batchNumber: '',
        exportTime: '',
        orderCount: 0
    };
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // 解析批次信息
        if (line.startsWith('批次号:')) {
            batchInfo.batchNumber = line.split(':')[1].trim();
        } else if (line.startsWith('导出时间:')) {
            batchInfo.exportTime = line.split(':')[1].trim();
        } else if (line.startsWith('选中订单数量:')) {
            batchInfo.orderCount = parseInt(line.split(':')[1].trim());
        }
        
        // 检测订单开始
        if (line.startsWith('订单 ') && line.includes(':')) {
            isInOrder = true;
            currentOrder = {};
            continue;
        }
        
        // 检测订单结束
        if (line === '------------------------------' && isInOrder) {
            isInOrder = false;
            if (Object.keys(currentOrder).length > 0) {
                orders.push(currentOrder);
            }
            continue;
        }
        
        // 解析订单信息
        if (isInOrder && line.includes(':')) {
            const parts = line.split(':');
            if (parts.length >= 2) {
                const key = parts[0].trim();
                let value = parts.slice(1).join(':').trim();                
                currentOrder[key] = value;
            }
        }
    }
    
    // 添加最后一个订单
    if (isInOrder && Object.keys(currentOrder).length > 0) {
        orders.push(currentOrder);
    }
    
    return {
        batchInfo: batchInfo,
        orders: orders
    };
}

// 显示订单表格
function displayOrderTable(file, orderData) {    

    // 存储订单数据到全局变量
    globalOrderData = orderData;

    // 更新标题为批次号
    const titleElement = document.querySelector('h1');
    if (titleElement && orderData.batchInfo.batchNumber) {
        titleElement.textContent = orderData.batchInfo.batchNumber;
    }

    // 显示生成按钮和查找图层按钮
    generateTextBtn.style.display = 'inline-block';
    findLayerBtn.style.display = 'inline-block';

    // 生成表格HTML
    let tableHTML = `
        <div class="order-table-container">
            <h3>订单信息表格</h3>
            <table class="order-table">
                <thead>
                    <tr>
                        <th>序号</th>
                        <th>商品标题</th>
                        <th>商品属性</th>
                        <th>类目名称</th>
                        <th>定制SKU</th>
                        <th>定制文字</th>
                        <th>官网数量</th>
                        <th>制作数量</th>
                        <th>预览图片</th>
                        <th>颜色分析</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    orderData.orders.forEach((order, index) => {
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td title="${order['商品标题'] || '--'}">${(order['商品标题'] || '--').substring(0, 30)}${(order['商品标题'] || '').length > 30 ? '...' : ''}</td>
                <td>${order['商品属性'] || '--'}</td>
                <td>${order['类目名称'] || '--'}</td>
                <td>${order['SKU编号'] || '--'}</td>
                <td>${order['定制文字'] || '--'}</td>
                <td>${order['官网数量'] || '--'}</td>
                <td>${order['制作数量'] || '--'}</td>
                <td class="preview-image">
                    ${order['合成预览'] && order['合成预览'] !== '--' ? 
                        `<img src="${order['合成预览']}" alt="预览图片" class="order-preview-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                         <div class="image-error" style="display:none;">图片加载失败</div>` : 
                        '<div class="no-image">无图片</div>'
                    }
                </td>
                <td class="color-analysis" data-preview-url="${order['合成预览'] || ''}">
                    <div class="loading">分析中...</div>
                </td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    charStats.innerHTML = tableHTML;
    resultContainer.style.display = 'block';
    
    // 表格渲染后，绑定点击事件
    setTimeout(() => {
        const rows = document.querySelectorAll('.order-table tbody tr');
        rows.forEach(row => {
            row.addEventListener('click', function () {
                this.classList.toggle('selected');
            });
        });
        
        // 绑定图片点击事件
        const previewImages = document.querySelectorAll('.order-preview-img');
        previewImages.forEach(img => {
            img.addEventListener('click', function(e) {
                e.stopPropagation(); // 阻止行点击事件
                showImageModal(this.src);
            });
        });
        
        // 开始分析每个订单的图片颜色
        analyzeAllOrderColors();
    }, 0);
}

// 分析所有订单的图片颜色
function analyzeAllOrderColors() {
    const colorAnalysisCells = document.querySelectorAll('.color-analysis');
    
    colorAnalysisCells.forEach((cell, index) => {
        const previewUrl = cell.getAttribute('data-preview-url');
        const orderRow = cell.closest('tr');
        const customTextCell = orderRow.querySelector('td:nth-child(6)'); // 定制文字列
        
        // 检查是否有定制文字
        const hasCustomText = customTextCell && 
                             customTextCell.textContent && 
                             customTextCell.textContent.trim() !== '--' && 
                             customTextCell.textContent.trim() !== '';
        
        if (previewUrl && previewUrl !== '--' && hasCustomText) {
            analyzeImageColors(previewUrl, cell);
        } else if (!hasCustomText) {
            cell.innerHTML = '<div class="no-custom-text">无定制文字</div>';
        } else {
            cell.innerHTML = '<div class="no-image">无图片</div>';
        }
    });
}

// RGB转CMYK转换函数
function rgbToCmyk(r, g, b) {
    // 将RGB值标准化到0-1范围
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    
    // 计算K（黑色）
    const k = 1 - Math.max(red, green, blue);
    
    // 避免除零错误
    if (k === 1) {
        return { c: 0, m: 0, y: 0, k: 1 };
    }
    
    // 计算CMY
    const c = (1 - red - k) / (1 - k);
    const m = (1 - green - k) / (1 - k);
    const y = (1 - blue - k) / (1 - k);
    
    return {
        c: Math.round(c * 100),
        m: Math.round(m * 100),
        y: Math.round(y * 100),
        k: Math.round(k * 100)
    };
}

// CMYK转RGB转换函数
function cmykToRgb(c, m, y, k) {
    // 将CMYK值标准化到0-1范围
    const cyan = c / 100;
    const magenta = m / 100;
    const yellow = y / 100;
    const black = k / 100;
    
    // 计算RGB
    const r = Math.round(255 * (1 - cyan) * (1 - black));
    const g = Math.round(255 * (1 - magenta) * (1 - black));
    const b = Math.round(255 * (1 - yellow) * (1 - black));
    
    return { r, g, b };
}

// 分析图片颜色（CMYK版本）
function analyzeImageColors(imageUrl, cellElement) {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // 处理跨域问题
    
    img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 设置canvas尺寸
        canvas.width = img.width;
        canvas.height = img.height;
        
        // 绘制图片到canvas
        ctx.drawImage(img, 0, 0);
        
        // 获取图片数据
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // 分析CMYK颜色
        const cmykColorCount = {};
        const totalPixels = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];
            
            // 跳过透明像素
            if (a < 128) continue;
            
            // 转换为CMYK
            const cmyk = rgbToCmyk(r, g, b);
            
            // 量化CMYK值（每5%分为一组，提高精度）
            const quantizedC = Math.round(cmyk.c / 5) * 5;
            const quantizedM = Math.round(cmyk.m / 5) * 5;
            const quantizedY = Math.round(cmyk.y / 5) * 5;
            const quantizedK = Math.round(cmyk.k / 5) * 5;
            
            const cmykKey = `${quantizedC},${quantizedM},${quantizedY},${quantizedK}`;
            cmykColorCount[cmykKey] = (cmykColorCount[cmykKey] || 0) + 1;
        }
        
        // 转换为数组并计算占比
        const colorArray = Object.entries(cmykColorCount).map(([cmykKey, count]) => {
            const [c, m, y, k] = cmykKey.split(',').map(Number);
            const rgb = cmykToRgb(c, m, y, k);
            
            return {
                cmyk: { c, m, y, k },
                color: `rgb(${rgb.r},${rgb.g},${rgb.b})`,
                count: count,
                percentage: ((count / totalPixels) * 100).toFixed(2)
            };
        });
        
        // 过滤掉占比为0的颜色，并按占比从高到低排序
        const filteredColors = colorArray.filter(color => parseFloat(color.percentage) > 0);
        filteredColors.sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage));
        
        // 只显示前8个主要颜色
        const topColors = filteredColors.slice(0, 8);
        
        // 显示颜色信息
        displayColorAnalysis(cellElement, topColors);
        
        // 检查白色占比（CMYK中K=0且CMY都接近0）
        const whitePercentage = checkWhitePercentageCMYK(colorArray);
        if (whitePercentage > 99) {
            // 如果白色占比超过99%，在单元格中标记
            cellElement.setAttribute('data-white-dominant', 'true');
        }
    };
    
    img.onerror = function() {
        cellElement.innerHTML = '<div class="error">图片加载失败</div>';
    };
    
    img.src = imageUrl;
}

// 检查白色占比（CMYK版本）
function checkWhitePercentageCMYK(colorArray) {
    let whitePercentage = 0;
    
    colorArray.forEach(color => {
        if (color.cmyk) {
            const { c, m, y, k } = color.cmyk;
            
            // 检查是否为白色（CMYK中K=0且CMY都接近0）
            if (k <= 5 && c <= 5 && m <= 5 && y <= 5) {
                whitePercentage += parseFloat(color.percentage);
            }
        }
    });
    
    return whitePercentage;
}

// 选择最适合印刷的颜色
function selectBestPrintColor(colorItems) {
    let bestColor = null;
    let bestScore = -1;
    
    colorItems.forEach(item => {
        const cmykText = item.getAttribute('data-cmyk');
        if (cmykText) {
            // 解析CMYK值
            const cmykMatch = cmykText.match(/C:(\d+)% M:(\d+)% Y:(\d+)% K:(\d+)%/);
            if (cmykMatch) {
                const c = parseInt(cmykMatch[1]);
                const m = parseInt(cmykMatch[2]);
                const y = parseInt(cmykMatch[3]);
                const k = parseInt(cmykMatch[4]);
                
                // 计算印刷适合度分数
                const score = calculatePrintScore(c, m, y, k);
                
                if (score > bestScore) {
                    bestScore = score;
                    bestColor = item.querySelector('.color-swatch').style.backgroundColor;
                }
            }
        }
    });
    
    // 如果没有找到合适的颜色，使用倒数第二占比的颜色
    if (!bestColor && colorItems.length >= 2) {
        const secondColorItem = colorItems[colorItems.length - 2];
        bestColor = secondColorItem.querySelector('.color-swatch').style.backgroundColor;
    }
    
    return bestColor;
}

// 计算印刷适合度分数
function calculatePrintScore(c, m, y, k) {
    let score = 0;
    
    // 避免纯白色（所有值都很低）
    if (c <= 5 && m <= 5 && y <= 5 && k <= 5) {
        return -100;
    }
    
    // 避免纯黑色（K值过高）
    if (k >= 90) {
        return -50;
    }
    
    // 偏好中等K值（20-70%）
    if (k >= 20 && k <= 70) {
        score += 30;
    } else if (k >= 10 && k <= 80) {
        score += 20;
    }
    
    // 偏好有色彩的颜色（CMY至少有一个值较高）
    const maxCmy = Math.max(c, m, y);
    if (maxCmy >= 30) {
        score += 25;
    } else if (maxCmy >= 15) {
        score += 15;
    }
    
    // 偏好平衡的颜色（CMY值相对平衡）
    const cmyDiff = Math.abs(c - m) + Math.abs(m - y) + Math.abs(y - c);
    if (cmyDiff <= 30) {
        score += 20;
    } else if (cmyDiff <= 50) {
        score += 10;
    }
    
    // 避免过于饱和的颜色（单个CMY值过高）
    if (c >= 80 || m >= 80 || y >= 80) {
        score -= 10;
    }
    
    // 偏好适合文字的颜色（K值适中，有足够的对比度）
    if (k >= 30 && k <= 60) {
        score += 15;
    }
    
    // 偏好经典印刷色（如深蓝、深红等）
    if ((c >= 60 && m <= 20 && y <= 20) || // 深蓝
        (m >= 60 && c <= 20 && y <= 20) || // 深红
        (y >= 60 && c <= 20 && m <= 20)) { // 深黄
        score += 10;
    }
    
    return score;
}

// 显示图片模态框
function showImageModal(imageSrc) {
    // 创建模态框
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-btn">&times;</span>
            <img src="${imageSrc}" alt="大图预览" class="modal-image">
        </div>
    `;
    
    // 添加到页面
    document.body.appendChild(modal);
    
    // 绑定关闭事件
    const closeBtn = modal.querySelector('.close-btn');
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    // 点击模态框背景关闭
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
    
    // ESC键关闭
    document.addEventListener('keydown', function closeOnEsc(e) {
        if (e.key === 'Escape') {
            document.body.removeChild(modal);
            document.removeEventListener('keydown', closeOnEsc);
        }
    });
}

// 生成定制文字
function generateCustomText(orderData) {    
    if (!cs) {
        console.error('CSInterface未初始化');
        alert('插件未正确初始化，请重新加载');
        return;
    }
    
    // 检查Photoshop是否打开
    cs.evalScript('app.documents.length', function(result) {
        if (result === 'EvalScript error' || result === '0') {
            alert('请先打开一个Photoshop文档！');
            return;
        }
        
        // 继续执行生成逻辑
        let processedCount = 0;
        let errorCount = 0;
        let globalTextIndex = 0; // 全局文字索引，确保位置连续
        
        // 分析每个订单
        orderData.orders.forEach((order, index) => {
            const customText = order['定制文字'] || '';
            const quantity = parseInt(order['制作数量']) || 1;
            const categoryName = order['类目名称'] || '';
            
            // 新增：检查品类信息是否包含10.5
            const shouldPrint = checkCategoryFor10_5(categoryName);
            if (!shouldPrint) {
                console.log('跳过订单', order['订单编号'], '：品类信息不包含10.5');
                return;
            }
            
            // 检查是否有定制文字
            if (!customText || customText === '--' || customText.trim() === '') {
                // 跳过没有定制文字的订单，不更新全局索引
                return;
            }
            
            if (customText && customText !== '--') {
                // 获取颜色分析结果
                const colorCell = document.querySelector(`.order-table tbody tr:nth-child(${index + 1}) .color-analysis`);
                
                if (colorCell) {
                    const colorItems = colorCell.querySelectorAll('.color-item');
                    
                    if (colorItems.length >= 2) {
                        // 检查是否为白色主导图片
                        const isWhiteDominant = colorCell.getAttribute('data-white-dominant') === 'true';
                        
                        let selectedColor;
                        if (isWhiteDominant) {
                            // 如果白色占比超过99%，使用白色
                            selectedColor = 'rgb(255, 255, 255)';
                        } else {
                            // 如果不是白色主导，使用黑色
                            selectedColor = 'rgb(0, 0, 0)';
                        }
                        
                        // 解析类目名称中的尺寸信息
                        const sizeInfo = parseCategorySize(categoryName);
                        
                        // 检查是否包含逗号，计算实际需要的位置数量
                        const textItems = customText.includes(',') ? customText.split(',').map(item => item.trim()) : [customText];
                        const productAttribute = order['商品属性'] || '';
                        
                        // 特殊逻辑：如果商品属性是3pc且有逗号分隔，只打印一次所有文字
                        let actualQuantity;
                        if (textItems.length > 1 && productAttribute.toLowerCase().includes('3pc')) {
                            actualQuantity = textItems.length; // 只打印一次所有文字
                            console.log(`订单 ${order['订单编号']} 检测到3pc商品属性，逗号分隔文字只打印一次: ${textItems.join(', ')}`);
                        } else {
                            actualQuantity = textItems.length > 1 ? (textItems.length * quantity) : quantity; // 有逗号分隔按制作数量重复打印
                        }
                        
                        // 判断是否需要按制作数量重复打印
                        const shouldRepeatByQuantity = !(textItems.length > 1 && productAttribute.toLowerCase().includes('3pc'));
                        generateTextInPhotoshop(customText, quantity, selectedColor, order['订单编号'], globalTextIndex, categoryName, sizeInfo, order['商品属性'], shouldRepeatByQuantity);
                        globalTextIndex += actualQuantity; // 更新全局索引
                        processedCount++;
                    } else {
                        errorCount++;
                    }
                } else {
                    errorCount++;
                }
            }
        });
        
    });
}

// 在Photoshop中生成文字
function generateTextInPhotoshop(text, quantity, color, orderNumber, startIndex, categoryName, sizeInfo, productAttribute, shouldRepeatByQuantity = true) {
    // 使用全局的cs变量
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    // 检查是否有定制文字
    if (!text || text === '--' || text.trim() === '') {
        console.log('跳过订单', orderNumber, '：无定制文字');
        return;
    }
    
    // 解析颜色
    const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!rgbMatch) return;
    
    const r = parseInt(rgbMatch[1]);
    const g = parseInt(rgbMatch[2]);
    const b = parseInt(rgbMatch[3]);
    
    // 检查是否包含逗号，如果包含则分行处理
    const textItems = text.includes(',') ? text.split(',').map(item => item.trim()) : [text];
    const totalItems = textItems.length;
    
    // 使用动态配置的字体大小
    const fontSize = sizeInfo ? sizeInfo.fontSize : TEXT_CONFIG.fontSize;
    
    // 根据商品属性确定字体
    const getFontByAttribute = (attribute) => {
        if (!attribute) return TEXT_CONFIG.defaultFont; // 使用配置中的默认字体
        
        // 根据商品属性关键词匹配字体
        const attributeLower = attribute.toLowerCase();
        
        if (attributeLower.includes('黑体') || attributeLower.includes('bold')) {
            return 'SimHei';
        } else if (attributeLower.includes('宋体') || attributeLower.includes('song')) {
            return 'SimSun';
        } else if (attributeLower.includes('楷体') || attributeLower.includes('kai')) {
            return 'KaiTi';
        } else if (attributeLower.includes('微软雅黑') || attributeLower.includes('yahei')) {
            return 'MicrosoftYaHei';
        } else if (attributeLower.includes('arial') || attributeLower.includes('arial')) {
            return 'Arial';
        } else {
            return TEXT_CONFIG.defaultFont; // 使用配置中的默认字体
        }
    };
    
    const fontFamily = getFontByAttribute(productAttribute);
    
    // 生成文字图层
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                var textColor = new SolidColor();
                textColor.rgb.red = ${r};
                textColor.rgb.green = ${g};
                textColor.rgb.blue = ${b};
                var fontSize = ${fontSize};
                var fontFamily = "${fontFamily}";
                var spacingX = ${TEXT_CONFIG.spacingX};
                var spacingY = ${TEXT_CONFIG.spacingY};
                var startX = ${TEXT_CONFIG.startX};
                var startY = ${TEXT_CONFIG.startY};
                var maxPerRow = ${TEXT_CONFIG.maxPerRow};
                var globalStartIndex = ${startIndex};
                var textItems = ${JSON.stringify(textItems)};
                var totalItems = ${totalItems};
                
                // 获取文档分辨率用于像素到厘米的转换
                var docResolution = doc.resolution;
                var pixelsPerCm = docResolution / 2.54; // 1英寸 = 2.54厘米
                
                if (totalItems > 1) {
                    // 如果有逗号分隔，根据shouldRepeatByQuantity决定是否按制作数量重复打印
                    if (${shouldRepeatByQuantity}) {
                        // 按制作数量重复打印每个分隔内容
                        for (var i = 0; i < ${quantity}; i++) {
                            for (var j = 0; j < totalItems; j++) {
                                var globalIndex = globalStartIndex + (i * totalItems) + j;
                                var row = Math.floor(globalIndex / maxPerRow);
                                var col = globalIndex % maxPerRow;
                                var posXPixels = startX + (col * spacingX);
                                var posYPixels = startY + (row * spacingY);
                                var posXCm = posXPixels / pixelsPerCm;
                                var posYCm = posYPixels / pixelsPerCm;
                                var textLayer = doc.artLayers.add();
                                textLayer.kind = LayerKind.TEXT;
                                textLayer.textItem.contents = textItems[j];
                                textLayer.textItem.position = [posXCm, posYCm];
                                textLayer.textItem.size = fontSize;
                                textLayer.textItem.font = fontFamily;
                                textLayer.textItem.color = textColor;
                                textLayer.name = "定制文字_" + textItems[j] + "_" + (i + 1) + "_" + (j + 1);
                            }
                        }
                    } else {
                        // 3pc商品属性：制作数量除以3，每个文字按除以3后的数量打印
                        var dividedQuantity = Math.ceil(${quantity} / 3);
                        for (var i = 0; i < dividedQuantity; i++) {
                            for (var j = 0; j < totalItems; j++) {
                                var globalIndex = globalStartIndex + (i * totalItems) + j;
                                var row = Math.floor(globalIndex / maxPerRow);
                                var col = globalIndex % maxPerRow;
                                var posXPixels = startX + (col * spacingX);
                                var posYPixels = startY + (row * spacingY);
                                var posXCm = posXPixels / pixelsPerCm;
                                var posYCm = posYPixels / pixelsPerCm;
                                
                                var textLayer = doc.artLayers.add();
                                textLayer.kind = LayerKind.TEXT;
                                textLayer.textItem.contents = textItems[j];
                                textLayer.textItem.position = [posXCm, posYCm];
                                textLayer.textItem.size = fontSize;
                                textLayer.textItem.font = fontFamily;
                                textLayer.textItem.color = textColor;
                                textLayer.name = "定制文字_" + textItems[j] + "_" + (i + 1) + "_" + (j + 1);
                            }
                        }
                    }
                } else {
                    // 如果没有逗号分隔，按原来的数量打印
                    for (var i = 0; i < ${quantity}; i++) {
                        var globalIndex = globalStartIndex + i;
                        var row = Math.floor(globalIndex / maxPerRow);
                        var col = globalIndex % maxPerRow;
                        var posXPixels = startX + (col * spacingX);
                        var posYPixels = startY + (row * spacingY);
                        var posXCm = posXPixels / pixelsPerCm;
                        var posYCm = posYPixels / pixelsPerCm;
                        
                        var textLayer = doc.artLayers.add();
                        textLayer.kind = LayerKind.TEXT;
                        textLayer.textItem.contents = textItems[0];
                        textLayer.textItem.position = [posXCm, posYCm];
                        textLayer.textItem.size = fontSize;
                        textLayer.textItem.font = fontFamily;
                        textLayer.textItem.color = textColor;
                        textLayer.name = "定制文字_" + textItems[0] + "_" + (i + 1);
                    }
                }
                
                "success";
            } else {
                alert("请先打开一个Photoshop文档！");
            }
        } catch(e) {
            console.log('文字图层创建结果:', e);
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result && result !== "success") {
            console.log('文字图层创建结果:', result);
        }
    });
}


// 显示颜色分析结果（CMYK版本）
function displayColorAnalysis(cellElement, colorArray) {
    if (colorArray.length === 0) {
        cellElement.innerHTML = '<div class="no-colors">无有效颜色</div>';
        return;
    }
    
    // 获取订单信息
    const orderRow = cellElement.closest('tr');
    const orderIndex = orderRow ? Array.from(orderRow.parentNode.children).indexOf(orderRow) : -1;
    const customTextCell = orderRow ? orderRow.querySelector('td:nth-child(6)') : null;
    const customText = customTextCell ? customTextCell.textContent.trim() : '';
    
    let colorHTML = '<div class="color-list">';
    
    colorArray.forEach((colorInfo, index) => {
        const cmykText = colorInfo.cmyk ? 
            `C:${colorInfo.cmyk.c}% M:${colorInfo.cmyk.m}% Y:${colorInfo.cmyk.y}% K:${colorInfo.cmyk.k}%` : '';
        
        colorHTML += `
            <div class="color-item clickable-color" 
                 title="${colorInfo.color} - ${colorInfo.percentage}% - ${cmykText} (点击设置该订单定制文字颜色)"
                 data-color="${colorInfo.color}"
                 data-rgb="${colorInfo.color.replace('rgb(', '').replace(')', '')}"
                 data-cmyk="${cmykText}"
                 data-order-index="${orderIndex}"
                 data-custom-text="${customText}">
                <div class="color-swatch" style="background-color: ${colorInfo.color}"></div>
                <div class="color-info">
                    <span class="color-percentage">${colorInfo.percentage}%</span>
                    <span class="color-cmyk">${cmykText}</span>
                </div>
            </div>
        `;
    });
    
    colorHTML += '</div>';
    cellElement.innerHTML = colorHTML;
    
    // 绑定颜色点击事件
    const colorItems = cellElement.querySelectorAll('.clickable-color');
    colorItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.stopPropagation(); // 阻止行点击事件
            const rgb = this.getAttribute('data-rgb');
            const customText = this.getAttribute('data-custom-text');
            
            if (customText && customText !== '--') {
                setOrderTextColor(rgb, customText);
            } else {
                alert('该订单没有定制文字，无法设置颜色');
            }
        });
    });
}

// 设置Photoshop颜色（保留原有功能）
function setPhotoshopColor(rgbString, colorDisplay) {
    try {
        if (!cs) {
            console.error('CSInterface未初始化');
            return;
        }
        const rgb = rgbString.split(',').map(Number);
        
        // 调用Photoshop脚本设置前景色
        const script = `
            try {
                // 获取当前文档
                if (app.documents.length > 0) {
                    var doc = app.activeDocument;
                    
                    // 创建新的前景色
                    var newColor = new SolidColor();
                    newColor.rgb.red = ${rgb[0]};
                    newColor.rgb.green = ${rgb[1]};
                    newColor.rgb.blue = ${rgb[2]};
                    
                    // 设置前景色
                    app.foregroundColor = newColor;
                    
                    
                } else {
                    alert("请先打开一个Photoshop文档！");
                }
            } catch(e) {
                alert("设置颜色失败: " + e.message);
            }
        `;
        
        cs.evalScript(script, function(result) {
        });
        
    } catch (error) {
        console.error('设置Photoshop颜色失败:', error);
        alert('设置颜色失败，请确保Photoshop已打开并加载了文档');
    }
}

// 设置订单定制文字颜色
function setOrderTextColor(rgbString, customText) {
    try {
        if (!cs) {
            console.error('CSInterface未初始化');
            return;
        }
        const rgb = rgbString.split(',').map(Number);
        
        // 新逻辑：遍历所有图层，批量修改名称包含customText的文字图层颜色
        const script = `
            try {
                if (app.documents.length > 0) {
                    var doc = app.activeDocument;
                    var rgb = [${rgb[0]}, ${rgb[1]}, ${rgb[2]}];
                    var textColor = new SolidColor();
                    textColor.rgb.red = rgb[0];
                    textColor.rgb.green = rgb[1];
                    textColor.rgb.blue = rgb[2];
                    var customText = "${customText}";
                    var updatedCount = 0;
                    for (var i = 0; i < doc.layers.length; i++) {
                        var layer = doc.layers[i];
                        if (layer.kind === LayerKind.TEXT && layer.name.indexOf(customText) !== -1) {
                            layer.textItem.color = textColor;
                            updatedCount++;
                        }
                    }
                    if (updatedCount > 0) {
                        "text_layer:" + updatedCount;
                    } else {
                        "no_text_layer";
                    }
                } else {
                    "no_document";
                }
            } catch(e) {
                "error:" + e.message;
            }
        `;
        cs.evalScript(script, function(result) {
            if (result && result.startsWith("text_layer:")) {
                var count = result.substring(10);
                alert("已修改 " + count + " 个文字图层的颜色！");
            } else if (result === "no_text_layer") {
                // 如果没找到文字图层，设置调色板颜色
                setPhotoshopColor(rgbString, "调色板颜色");
            } else if (result === "no_document") {
                alert("请先打开一个Photoshop文档！");
            } else if (result && result.startsWith("error:")) {
                alert("设置颜色失败: " + result.substring(6));
            } else {
                alert("未知返回: " + result);
            }
        });
    } catch (error) {
        console.error('设置订单文字颜色失败:', error);
        alert('设置文字颜色失败，请确保Photoshop已打开并加载了文档');
    }
}

// 显示图层查找对话框
function showLayerSearchDialog() {
    // 创建模态对话框
    const modal = document.createElement('div');
    modal.className = 'layer-search-modal';
    modal.innerHTML = `
        <div class="layer-search-content">
            <div class="layer-search-header">
                <h3>查找图层</h3>
                <span class="close-btn" onclick="closeLayerSearchDialog()">&times;</span>
            </div>
            <div class="layer-search-body">
                <div class="search-input-group">
                    <label for="layerSearchInput">图层名称关键词：</label>
                    <input type="text" id="layerSearchInput" placeholder="输入图层名称关键词..." />
                </div>
                <div class="search-options">
                    <label>
                        <input type="checkbox" id="caseSensitive" />
                        区分大小写
                    </label>
                    <label>
                        <input type="checkbox" id="exactMatch" />
                        精确匹配
                    </label>
                </div>
                <div class="search-buttons">
                    <button id="searchLayersBtn" class="search-btn">查找图层</button>
                    <button id="selectAllLayersBtn" class="select-all-btn">全选图层</button>
                    <button id="deselectAllLayersBtn" class="deselect-all-btn">取消全选</button>
                </div>
                <div class="search-results">
                    <h4>查找结果：</h4>
                    <div id="layerSearchResults" class="layer-results"></div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // 绑定事件
    const searchBtn = document.getElementById('searchLayersBtn');
    const selectAllBtn = document.getElementById('selectAllLayersBtn');
    const deselectAllBtn = document.getElementById('deselectAllLayersBtn');
    const searchInput = document.getElementById('layerSearchInput');
    
    searchBtn.addEventListener('click', function() {
        const keyword = searchInput.value.trim();
        if (keyword) {
            searchLayers(keyword);
        } else {
            alert('请输入查找关键词');
        }
    });
    
    selectAllBtn.addEventListener('click', function() {
        selectAllLayers();
    });
    
    deselectAllBtn.addEventListener('click', function() {
        deselectAllLayers();
    });
    
    // 回车键搜索
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });
}

// 关闭图层查找对话框
function closeLayerSearchDialog() {
    const modal = document.querySelector('.layer-search-modal');
    if (modal) {
        modal.remove();
    }
}

// 查找图层
function searchLayers(keyword) {
    const caseSensitive = document.getElementById('caseSensitive').checked;
    const exactMatch = document.getElementById('exactMatch').checked;
    
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                var layers = [];
                var keyword = "${keyword}";
                var caseSensitive = ${caseSensitive};
                var exactMatch = ${exactMatch};
                
                // 遍历所有图层
                for (var i = 0; i < doc.layers.length; i++) {
                    var layer = doc.layers[i];
                    var layerName = layer.name;
                    
                    // 根据搜索条件进行匹配
                    var isMatch = false;
                    
                    if (exactMatch) {
                        // 精确匹配
                        if (caseSensitive) {
                            isMatch = (layerName === keyword);
                        } else {
                            isMatch = (layerName.toLowerCase() === keyword.toLowerCase());
                        }
                    } else {
                        // 模糊匹配
                        if (caseSensitive) {
                            isMatch = (layerName.indexOf(keyword) !== -1);
                        } else {
                            isMatch = (layerName.toLowerCase().indexOf(keyword.toLowerCase()) !== -1);
                        }
                    }
                    
                    if (isMatch) {
                        layers.push({
                            name: layerName,
                            index: i,
                            visible: layer.visible,
                            locked: layer.locked
                        });
                    }
                }
                
                // 手动构建JSON字符串
                var jsonString = "[";
                for (var j = 0; j < layers.length; j++) {
                    var layer = layers[j];
                    // 安全地处理图层名称
                    var safeName = layer.name.replace(/"/g, '\\\\"');
                    
                    jsonString += "{";
                    jsonString += '"name":"' + safeName + '",';
                    jsonString += '"index":' + layer.index + ',';
                    jsonString += '"visible":' + (layer.visible ? 'true' : 'false') + ',';
                    jsonString += '"locked":' + (layer.locked ? 'true' : 'false');
                    jsonString += "}";
                    if (j < layers.length - 1) {
                        jsonString += ",";
                    }
                }
                jsonString += "]";
                
                jsonString;
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        console.log("ExtendScript返回结果:", result);
        console.log("结果类型:", typeof result);
        
        if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
            return;
        }
        
        if (result.startsWith("error:")) {
            alert("查找图层失败: " + result.substring(6));
            return;
        }
        
        if (result === "EvalScript error" || result === undefined || result === null) {
            alert("ExtendScript执行失败，请检查Photoshop是否正常运行");
            return;
        }
        
        try {
            const layers = JSON.parse(result);
            displayLayerSearchResults(layers, keyword);
        } catch (e) {
            console.error("JSON解析错误:", e);
            console.error("原始结果:", result);
            alert("解析结果失败: " + e.message + "\n原始数据: " + (result ? result.substring(0, 100) : "无数据"));
        }
    });
}

// 显示图层查找结果
function displayLayerSearchResults(layers, keyword) {
    const resultsContainer = document.getElementById('layerSearchResults');
    
    if (layers.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">未找到匹配的图层</div>';
        return;
    }
    
    let resultsHTML = `<div class="results-count">找到 ${layers.length} 个匹配图层：</div>`;
    
    layers.forEach((layer, index) => {
        const visibilityIcon = layer.visible ? '👁️' : '🙈';
        const lockIcon = layer.locked ? '🔒' : '🔓';
        
        resultsHTML += `
            <div class="layer-result-item" data-layer-index="${layer.index}">
                <div class="layer-info">
                    <span class="layer-name">${layer.name}</span>
                    <span class="layer-icons">
                        ${visibilityIcon} ${lockIcon}
                    </span>
                </div>
                <div class="layer-actions">
                    <button class="select-layer-btn" onclick="selectLayer(${layer.index})">选择</button>
                    <button class="show-layer-btn" onclick="showLayer(${layer.index})">显示</button>
                    <button class="hide-layer-btn" onclick="hideLayer(${layer.index})">隐藏</button>
                </div>
            </div>
        `;
    });
    
    resultsContainer.innerHTML = resultsHTML;
}

// 选择图层
function selectLayer(layerIndex) {
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                var layer = doc.layers[${layerIndex}];
                
                // 取消选择所有图层
                doc.activeLayer = doc.layers[0];
                
                // 选择指定图层
                doc.activeLayer = layer;
                
                "success";
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result === "success") {
            alert("图层已选择！");
        } else if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
        } else {
            alert("选择图层失败: " + result.substring(6));
        }
    });
}

// 显示图层
function showLayer(layerIndex) {
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                var layer = doc.layers[${layerIndex}];
                
                layer.visible = true;
                
                "success";
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result === "success") {
            alert("图层已显示！");
        } else if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
        } else {
            alert("显示图层失败: " + result.substring(6));
        }
    });
}

// 隐藏图层
function hideLayer(layerIndex) {
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                var layer = doc.layers[${layerIndex}];
                
                layer.visible = false;
                
                "success";
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result === "success") {
            alert("图层已隐藏！");
        } else if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
        } else {
            alert("隐藏图层失败: " + result.substring(6));
        }
    });
}

// 全选图层
function selectAllLayers() {
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                
                // 选择所有图层
                for (var i = 0; i < doc.layers.length; i++) {
                    doc.layers[i].selected = true;
                }
                
                "success";
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result === "success") {
            alert("所有图层已选择！");
        } else if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
        } else {
            alert("全选图层失败: " + result.substring(6));
        }
    });
}

// 取消全选图层
function deselectAllLayers() {
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                
                // 取消选择所有图层
                for (var i = 0; i < doc.layers.length; i++) {
                    doc.layers[i].selected = false;
                }
                
                "success";
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result === "success") {
            alert("已取消全选图层！");
        } else if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
        } else {
            alert("取消全选图层失败: " + result.substring(6));
        }
    });
}



// 多方向复制图层功能
// direction: 'up', 'down', 'left', 'right'
function duplicateLayer(direction = 'down') {
    if (!cs) {
        console.error('CSInterface未初始化');
        return;
    }
    // 获取用户输入的参数
    const duplicateCount = parseInt(document.getElementById('duplicateCount').value) || 1;
    const duplicateSpacing = parseFloat(document.getElementById('duplicateSpacing').value) || 3;
    
    // 验证输入
    if (duplicateCount < 1 || duplicateCount > 100) {
        alert('复制数量必须在1-100之间！');
        return;
    }
    
    if (duplicateSpacing < 0.1 || duplicateSpacing > 100) {
        alert('间距必须在0.1-100cm之间！');  
        return;
    }
    
    // 根据方向确定位移
    let offsetX = 0, offsetY = 0;
    let directionText = '';
    
    switch(direction) {
        case 'up':
            offsetY = -1;
            directionText = '向上';
            break;
        case 'down':
            offsetY = 1;
            directionText = '向下';
            break;
        case 'left':
            offsetX = -1;
            directionText = '向左';
            break;
        case 'right':
            offsetX = 1;
            directionText = '向右';
            break;
        default:
            offsetY = 1;
            directionText = '向下';
    }
    
    const script = `
        try {
            if (app.documents.length > 0) {
                var doc = app.activeDocument;
                
                // 检查是否有选中的图层
                if (doc.activeLayer) {
                    var originalLayer = doc.activeLayer;
                    var originalName = originalLayer.name;
                    
                    // 间距像素值
                    var spacingPixels = Math.round(${duplicateSpacing} * 1);
                    
                    // 复制图层
                    for (var i = 1; i <= ${duplicateCount}; i++) {
                        // 复制图层
                        originalLayer.duplicate();
                        var newLayer = doc.activeLayer;
                        
                        // 根据方向移动图层
                        newLayer.translate(${offsetX} * spacingPixels , ${offsetY} * spacingPixels );
                        
                        // 重命名新图层
                        newLayer.name = originalName + "_复制" + i;
                    }
                    
                    // 重新选中原图层
                    originalLayer.selected = true;
                    
                    "success:" + ${duplicateCount} + "个图层已复制";
                } else {
                    "no_selection";
                }
            } else {
                "no_document";
            }
        } catch(e) {
            "error:" + e.message;
        }
    `;
    
    cs.evalScript(script, function(result) {
        if (result === "no_document") {
            alert("请先打开一个Photoshop文档！");
            return;
        }
        
        if (result === "no_selection") {
            alert("请先选中一个图层！");
            return;
        }
        
        if (result.startsWith("error:")) {
            alert(directionText + "复制图层失败: " + result.substring(6));
            return;
        }
        
        if (result === "EvalScript error" || result === undefined || result === null) {
            alert("ExtendScript执行失败，请检查Photoshop是否正常运行");
            return;
        }
        
        if (result.startsWith("success:")) {
            const count = result.substring(8);
            alert("已成功" + directionText + "复制 " + count + " 个图层！");
            return;
        }
        
        // 未知结果
        alert(directionText + "复制完成，但返回了未知结果: " + result);
    });
}

// 各方向复制图层的便捷函数
function duplicateLayerDown() {
    duplicateLayer('down');
}

function duplicateLayerUp() {
    duplicateLayer('up');
}

function duplicateLayerLeft() {
    duplicateLayer('left');
}

function duplicateLayerRight() {
    duplicateLayer('right');
}