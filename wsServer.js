const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 9000 });

wss.on('connection', (client) => {
    console.log('svr connected');
    
    client.on('message', msg => {
        console.log("svr rec:", msg.toString());
        client.send("svr ack");
    });
});
