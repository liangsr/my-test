const mqtt = require('mqtt');
const moment = require('moment');

function testClient1() {
    const client = mqtt.connect('mqtts://test.emqx.jiabainong.cn:8884', {
        username: 'smart-eye-client',
        password: 'jbn@888888',
        clientId: 'smart-eye-client1',
    });
    
    client.on('error', (err) => {
        console.error('Connection error:', err);
    });
    
    client.on('connect', (err) => {
        console.log('client connected', err);
    
        client.subscribe('smart-eye/80/recognize', (err, granted) => {
            console.log('subscribe error', err);
            console.log('granted', granted);
        });
    
        client.on('message', (topic, message) => {
            console.log('client message: ', topic, message.toString());
        });
    });
}

function testClient2() {
    const client2 = mqtt.connect('mqtts://test.emqx.jiabainong.cn:8884', {
        username: 'smart-eye-client',
        password: 'jbn@888888',
        clientId: 'smart-eye-client2',
    });

    client2.on('connect', () => {
        console.log('client2 connected');

        setTimeout(() => {
            client2.publish('smart-eye/80/recognize', 'hello world 1 2 3', {qos: 2}, (err) => {
                console.log('client2 publish error', err);
            });
        }, 1000);
    });

    client2.on('error', (err) => {
        console.error('Connection2 error:', err);
    });
}

function testServer() {
    const server = mqtt.connect('wss://test.emqx.jiabainong.cn:8085/mqtt', {
        username: 'smart-eye-server',
        password: 'jbn@888888',
        clientId: 'smart-eye-server1',
    });
    
    server.on('connect', (err) => {
        console.log('server connected', err);

        const message = {
            recognize_type: 2,
            recognize_result: '闽A12345',
            abnormal: 1,
            car_id: 1,
            is_following: 1,
            recognize_times: 1,
            tags: ['1', '2', '3'],
            sys_tags: ['1', '2', '3'],
            image_url: 'https://smart-eye-v2.jiabainong.cn/uploads/person/4007/1747279061560.jpg',
            // base64_url: `data:image/jpg;base64,${base64Image}`,
            datetime: moment().format('YYYY-MM-DD HH:mm:ss'),
            task_id: 1,
        }   

        server.publish('smart-eye/80/recognize', JSON.stringify(message), {
            qos: 2,
        });
        console.log('server smart-eye/80/recognize', JSON.stringify(message));
    
        // setTimeout(() => {
        //     const message = {
        //         recognize_type: 2,
        //         recognize_result: '闽A12345',
        //         abnormal: 1,
        //         car_id: 1,
        //         is_following: 1,
        //         recognize_times: 1,
        //         tags: ['1', '2', '3'],
        //         sys_tags: ['1', '2', '3'],
        //         image_url: 'https://smart-eye-v2.jiabainong.cn/uploads/person/4007/1747279061560.jpg',
        //         // base64_url: `data:image/jpg;base64,${base64Image}`,
        //         datetime: moment().format('YYYY-MM-DD HH:mm:ss'),
        //         task_id: 1,
        //     }   

        //     server.publish('smart-eye/80/recognize', JSON.stringify(message), {qos: 2});
        //     console.log('server smart-eye/80/recognize', JSON.stringify(message));
    
        //     // setTimeout(() => {
        //     //     server.publish('smart-eye/3', 'hello world');
        //     //     console.log('server publish smart-eye/3');

        //     //     setTimeout(() => {
        //     //         testClient2();
        //     //     }, 5000);
        //     // }, 5000);
        // }, 5000);
    });
}

testClient1();

// setTimeout(() => {
//     testServer();
// }, 2000);

// testClient2();
