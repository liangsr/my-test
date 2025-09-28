const XLSX = require('xlsx');
const _ = require('lodash');

// 测试企业名称脱敏
const testCompanyName = "厦门市同安区童水泊百货商店";
console.log('原始企业名称:', testCompanyName);

// 脱敏规则函数
const maskingRules = {
    // 统一社会信用代码：保留前四后三
    maskCreditCode: (code) => {
        if (!code) return code;
        return code.slice(0, 4) + '*'.repeat(code.length - 7) + code.slice(-3);
    },

    // 许可证号：前七位替换为*
    maskLicenseNo: (no) => {
        if (!no) return no;
        return '*'.repeat(7) + no.slice(7);
    },

    // 地址脱敏：替换市区街道路镇村
    maskAddress: (address) => {
        if (!address) return address;
        
        // 定义省份列表，这些不需要替换
        const provinces = ['福建', '浙江', '广东', '江苏', '山东', '河南', '四川', '湖北', '湖南', '河北'];
        let result = address;

        // 先处理省份，给它们加上特殊标记
        provinces.forEach(province => {
            result = result.replace(new RegExp(`${province}省?`, 'g'), `__${province}__`);
        });

        // 按长度排序的地址单位，确保先处理较长的
        const addressUnits = [
            { suffix: '街道', prefix: 'XX' },
            { suffix: '社区', prefix: 'XX' },
            { suffix: '市', prefix: '01' },
            { suffix: '区', prefix: '01' },
            { suffix: '路', prefix: 'XX' },
            { suffix: '镇', prefix: 'XX' },
            { suffix: '村', prefix: 'XX' }
        ].sort((a, b) => b.suffix.length - a.suffix.length);

        // 处理各种地址格式
        addressUnits.forEach(unit => {
            const pattern = new RegExp(`([^省市区]{1,20})(${unit.suffix})(?![省市区])`, 'g');
            result = result.replace(pattern, `${unit.prefix}$2`);
        });

        // 恢复省份的特殊标记
        provinces.forEach(province => {
            result = result.replace(new RegExp(`__${province}__`, 'g'), province);
        });

        return result;
    },

    // 企业名称脱敏：替换地名并处理市区街道路镇村
    maskCompanyName: (name) => {
        if (!name) return name;
        return maskingRules.maskAddress(name);
    },

    // 持证人姓名脱敏：保留姓氏
    maskName: (name) => {
        if (!name) return name;
        return name.charAt(0) + '*'.repeat(name.length - 1);
    },

    // 电话号码脱敏：保留前三后四
    maskPhone: (phones) => {
        if (!phones) return phones;
        return phones.split(/[,，]/).map(phone => {
            phone = phone.trim();
            if (phone.length < 7) return phone;
            return phone.slice(0, 3) + '*'.repeat(phone.length - 7) + phone.slice(-4);
        }).join(',');
    },

    // 证件号码脱敏：保留前三后三
    maskIdCard: (id) => {
        if (!id) return id;
        return id.slice(0, 3) + '*'.repeat(id.length - 6) + id.slice(-3);
    },

    // 队所脱敏
    maskDuiSuo: () => {
        return 'XX专卖管理所';
    }
};

// 测试输出
console.log('脱敏后企业名称:', maskingRules.maskCompanyName(testCompanyName));

// 区域计数器
let areaCounter = 1;
const areaCache = new Map();

// 专卖管理员区域映射
let managerAreaCounter = 1;
const managerAreaCache = new Map();

function processData(data) {
    // 对每条数据进行脱敏处理
    return data.map(row => {
        const maskedRow = {...row};

        // 应用脱敏规则
        maskedRow['统一社会信用代码'] = maskingRules.maskCreditCode(row['统一社会信用代码']);
        maskedRow['许可证号'] = maskingRules.maskLicenseNo(row['许可证号']);
        maskedRow['企业（字号）名称'] = maskingRules.maskCompanyName(row['企业（字号）名称']);
        maskedRow['经营地址'] = maskingRules.maskAddress(row['经营地址']);
        maskedRow['持证人'] = maskingRules.maskName(row['持证人']);
        maskedRow['联系电话'] = maskingRules.maskPhone(row['联系电话']);
        maskedRow['证件号码'] = maskingRules.maskIdCard(row['证件号码']);
        maskedRow['证件地址'] = maskingRules.maskAddress(row['证件地址']);
        maskedRow['客户经理'] = maskingRules.maskName(row['客户经理']);
        maskedRow['专卖管理员'] = maskingRules.maskName(row['专卖管理员']);
        maskedRow['队所'] = 'XX专卖管理所';

        // 处理所属区域
        if (row['所属区域']) {
            // 先进行地址脱敏
            maskedRow['所属区域'] = maskingRules.maskAddress(row['所属区域']);
            
            // 再处理片区编号
            if (!areaCache.has(row['所属区域'])) {
                areaCache.set(row['所属区域'], String(areaCounter).padStart(2, '0') + '片区');
                areaCounter++;
            }
            maskedRow['所属区域'] = areaCache.get(row['所属区域']);
        }

        // 处理专卖管理员对应的区域
        if (row['专卖管理员']) {
            if (!managerAreaCache.has(row['专卖管理员'])) {
                managerAreaCache.set(row['专卖管理员'], String(managerAreaCounter).padStart(2, '0') + '片区');
                managerAreaCounter++;
            }
            maskedRow['所属区(县市)'] = managerAreaCache.get(row['专卖管理员']);
        }

        maskedRow['街道(乡镇)'] = 'XX街道';
        maskedRow['所属社区(行政村)'] = 'XX社区居委会';

        return maskedRow;
    });
}

function main() {
    try {
        // 读取源文件
        console.log('开始读取源文件...');
        const workbook = XLSX.readFile('零售户20+.xlsx');
        const sheetName = workbook.SheetNames[0];
        console.log('工作表名称:', sheetName);
        
        const sourceData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        console.log('原始数据总条数:', sourceData.length);

        // 处理数据
        const maskedData = processData(sourceData);
        console.log('处理后的数据条数:', maskedData.length);

        // 创建新的工作簿
        const newWorkbook = XLSX.utils.book_new();
        const newSheet = XLSX.utils.json_to_sheet(maskedData);
        XLSX.utils.book_append_sheet(newWorkbook, newSheet, sheetName);

        // 尝试保存文件，如果失败则使用时间戳作为后缀
        try {
            XLSX.writeFile(newWorkbook, '零售户信息查询2025.4.3（脱敏）.xlsx');
        } catch (error) {
            if (error.code === 'EBUSY') {
                const timestamp = new Date().getTime();
                XLSX.writeFile(newWorkbook, `零售户信息查询2025.4.3（脱敏）_${timestamp}.xlsx`);
                console.log('文件被锁定，已使用新文件名保存');
            } else {
                throw error;
            }
        }
        console.log('数据处理完成！');
    } catch (error) {
        console.error('处理过程中发生错误：', error);
        console.error('错误详情：', error.stack);
    }
}

main(); 