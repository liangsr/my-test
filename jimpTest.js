const Jimp = require('jimp');
const fs = require('fs');

async function test() {
    const image = await Jimp.read('E:/测试图片/imageBeforeMark.jpg');
    const buffer = await image
    .quality(80) // 设置压缩质量，范围0-100
    .getBufferAsync(Jimp.MIME_JPEG); // 使用JPEG替代PNG
    fs.writeFileSync('E:/测试图片/imageAfterMark2.jpg', buffer);
}

test();