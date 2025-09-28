const EventEmitter = require('eventemitter2');

const event = new EventEmitter();

event.on('test', async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log(`收到数据: ${data}`);
            resolve();
        }, 1000);
    });
});

// 简单测试
async function emitTest() {
    console.log('开始测试...');
    await event.emitAsync('test', 'hello world');
    console.log('测试完成');
}

emitTest();
