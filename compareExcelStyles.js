const ExcelJS = require('exceljs');

async function compareWorksheets() {
    const template = new ExcelJS.Workbook();
    const exported = new ExcelJS.Workbook();

    await template.xlsx.readFile('日志导出模板(1).xlsx');
    await exported.xlsx.readFile('可疑车辆标签导出.xlsx');

    const templateSheet = template.getWorksheet('可疑车辆标签');
    const exportedSheet = exported.getWorksheet('可疑车辆标签');

    // 1. 工作表级别的属性比较
    console.log('=== 工作表属性比较 ===');
    console.log('工作表名称:', {
        template: templateSheet.name,
        exported: exportedSheet.name
    });
    console.log('工作表状态:', {
        template: {
            rowCount: templateSheet.rowCount,
            columnCount: templateSheet.columnCount,
            views: templateSheet.views
        },
        exported: {
            rowCount: exportedSheet.rowCount,
            columnCount: exportedSheet.columnCount,
            views: exportedSheet.views
        }
    });

    // 2. 详细比较前两行（表头）
    console.log('\n=== 表头详细比较（前两行）===');
    for (let row = 1; row <= 2; row++) {
        console.log(`\n第 ${row} 行:`);
        for (let col = 1; col <= templateSheet.columnCount; col++) {
            const templateCell = templateSheet.getCell(row, col);
            const exportedCell = exportedSheet.getCell(row, col);
            
            if (JSON.stringify(templateCell.value) !== JSON.stringify(exportedCell.value) ||
                JSON.stringify(templateCell.style) !== JSON.stringify(exportedCell.style)) {
                console.log(`\n单元格 ${templateCell.address}:`);
                console.log('模板:', {
                    value: templateCell.value,
                    style: {
                        fill: templateCell.fill,
                        font: templateCell.font,
                        border: templateCell.border,
                        alignment: templateCell.alignment,
                        numFmt: templateCell.numFmt
                    }
                });
                console.log('导出:', {
                    value: exportedCell.value,
                    style: {
                        fill: exportedCell.fill,
                        font: exportedCell.font,
                        border: exportedCell.border,
                        alignment: exportedCell.alignment,
                        numFmt: exportedCell.numFmt
                    }
                });
            }
        }
    }

    // 3. 列属性比较
    console.log('\n=== 列属性比较 ===');
    templateSheet.columns.forEach((col, index) => {
        const templateCol = templateSheet.getColumn(index + 1);
        const exportedCol = exportedSheet.getColumn(index + 1);
        
        console.log(`\n列 ${index + 1}:`, {
            template: {
                width: templateCol.width,
                style: templateCol.style,
                hidden: templateCol.hidden
            },
            exported: {
                width: exportedCol.width,
                style: exportedCol.style,
                hidden: exportedCol.hidden
            }
        });
    });

    // 4. 合并单元格比较
    console.log('\n=== 合并单元格比较 ===');
    console.log('模板合并单元格:', Object.keys(templateSheet._merges).map(key => {
        const range = templateSheet._merges[key];
        return {
            key,
            top: range.model.top,
            left: range.model.left,
            bottom: range.model.bottom,
            right: range.model.right
        };
    }));
    console.log('导出合并单元格:', Object.keys(exportedSheet._merges).map(key => {
        const range = exportedSheet._merges[key];
        return {
            key,
            top: range.model.top,
            left: range.model.left,
            bottom: range.model.bottom,
            right: range.model.right
        };
    }));

    // 5. 样式统计
    console.log('\n=== 样式统计 ===');
    const templateStyles = new Set();
    const exportedStyles = new Set();

    templateSheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            if (cell.fill?.pattern) templateStyles.add(`Fill:${JSON.stringify(cell.fill)}`);
            if (cell.font) templateStyles.add(`Font:${JSON.stringify(cell.font)}`);
            if (cell.border) templateStyles.add(`Border:${JSON.stringify(cell.border)}`);
            if (cell.alignment) templateStyles.add(`Alignment:${JSON.stringify(cell.alignment)}`);
        });
    });

    exportedSheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            if (cell.fill?.pattern) exportedStyles.add(`Fill:${JSON.stringify(cell.fill)}`);
            if (cell.font) exportedStyles.add(`Font:${JSON.stringify(cell.font)}`);
            if (cell.border) exportedStyles.add(`Border:${JSON.stringify(cell.border)}`);
            if (cell.alignment) exportedStyles.add(`Alignment:${JSON.stringify(cell.alignment)}`);
        });
    });

    console.log('模板中的独特样式:', Array.from(templateStyles));
    console.log('导出中的独特样式:', Array.from(exportedStyles));
}

compareWorksheets().catch(err => {
    console.error('比对过程出错:', err);
}); 