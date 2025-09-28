const { Jimp, JimpMime, rgbaToInt } = require('jimp');
const lodash = require('lodash');
const fs = require('fs');

const AlarmPoint = {
    0: {
        r: 255,
        g: 148,
        b: 50,
        a: 255,
    },
    1: {
        r: 255,
        g: 0,
        b: 0,
        a: 255,
    },
    2: {
        r: 255,
        g: 0,
        b: 0,
        a: 255,
    },
    3: {
        r: 255,
        g: 224,
        b: 84,
        a: 255,
    },
    4: {
        r: 255,
        g: 224,
        b: 84,
        a: 255,
    },
};

const SuspiciousTemp = [[0], [1], [3], [0, 1, 3]];

async function mark(image, markList = []) {
    if (!Array.isArray(markList) || markList.length === 0) {
        return image;
    }

    const jimp = await Jimp.read(image);
    const redBoard = rgbaToInt(255, 0, 0, 255);
    const thickness = 4;

    console.log(markList);

    for (const item of markList) {
        // 上边框
        for (let t = 0; t < thickness; t++) {
            for (let x = item.x1; x < item.x2; x++) {
                jimp.setPixelColor(redBoard, x, item.y1 + t);
            }
        }
        // 下边框
        for (let t = 0; t < thickness; t++) {
            for (let x = item.x1; x < item.x2; x++) {
                jimp.setPixelColor(redBoard, x, item.y2 - 1 - t);
            }
        }
        // 左边框
        for (let t = 0; t < thickness; t++) {
            for (let y = item.y1; y < item.y2; y++) {
                jimp.setPixelColor(redBoard, item.x1 + t, y);
            }
        }
        // 右边框
        for (let t = 0; t < thickness; t++) {
            for (let y = item.y1; y < item.y2; y++) {
                jimp.setPixelColor(redBoard, item.x2 - 1 - t, y);
            }
        }
        
        // 推荐方案：保持圆点大小，剩余空间做间隔
        const availableWidth = item.x2 - item.x1 - 2 * thickness;
        const totalDots = 3;
        const totalIntervals = 4;

        // 先保证圆点大小（按您的25%比例）
        const radius = Math.floor(availableWidth * 0.25 / 2);

        // 计算圆点占用的总宽度
        const dotsWidth = totalDots * radius * 2;

        // 剩余空间全部用于间隔
        const remainingSpace = availableWidth - dotsWidth;
        const interval = Math.floor(remainingSpace / totalIntervals);
        const center = {
            x: item.x1 + interval + radius + thickness,
            y: item.y1 + interval + radius + thickness,
        };
        lodash.forEach(item.alarmPoint, (point) => {
            const color = rgbaToInt(point.r, point.g, point.b, point.a);
            // 画实心圆点
            console.log(center.x - radius, center.x + radius, center.y - radius, center.y + radius);
            for (let x = center.x - radius; x <= center.x + radius; x++) {
                for (let y = center.y - radius; y <= center.y + radius; y++) {
                    // console.log(++count);
                    const distance = Math.sqrt((x - center.x) ** 2 + (y - center.y) ** 2);
                    if (distance <= radius) {
                        jimp.setPixelColor(color, x, y);
                    }
                }
            }

            center.x = center.x + interval + 2 * radius;
        });
    }

    const buffer = await jimp.getBuffer(JimpMime.jpeg, { quality: 100 });
    return buffer;
}

function getUniqueRandomNumbers(min, max, count) {
    // 参数验证
    if (min > max) {
        throw new Error('最小值不能大于最大值');
    }
    
    if (count > (max - min + 1)) {
        throw new Error('生成数量不能超过范围大小');
    }
    
    if (count <= 0) {
        throw new Error('生成数量必须大于0');
    }
    
    const result = [];
    const used = new Set(); // 使用Set来记录已使用的数字
    
    while (result.length < count) {
        const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;
        
        if (!used.has(randomNum)) {
            used.add(randomNum);
            result.push(randomNum);
        }
    }
    
    return result;
}

function handleCigaretteList(cigaretteList) {
    const markList = [];
    const randomSuspicious = getUniqueRandomNumbers(0, cigaretteList.length - 1, 10);
    const length = SuspiciousTemp.length;
    lodash.forEach(cigaretteList, (item, index) => {
        if (item.class === "其他") {
            markList.push({
                x1: item.x1,
                y1: item.y1,
                x2: item.x2,
                y2: item.y2,
                alarmPoint: [AlarmPoint[0]],
            });
            return;
        }
        // if (randomSuspicious.includes(index)) {
        //     const temp = SuspiciousTemp[index%length];
        //     const alarmPoint = [];
        //     lodash.forEach(temp, (type) => {
        //         alarmPoint.push(AlarmPoint[type]);
        //     });
        //     markList.push({
        //         x1: item.x1,
        //         y1: item.y1,
        //         x2: item.x2,
        //         y2: item.y2,
        //         alarmPoint: alarmPoint,
        //     });
        // }
    });

    return markList;
}

async function markTest() {
    const cigaretteList = require('./cigarette-金陵十二钗2.json').result.cigarettes.classes;

    const markList = handleCigaretteList(cigaretteList);

    console.log(markList);

    const markedImage = await mark(fs.readFileSync('E:/测试图片/cigarette-金陵十二钗2.jpg'), markList);
    
    fs.writeFileSync('./marked-金陵十二钗2.jpg', markedImage);
}

markTest();