const fs = require('fs');
const readline = require('readline');

function hasConsecutiveNumberSequence(password) {
    const numbers = password.match(/\d/g);
    if (!numbers || numbers.length < 3) {
        return false;
    }
    for (let i = 0; i < numbers.length - 2; i++) {
        if (numbers[i] + 1 === numbers[i + 1] && numbers[i + 1] + 1 === numbers[i + 2]) {
            return true;
        }
        if (numbers[i] - 1 === numbers[i + 1] && numbers[i + 1] - 1 === numbers[i + 2]) {
            return true;
        }
    }
    return false;
}

function detectStructuredPassword(password) {
    // 1. 检测前缀-中间-后缀结构
    const structurePattern = /^([!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*)(.*)([!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*)$/;
    const match = password.match(structurePattern);
    
    if (match) {
        const [, prefix, middle, suffix] = match;
        
        // 检查前缀和后缀是否过于相似（都是特殊字符）
        if (prefix.length >= 2 || suffix.length >= 2) {
            return true;
        }
        
        // 检查中间部分是否包含常见词汇
        if (middle && isCommonWord(middle)) {
            return true;
        }
        
        return false;
    }
    
    // 2. 检测其他结构化模式
    // 模式：特殊字符 + 字母 + 数字 + 特殊字符
    const generalPattern = /^[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+[A-Za-z]+\d+[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/;
    if (generalPattern.test(password)) {
        return true;
    }
    
    return false;
}

// 检查是否为常见词汇或键盘组合
function isCommonWord(word) {
    const commonWords = [
        // 常见英文名
        'rabbit', 'racha', 'rachel', 'racing', 'raees', 'rafaela', 'rafcosford',
        'rainbow', 'raisakim', 'ranahan', 'rangerover', 'rathmullen', 'ravenscroft',
        'raymond', 'reannebr00ke', 'rebecca', 'record', 'red', 'redbull', 'reddoor', 'redsquare',
        'alice', 'bob', 'charlie', 'david', 'eve', 'frank', 'grace', 'henry', 'ivy', 'jack',
        'kate', 'luke', 'mary', 'nick', 'olivia', 'peter', 'queen', 'robert', 'sarah', 'tom',
        // 常见词汇
        'password', 'admin', 'user', 'test', 'guest', 'root', 'login', 'welcome', 'hello',
        'world', 'computer', 'system', 'server', 'database', 'network', 'security', 'access',
        'account', 'profile', 'settings', 'config', 'default', 'public', 'private', 'secret'
    ];
    
    // 键盘组合模式
    const keyboardPatterns = [
        // QWERTY键盘 - 水平行
        'qwerty', 'qwertyuiop', 'qwertyui', 'qwertyu', 'qwert',
        'asdfghjkl', 'asdfghjk', 'asdfghj', 'asdfgh', 'asdfg', 'asdf',
        'zxcvbnm', 'zxcvbn', 'zxcvb', 'zxcv', 'zxc',
        
        // QWERTY键盘 - 垂直列
        'qaz', 'qazwsx', 'qazwsxedc', 'qazwsxedcrfv',
        'wsx', 'wsxedc', 'wsxedcrfv', 'wsxedcrfvtgb',
        'edc', 'edcrfv', 'edcrfvtgb', 'edcrfvtgbyhn',
        'rfv', 'rfvtgb', 'rfvtgbyhn', 'rfvtgbyhnujm',
        'tgb', 'tgbyhn', 'tgbyhnujm', 'tgbyhnujmik',
        'yhn', 'yhnujm', 'yhnujmik', 'yhnujmikol',
        'ujm', 'ujmik', 'ujmikol', 'ujmikolp',
        'ik', 'ikol', 'ikolp',
        'ol', 'olp',
        
        // QWERTY键盘 - 对角线
        'qwe', 'wer', 'ert', 'rty', 'tyu', 'yui', 'uio', 'iop',
        'asd', 'sdf', 'dfg', 'fgh', 'ghj', 'hjk', 'jkl',
        'zxc', 'xcv', 'cvb', 'vbn', 'bnm',
        
        // 数字键盘模式
        '123456789', '12345678', '1234567', '123456', '12345', '1234', '123',
        '987654321', '98765432', '9876543', '987654', '98765', '9876', '987',
        '147258369', '14725836', '1472583', '147258', '14725', '1472', '147',
        '741852963', '74185296', '7418529', '741852', '74185', '7418', '741',
        
        // 数字键盘 - 垂直
        '147', '258', '369', '741', '852', '963',
        '1470', '2580', '3690', '7410', '8520', '9630',
        
        // 数字键盘 - 水平
        '123', '456', '789', '321', '654', '987',
        '1230', '4560', '7890', '3210', '6540', '9870',
        
        // 特殊键盘组合
        '1qaz', '2wsx', '3edc', '4rfv', '5tgb', '6yhn', '7ujm', '8ik', '9ol', '0p',
        'qaz1', 'wsx2', 'edc3', 'rfv4', 'tgb5', 'yhn6', 'ujm7', 'ik8', 'ol9', 'p0',
        
        // 反向键盘组合
        'ytrewq', 'lkjhgfdsa', 'mnbvcxz',
        'poiuytrewq', 'lkjhgfdsa', 'mnbvcxz',
        
        // 混合键盘组合
        'q1w2e3', 'a1s2d3', 'z1x2c3',
        '1q2w3e', '1a2s3d', '1z2x3c',
        
        // 常见键盘路径
        'qwerty123', 'asdfgh123', 'zxcvbn123',
        '123qwerty', '123asdfgh', '123zxcvbn',
        'qwerty!@#', 'asdfgh!@#', 'zxcvbn!@#',
        '!@#qwerty', '!@#asdfgh', '!@#zxcvbn'
    ];
    
    // 检查常见词汇
    const hasCommonWord = commonWords.some(common => 
        word.toLowerCase().includes(common.toLowerCase())
    );
    
    // 检查键盘组合
    const hasKeyboardPattern = keyboardPatterns.some(pattern => 
        word.toLowerCase().includes(pattern.toLowerCase())
    );
    
    return hasCommonWord || hasKeyboardPattern;
}

// 检查是否为简单数字
function isSimpleNumber(numbers) {
    const num = parseInt(numbers);
    
    // 检查是否为简单数字（1-99）
    if (num >= 1 && num <= 99) return true;
    
    // 检查是否为年份（1900-2030）
    if (num >= 1900 && num <= 2030) return true;
    
    // 检查是否为简单序列
    if (numbers === '123' || numbers === '321' || numbers === '111' || numbers === '000') return true;
    
    return false;
}

function checkStrength(password) {
    let strength = 0;
    if (password.length < 8) {
        return false;
    }
    if (password.match(/([a-z])/)) {
        strength += 1;
    }
    if (password.match(/([A-Z])/)) {
        strength += 1;
    }
    if (password.match(/([0-9])/)) {
        strength += 1;
    }
    if (password.match(/[`~!@#$%^&*()_\-+=<>?:"{}|,.\/;'\\[\]·！#￥（——）：；“”‘、，|《。》？、【】[\]]/)) {
        strength += 1;
    }
    if (!/(.)\1{2,}/.test(password)) {
        strength += 1;
    }
    if (!hasConsecutiveNumberSequence(password)) {
        strength += 1;
    }
    if (!detectStructuredPassword(password)) {
        strength += 1;
    }
    if (strength < 6) {
        return false;
    }
    return true;
}

// 主函数
async function main() {
    const fileStream = fs.createReadStream('./weakpass_4.txt/weakpass_4.txt');
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    let count = 0;
    let matched = 0;
    let weakPass = [];
    const startTime = Date.now();

    console.log('开始测试...');

    for await (const password of rl) {
        count++;
        
        if (checkStrength(password.trim())) {
            matched++;
            weakPass.push(password);
            console.log(`匹配: ${password}`);
        }
        
        // 每10万条显示进度
        if (count % 100000 === 0) {
            const elapsed = (Date.now() - startTime) / 1000;
            const rate = count / elapsed;
            console.log(`已处理: ${count.toLocaleString()}, 匹配: ${matched}, 速度: ${Math.round(rate)}/秒`);
        }
    }

    console.log(`\n完成! 总计: ${count}, 匹配: ${matched}`);
    fs.writeFileSync('./weakPassHit.txt', weakPass.join('\n'));
}

// main().catch(console.error);

// console.log(checkStrength('!!!! 427forever!!!'));

// console.log(detectStructuredPassword('!!!!12qwaszxcvbnm!!!'));

console.log(/(.)\1{2,}/.test('Jbn@123456'));