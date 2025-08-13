function createNewDoc() {
    app.documents.add(1024, 1024, 72, "HelloWord", NewDocumentMode.RGB);
}

// 创建智能对象图层
function createSmartObjectWithCenteredText(textContent, textColor, fontSize, rectWidthCm, rectHeightCm, rectXCm, rectYCm, layerName, hasBorder) {
    try {
        if (app.documents.length === 0) {
            alert("请先打开一个PS文档");
            return "no_document";
        }
        var doc = app.activeDocument;
        
        // 设置默认参数
        textContent = textContent || "居中文字内容";
        textColor = textColor || {red: 0, green: 0, blue: 0}; // 默认黑色
        fontSize = fontSize || 20;
        rectWidthCm = rectWidthCm || 8; // 默认8厘米宽度
        rectHeightCm = rectHeightCm || 6; // 默认6厘米高度
        rectXCm = rectXCm || 2; // 默认2厘米X位置
        rectYCm = rectYCm || 2; // 默认2厘米Y位置
        layerName = layerName || "智能对象矩形";
        hasBorder = hasBorder !== undefined ? hasBorder : true; // 默认添加边框
        
        // 获取文档分辨率用于厘米到像素的转换
        var docResolution = doc.resolution;
        var pixelsPerCm = docResolution / 2.54; // 1英寸 = 2.54厘米
        
        // 将厘米转换为像素
        var rectWidth = Math.round(rectWidthCm * pixelsPerCm);
        var rectHeight = Math.round(rectHeightCm * pixelsPerCm);
        var rectX = Math.round(rectXCm * pixelsPerCm);
        var rectY = Math.round(rectYCm * pixelsPerCm);
        
        // 1. 创建矩形智能对象
        var rectLayer = doc.artLayers.add();
        rectLayer.name = layerName;
        
        // 创建矩形选区并描边
        doc.selection.select([
            [rectX, rectY],
            [rectX + rectWidth, rectY],
            [rectX + rectWidth, rectY + rectHeight],
            [rectX, rectY + rectHeight]
        ]);
        
        // 红色描边（加粗）
       
        if(hasBorder){     
            var strokeColor = new SolidColor();
            strokeColor.rgb.red = 255;
            strokeColor.rgb.green = 0;
            strokeColor.rgb.blue = 0;   
            doc.selection.stroke(strokeColor, 8, StrokeLocation.INSIDE);
        }
       
          
        doc.selection.deselect();
        // 确保边框图层可见
        rectLayer.visible = true;
        
        // 转换为智能对象
        convertToSmartObject();
        
        // 2. 进入智能对象编辑
        var desc = new ActionDescriptor();
        var ref = new ActionReference();
        ref.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
        desc.putReference(charIDToTypeID("null"), ref);
        executeAction(stringIDToTypeID("placedLayerEditContents"), desc, DialogModes.NO);
        
        var soDoc = app.activeDocument;
        
        // 3. 创建文字图层
        var textLayer = soDoc.artLayers.add();
        textLayer.kind = LayerKind.TEXT;
        textLayer.name = "居中文字";
        
        var textItem = textLayer.textItem;
        textItem.contents = textContent;
        textItem.size = fontSize;
        
        // 设置文字颜色
        var textColorObj = new SolidColor();
        textColorObj.rgb.red = textColor.red;
        textColorObj.rgb.green = textColor.green;
        textColorObj.rgb.blue = textColor.blue;
        textItem.color = textColorObj;
        
        // 4. 全选画布并居中文字
        soDoc.selection.selectAll(); // 全选画布
        soDoc.activeLayer = textLayer; // 确保选中文字图层
        
        // 水平居中
        var alignH = new ActionDescriptor();
        var refH = new ActionReference();
        refH.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
        alignH.putReference(charIDToTypeID("null"), refH);
        alignH.putEnumerated(charIDToTypeID("Usng"), charIDToTypeID("ADSt"), charIDToTypeID("AdCH"));
        executeAction(charIDToTypeID("Algn"), alignH, DialogModes.NO);
        
        // 垂直居中
        var alignV = new ActionDescriptor();
        var refV = new ActionReference();
        refV.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
        alignV.putReference(charIDToTypeID("null"), refV);
        alignV.putEnumerated(charIDToTypeID("Usng"), charIDToTypeID("ADSt"), charIDToTypeID("AdCV"));
        executeAction(charIDToTypeID("Algn"), alignV, DialogModes.NO);
        
        soDoc.selection.deselect();
        
        // 5. 保存并退出
        soDoc.save();
        soDoc.close(SaveOptions.SAVECHANGES);
        
        return "success";
        
    } catch(e) {
        return "error:" + e.message;
    }
}
// 转换为智能对象
function convertToSmartObject() {
    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);
    executeAction(stringIDToTypeID("newPlacedLayer"), desc, DialogModes.NO);
}

