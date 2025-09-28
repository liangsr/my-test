import { networkInterfaces } from 'systeminformation';
import moment from 'moment';
import fs from 'fs';
function getLocalIp() {
    let wifiIp = '';
    let ethIp = '';
    const interfaces = networkInterfaces();
    for (const [, nets] of Object.entries(interfaces)) {
        const iface = nets.iface.toLowerCase();
        const ifaceName = nets.ifaceName.toLowerCase();
        console.log(iface, ifaceName);
        if (iface.includes("wlan") && ifaceName.includes('wi-fi')) {
            console.log(nets);
            wifiIp = nets.ip4;
        } else if (iface.includes("ethernet") && ifaceName.includes('ethernet controller')) {
            ethIp = nets.ip4;
        }
    }
    console.log(wifiIp, ethIp);

    return wifiIp || ethIp;
}

// console.log(getLocalIp());

function parseAddress(address: string) {
    const regex = /(.*?省|.*?自治区|.*?特别行政区)?(.*?市|.*?自治州|.*?地区)?(.*?区|.*?县|.*?旗)?(.*)/;
    const matches = address.match(regex);
    
    if (!matches) return null;
    
    return {
        province: matches[1] || '',
        city: matches[2] || '',
        district: matches[3] || '',
        detail: matches[4]?.trim() || ''
    };
}

const addresses = [
    '福建省厦门市思明区莲前西路123号',
    '北京市海淀区中关村大街20号',
    '广东省深圳市南山区科技园',
    '上海市浦东新区张江高科技园区',
    '福建省泉州市丰泽区东海街道'
];

// addresses.forEach(addr => {
//     console.log(parseAddress(addr));
// });

const OSS_IMAGE_PREFIX = '/images';
const LOCAL_IMAGE_PREFIX = '/uploads';
function toFilePath(url: string): string {
    try {
        const urlObj = new URL(url);
        // const IMAGE_PREFIX = process.env.ENV ? OSS_IMAGE_PREFIX : LOCAL_IMAGE_PREFIX;
        const IMAGE_PREFIX = OSS_IMAGE_PREFIX
        const index = urlObj.pathname.indexOf(IMAGE_PREFIX);
        if (index === -1) {
            throw new Error('Invalid image URL format');
        }
        
        // 返回从 /images 开始的路径部分
        return urlObj.pathname.slice(index);
    } catch (error) {
        throw new Error('invalid url, error: ' + error);
    }
}

function throwTest() {
    try {
        throw new Error('test');
    } catch (error: any) {
        console.log('test 2 error:', error.message);
    }
}

function convertChineseDateToStandard(chineseDate: string): string {
    if (!chineseDate || typeof chineseDate !== 'string') {
        return '';
    }

    // 匹配中文日期格式：YYYY年MM月DD日
    const regex = /^(\d{4})年(\d{1,2})月(\d{1,2})日$/;
    const match = chineseDate.match(regex);

    if (!match) {
        return '';
    }

    const [, year, month, day] = match;

    // 补零处理
    const paddedMonth = month.padStart(2, '0');
    const paddedDay = day.padStart(2, '0');

    return `${year}-${paddedMonth}-${paddedDay}`;
}

function checkRetailerName(retailerName: string, recognizeName: string): boolean {
    if (!retailerName || !recognizeName) {
        return false;
    }

    const ACCEPTABLE_ERROR_RANGE = 5;
    if (Math.abs(retailerName.length - recognizeName.length) > ACCEPTABLE_ERROR_RANGE) {
        return false;
    }

    if (retailerName.length === recognizeName.length) {
        let diffCount = 0;
        for (let i = 0; i < retailerName.length; i++) {
            if (retailerName[i] !== recognizeName[i]) {
                diffCount++;
            }

            if (diffCount > ACCEPTABLE_ERROR_RANGE) {
                return false;
            }
        }
    } else {
        let longerName = retailerName;
        let shorterName = recognizeName;
        if (retailerName.length < recognizeName.length) {
            longerName = recognizeName;
            shorterName = retailerName;
        }

        let diffCount = 0;
        let longIndex = 0;
        let shortIndex = 0;
        while (shortIndex < shorterName.length) {
            if (longerName[longIndex] === shorterName[shortIndex]) {
                shortIndex++;
                longIndex++;
                continue;
            }

            diffCount++;
            if (diffCount > ACCEPTABLE_ERROR_RANGE) {
                return false;
            }

            longIndex++;
        }
    }

    return true;
}

function isValidLicensePlate(licensePlateNumber: string): boolean {
    if (!licensePlateNumber) {
        return false;
    }
    
    // 去除所有空格
    const licensePlateNumberTrim = licensePlateNumber.replace(/\s+/g, '');
    
    // 省份简称列表
    const provinces = "京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼";
    
    // 城市代号(A-Z)，不包含I和O
    const cityLetters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    
    // 蓝牌车牌：省份简称 + 城市代号 + 5位字母或数字(字母不包含I和O)
    // 总长度为6位
    const bluePattern = new RegExp(`^[${provinces}][${cityLetters}][A-HJ-NP-Z0-9]{5}$`);
    
    // 绿牌车牌：省份简称 + 城市代号 + (D或F) + 5位字母或数字(字母不包含I和O)
    // 总长度为8位
    const greenPattern = new RegExp(`^[${provinces}][${cityLetters}][DFABCEGHJK][A-HJ-NP-Z0-9]{5}$`);
    
    // 检查是否匹配蓝牌或绿牌格式
    return bluePattern.test(licensePlateNumberTrim) || greenPattern.test(licensePlateNumberTrim);
}


console.log(isValidLicensePlate('闽AP12345'));