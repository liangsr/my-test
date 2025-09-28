const ExcelJS = require('exceljs');

async function readExcelTemplate() {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile('可疑车辆标签导出.xlsx');
    
    const worksheet = workbook.getWorksheet('可疑车辆标签');
    
    // 读取前两行
    const row1 = worksheet.getRow(1);
    const row2 = worksheet.getRow(2);
    const row3 = worksheet.getRow(3);
    
    console.log('第一行内容:');
    row1.eachCell((cell, colNumber) => {
        console.log(`${colNumber}: ${cell.value}`);
    });
    
    console.log('\n第二行内容:');
    row2.eachCell((cell, colNumber) => {
        console.log(`${colNumber}: ${cell.value}`);
    });
    
    console.log('\n第三行内容（数据示例）:');
    row3.eachCell((cell, colNumber) => {
        console.log(`${colNumber}: ${cell.value}`);
    });
    
    // 读取列宽
    console.log('\n列宽:');
    worksheet.columns.forEach((col, index) => {
        console.log(`列 ${index + 1}: ${col.width}`);
    });
}

readExcelTemplate().catch(console.error); 