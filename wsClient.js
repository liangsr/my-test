const WebSocket = require('ws');
const request = require('request');
const fs = require('fs');

const startRecognize = {
    "type": "startRecognize",
    "msg": "开始识别",
    "data": {
        "task_id": 1096,
        "retailer_id":  5, // 零售户ID
        "device_code": "123456", // 智眼设备型号
        "instrument_code": "11" // 执法仪型号
    }
};

const exportTask = {
    "type": "exportTask",
    "data": {
        // keyword: '1234123525',
    }
};

function test(token) {
    const ws = new WebSocket(`ws://localhost:5858/api/websocket/MOBILE_APP/${token}`);

    ws.on('open', () => {
        console.log('connected');

        setTimeout(() => {
            ws.send(JSON.stringify(startRecognize), (err) => {
                console.log("send err:", err);
            });
        }, 1000);
    });

    ws.on('message', (message) => {
        console.log(message.toString());
    });

    ws.on('error', (error) => {
        console.log("error:", error);
    });

    ws.on('close', () => {
        console.log('closed');
    });
}
function testWithToken() {
    request.post('http://localhost:5858/api/auth/login', {
        headers: {
            'Content-Type': 'application/json',
            'X-Key': 'THEifuxDs7UxWdwl'
        },
        json: {
            "username": "lsr",
            "password": "3HBGkJDZwLJ91n69yPGZgQ==",
            "platform": "PC_WEB"
        }
    }, (error, response, body) => {
        if (error) {
            console.log(error);
        }

        console.log(body);
        test(body.data.token);

        // const fileStream = fs.createWriteStream("1744334656531.jpg");
        // request.get("http://localhost:5858/images/person/2821/1744334656531.jpg", {
        //     headers: {
        //         'Content-Type': 'application/json',
        //         'x-sys-token': body.data.token,
        //     }
        // }).pipe(fileStream);
    });
}

testWithToken();

// test("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ODAsInVzZXJuYW1lIjoiZmd6IiwicGxhdGZvcm0iOiJNT0JJTEVfQVBQIiwiaWF0IjoxNzQ3NjQwNzMzLCJleHAiOjE3NDc4OTk5MzN9.sSCZSQwpZOwxbmHjM7SFXVt-t0y0TgmepcWPdG2gYIg");
