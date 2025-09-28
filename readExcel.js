const XLSX = require('xlsx');

function readExcel() {
    try {
        // 读取Excel文件
        console.log('开始读取Excel文件...');
        const workbook = XLSX.readFile('日志导出模板(1).xlsx', {
            codepage: 65001 // 使用UTF-8编码
        });
        
        // 获取任务日志工作表
        const sheetName = '任务日志';
        const worksheet = workbook.Sheets[sheetName];
        
        if (!worksheet) {
            console.error('错误：找不到"任务日志"工作表');
            return;
        }

        // 转换为JSON
        const data = XLSX.utils.sheet_to_json(worksheet, {
            raw: false, // 返回字符串
            defval: '' // 空单元格的默认值
        });
        
        if (data.length === 0) {
            console.log('工作表中没有数据');
            return;
        }

        // 打印第一条数据
        console.log('\n任务日志 - 第一条记录:');
        console.log('==========================================');
        Object.entries(data[0]).forEach(([key, value]) => {
            if (value) { // 只打印有值的字段
                console.log(`${key}: ${value}`);
            }
        });

        const formulae = XLSX.utils.sheet_to_formulae(worksheet);
        console.log('\n公式列表:');
        formulae.forEach((formula, index) => {
            console.log(`${index + 1}. ${formula}`);
        });

    } catch (error) {
        if (error.code === 'ENOENT') {
            console.error('错误：找不到文件 "日志导出模板(1).xlsx"');
        } else {
            console.error('读取文件时发生错误：', error.message);
        }
    }
}

readExcel(); 