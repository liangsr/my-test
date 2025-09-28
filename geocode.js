const axios = require('axios');
const readline = require('readline');
const { getJSDocReturnType } = require('typescript');
const XLSX = require("xlsx");

// 高德开发者 Key - 请替换为你自己的 Key
const API_KEY = '你的高德地图API Key';

// 创建命令行交互界面
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

/**
 * 地理编码 - 将地址转换为经纬度坐标
 * @param {string} address 地址
 * @returns {Promise<object>} 坐标和地址信息
 */
async function geocodeAddress(address) {
    try {
        // 构建API请求URL
        const url = `https://restapi.amap.com/v3/geocode/geo`;
        const params = {
            address: address.split("、")[0],
            key: "45742ddf1afa8f8038b4ef5812f4650a",
            city: "xiamen",
            output: 'JSON',
        };

        // 发送请求
        const response = await axios.get(url, { params });
        const data = response.data;

        // 检查响应状态
        if (data.status !== '1') {
            console.error(`API请求失败 data: ${JSON.stringify(data)}`);
            console.error(`API请求失败 params: ${JSON.stringify(params)}`);
            return {error: `API请求失败 data: ${JSON.stringify(data)}, params: ${JSON.stringify(params)}`};
        }

        // 检查是否有结果
        if (!data.geocodes || data.geocodes.length === 0) {
            console.error('未找到匹配的地址');
            return {error: "未找到匹配的地址"};
        }

        // 返回第一个匹配结果
        return {error: null, data: {
            address: data.geocodes[0].formatted_address,
            location: data.geocodes[0].location,
            level: data.geocodes[0].level,
            province: data.geocodes[0].province,
            city: data.geocodes[0].city,
            district: data.geocodes[0].district,
            adcode: data.geocodes[0].adcode,
            raw: data.geocodes[0]
        }};
    } catch (error) {
        if (error.response) {
            console.error(`API请求失败: ${error.response.status} ${error.response.statusText}`);
        }
        return {error: error.message};
    }
}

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
};

function writeToExcel(filepath, newData, sheetName) {
    try {
        // 检查文件是否存在
        let workbook;
        try {
            // 尝试读取现有文件
            workbook = XLSX.readFile(filepath);
        } catch (error) {
            // 文件不存在，创建新工作簿
            workbook = XLSX.utils.book_new();
        }
        
        // 确定工作表
        let worksheet;
        if (!sheetName) {
            // 使用第一个工作表或创建新表
            sheetName = workbook.SheetNames[0] || 'Sheet1';
        }
        
        if (workbook.SheetNames.includes(sheetName)) {
            // 获取现有工作表
            worksheet = workbook.Sheets[sheetName];
            
            // 将工作表转换为JSON
            const existingData = XLSX.utils.sheet_to_json(worksheet);
            
            // 合并现有数据和新数据
            const combinedData = [...existingData, ...newData];
            
            // 创建新工作表
            worksheet = XLSX.utils.json_to_sheet(combinedData);

            // 更新工作簿中的工作表
            workbook.Sheets[sheetName] = worksheet;
        } else {
            // 创建新工作表
            worksheet = XLSX.utils.json_to_sheet(newData);

            // 替换或添加工作表到工作簿
            XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        }
        
        // 写入文件
        XLSX.writeFile(workbook, filepath);
        console.log(`数据已追加到 ${filepath} 的 ${sheetName} 工作表`);
        
        return true;
    } catch (error) {
        console.error(`追加数据到Excel出错: ${error.message}`);
        return false;
    }
}

async function handleExcel() {
    try {
        const {rows, sheetName} = readFromExcel("./零售户信息查询2025.4.3.xlsx");
        const hasWrite = readFromExcel("./零售户信息查询2025.4.3（带经纬度）.xlsx");
    
        const newRows = [];
        const errorRows = [];
        const process = [];
        try {
            for (let i = hasWrite.rows.length;i < rows.length;i++) {
                const item = rows[i];
                const res = await geocodeAddress(item['经营地址']);
    
                if (res.error) {
                    errorRows.push({
                        ...item,
                        "错误信息": data.error,
                    });
                    newRows.push({
                        ...item,
                    });
                } else {
                    const locations = res.data.location.split(",");
                    newRows.push({
                        ...item,
                        "经度": locations[0],
                        "纬度": locations[1],
                        "其它": JSON.stringify(res.data),
                    });
                }

                const complete = i/rows.length * 100;
                if (!process.includes(Math.floor(complete%100))) {
                    process.push(Math.floor(complete%100));
                    console.log(`已完成：${Math.floor(complete%100)}%`);
                }
            }

            writeToExcel("./零售户信息查询2025.4.3（带经纬度）.xlsx", newRows, sheetName);
            writeToExcel("./零售户信息查询2025.4.3（带经纬度）.xlsx", errorRows, "报错零售户");
        } catch(e) {
            console.error(`geocodeAddress error:`, e);
        }
    } catch (error) {
        console.error(`错误: ${error.message}`);
    }
}

// handleExcel();


function checkAddress() {
    const hasWrite = readFromExcel("./零售户信息查询2025.4.3（带经纬度）.xlsx");
    const newRows = [];
    const rows = hasWrite.rows;

    rows.forEach(item => {
        const other = JSON.parse(item["其它"]);
        if (item["经营地址"] != other.address && item["经营地址"] != other.raw.formatted_address) {
            newRows.push({
                "许可证号": item["许可证号"],
                "经营地址": item["经营地址"],
                address: other.address,
                formatted_address: other.raw.formatted_address,
            });
        }
    });

    writeToExcel("./零售户信息查询2025.4.3（带经纬度）.xlsx", newRows, "地址不匹配");
}

checkAddress();

async function singleTest() {
    const data = await geocodeAddress("福建省厦门市同安区滨富二里18-108")
    console.log(data);
}

// singleTest();
