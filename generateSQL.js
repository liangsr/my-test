const XLSX = require("xlsx");
const fs = require('fs');
const _ = require('lodash');

function readFromExcel(filepath) {
    try {
        const workbook = XLSX.readFile(filepath);
        const sheetNames = workbook.SheetNames;
    
        if (sheetNames.length === 0) {
            return {rows: [], sheetName: ""};
        }
    
        // 获取第一个工作表
        const worksheet = workbook.Sheets[sheetNames[0]];
        
        // 将工作表转换为JSON
        const rows = XLSX.utils.sheet_to_json(worksheet);
    
        return {rows: rows, sheetName: sheetNames[0]};
    } catch(e) {
        console.error(`读取Excel文件失败: ${e.message}`);
        return {rows: [], sheetName: ""};
    }
}

function formatValue(value) {
    if (value === undefined || value === null) {
        return 'NULL';
    }
    if (typeof value === 'number') {
        return value;
    }
    // 处理日期格式
    if (value instanceof Date) {
        return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
    }
    // 处理字符串，转义单引号
    return `'${value.toString().replace(/'/g, "''")}'`;
}

function generateSQL(data) {
    const tableName = 'retailer';
    
    // 获取所有字段名
    const fields = [
        'license_number',
        'name',
        'unified_social_credit_code',
        'address',
        'permittee',
        'contact_number',
        'id_number',
        'id_address',
        'issue_date',
        'license_valid_start',
        'license_valid_end',
        'license_invalid',
        'license_status',
        'supply_status',
        'category',
        'credit_rating',
        'credit_score',
        'retail_format',
        'type',
        'monopoly_manager',
        'sales_manager',
        'management_office',
        'territory',
        'district',
        'street',
        'community'
    ];

    // 构建SQL语句头部
    let sql = `-- 生成时间: ${new Date().toLocaleString()}\n`;
    sql += `-- 数据条数: ${data.length}\n`;
    sql += '-- 表名: retailer\n\n';
    sql += `INSERT INTO ${tableName}\n(\n    ${fields.join(',\n    ')}\n)\nVALUES\n`;

    // 构建每条记录的值
    const values = data.map((row, index) => {
        const retailer = {
            license_number: row['许可证号'],
            name: row['企业（字号）名称'],
            unified_social_credit_code: row['统一社会信用代码'],
            address: row['经营地址'],
            permittee: row['持证人'],
            contact_number: _.uniq((row['联系电话'] || '').toString().replace(/\s+/g, '').split(',')).join(','),
            id_number: row['证件号码'],
            id_address: row['证件地址'],
            issue_date: row['初始制证日期'],
            license_valid_start: row['许可证有效期起'],
            license_valid_end: row['许可证有效期止'],
            license_invalid: row['许可证失效日期'] || null,
            license_status: row['许可证状态'],
            supply_status: row['供货状态'],
            category: row['客户分类'] || '未分配客户分类',
            credit_rating: row['信用等级'] ? row['信用等级'].toUpperCase() : null,
            credit_score: row['信用分值'] ? Number(row['信用分值']) : null,
            retail_format: row['零售业态'],
            type: row['企业类型'],
            monopoly_manager: row['专卖管理员'] || '未分配专卖管理员',
            sales_manager: row['客户经理'] || '未分配客户经理',
            management_office: row['队所'] || '未分配队所',
            territory: row['所属区域'],
            district: row['所属区(县市)'],
            street: row['街道(乡镇)'] || '未分配街道',
            community: row['所属社区(行政村)']
        };

        // 按字段顺序获取值并格式化
        const formattedValues = fields.map(field => formatValue(retailer[field]));
        
        // 添加行号注释和值
        return `-- 记录 ${index + 1}\n(${formattedValues.join(', ')})`;
    });

    // 组合最终的SQL语句
    sql += values.join(',\n\n') + ';';

    return sql;
}

function generateSQLStatements() {
    try {
        // 读取带经纬度的Excel文件
        const {rows} = readFromExcel("./零售户信息查询2025.4.3（带经纬度）.xlsx");
        
        if (rows.length === 0) {
            console.log("Excel文件中没有数据");
            return;
        }
        
        console.log(`Excel文件中共有 ${rows.length} 条数据`);
        
        // 取前50条数据
        const first50Rows = rows.slice(0, 50);
        
        const sqlStatements = [];
        
        first50Rows.forEach((row, index) => {
            const longitude = row['经度'];
            const latitude = row['纬度'];
            const id = index + 1; // 使用索引+1作为ID
            
            // 检查经纬度是否存在
            if (longitude && latitude) {
                const sql = `UPDATE sys_retailer_v2 
SET 
    longitude = ${longitude},
    latitude = ${latitude},
    location = ST_PointFromText('POINT(${longitude} ${latitude})', 4326)
WHERE id = ${id};`;
                
                sqlStatements.push(sql);
            } else {
                console.log(`第 ${index + 1} 条数据缺少经纬度信息:`, {
                    '许可证号': row['许可证号'],
                    '企业名称': row['企业（字号）名称'],
                    '经度': longitude,
                    '纬度': latitude
                });
            }
        });
        
        // 将SQL语句写入文件
        const sqlContent = sqlStatements.join('\n\n');
        fs.writeFileSync('update_retailer_location.sql', sqlContent, 'utf8');
        
        console.log(`\n成功生成 ${sqlStatements.length} 条SQL语句，已保存到 update_retailer_location.sql 文件中`);
        console.log('\n前5条SQL语句预览:');
        sqlStatements.slice(0, 5).forEach((sql, index) => {
            console.log(`\n--- 第 ${index + 1} 条 ---`);
            console.log(sql);
        });
        
        // 显示数据统计
        console.log(`\n数据统计:`);
        console.log(`- 总共处理: ${first50Rows.length} 条数据`);
        console.log(`- 成功生成SQL: ${sqlStatements.length} 条`);
        console.log(`- 缺少经纬度: ${first50Rows.length - sqlStatements.length} 条`);
        
    } catch (error) {
        console.error(`生成SQL语句时出错: ${error.message}`);
    }
}

function main() {
    try {
        // 读取脱敏后的文件
        console.log('开始读取脱敏文件...');
        const workbook = XLSX.readFile('零售户信息查询2025.4.3（脱敏）.xlsx');
        const sheetName = workbook.SheetNames[0];
        
        const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        console.log('读取到数据条数:', data.length);

        // 生成SQL语句
        const sql = generateSQL(data);

        // 将SQL语句写入文件
        fs.writeFileSync('insert_retailers.sql', sql, 'utf8');
        console.log('SQL语句已生成到 insert_retailers.sql 文件');

    } catch (error) {
        console.error('处理过程中发生错误：', error);
        console.error('错误详情：', error.stack);
    }
}

// 运行函数
generateSQLStatements();
main(); 