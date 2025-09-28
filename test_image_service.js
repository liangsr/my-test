const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const moment = require('moment');

// 直接使用你项目中的protobuf文件
const proto = require('./app_pb.js');

class ImageReceiver {
    constructor(port = 8089, saveDir = './images') {
        this.port = port;
        this.saveDir = saveDir;
        this.ensureSaveDir();
    }
    
    ensureSaveDir() {
        if (!fs.existsSync(this.saveDir)) {
            fs.mkdirSync(this.saveDir, { recursive: true });
        }
    }
    
    start() {
        const wss = new WebSocket.Server({ 
            port: this.port,
            host: '0.0.0.0'
        });
        
        console.log(`WebSocket服务器启动: ws://0.0.0.0:${this.port}`);
        console.log(`图片保存目录: ${this.saveDir}`);
        
        wss.on('connection', (ws, req) => {
            const clientAddr = req.socket.remoteAddress;
            console.log(`客户端连接: ${clientAddr}`);
            
            ws.on('message', (message) => {
                this.processMessage(message, ws, clientAddr);
            });
            
            ws.on('close', () => {
                console.log(`客户端断开连接: ${clientAddr}`);
            });
            
            ws.on('error', (error) => {
                console.error(`WebSocket错误: ${error}`);
            });
        });
        
        wss.on('error', (error) => {
            console.error(`服务器错误: ${error}`);
        });
    }
    
    processMessage(message, ws, clientAddr) {
        try {
            const timestamp = moment().format('YYYYMMDD_HHmmss');
            const clientId = clientAddr.replace(/:/g, '-');
            
            // 保存原始protobuf数据
            // const rawFilename = `raw_${timestamp}_${clientId}.bin`;
            // const rawFilepath = path.join(this.saveDir, rawFilename);
            // fs.writeFileSync(rawFilepath, message);
            
            // console.log(`收到数据: ${message.length} bytes, 原始数据保存为: ${rawFilename}`);
            
            // 解析protobuf消息
            this.parseProtobuf(message, timestamp, clientId);
            
            // 发送确认消息
            const response = {
                status: 'success',
                // filename: rawFilename,
                timestamp: timestamp,
                size: message.length
            };
            
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify(response));
            }
            
        } catch (error) {
            console.error(`处理消息失败: ${error}`);
            
            const errorResponse = {
                status: 'error',
                message: error.message
            };
            
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify(errorResponse));
            }
        }
    }
    
    parseProtobuf(message, timestamp, clientId) {
        try {
            // 使用正确的protobuf类
            const Msg = proto.Msg;
            const msg = Msg.deserializeBinary(message);
            
            console.log('Protobuf解析成功, MsgCase:', msg.getMsgCase());
            
            // 检查消息类型
            switch (msg.getMsgCase()) {
                case Msg.MsgCase.DETECT:
                    this.handleDetectMessage(msg.getDetect(), timestamp, clientId);
                    break;
                case Msg.MsgCase.TASK:
                    this.handleTaskMessage(msg.getTask(), timestamp, clientId);
                    break;
                default:
                    console.log('未知消息类型或MSG_NOT_SET');
            }
            
        } catch (error) {
            console.error(`Protobuf解析失败: ${error}`);
        }
    }
    
    handleDetectMessage(detect, timestamp, clientId) {
        try {
            const detectType = detect.getType();
            const typeName = detectType === 0 ? 'facecar' : detectType === 1 ? 'cigarette' : `unknown(${detectType})`;
            
            console.log(`检测类型: ${detectType} (${typeName})`);
            console.log(`图片大小: ${detect.getImage_asU8().length} bytes`);
            
            // 保存图片
            const imageData = detect.getImage_asU8();
            if (imageData && imageData.length > 0) {
                const imageFilename = `image_${typeName}_${timestamp}.jpg`;
                const imageFilepath = path.join(this.saveDir, imageFilename);
                fs.writeFileSync(imageFilepath, imageData);
                
                console.log(`图片已保存: ${imageFilename}`);
                
                // 验证图片
                this.validateImage(imageData, imageFilename);
            } else {
                console.log('图片数据为空');
            }
            
        } catch (error) {
            console.error(`处理检测消息失败: ${error}`);
        }
    }
    
    handleTaskMessage(task, timestamp, clientId) {
        try {
            console.log(`任务ID: ${task.getId()}`);
            console.log(`任务消息已接收: ${timestamp}`);
        } catch (error) {
            console.error(`处理任务消息失败: ${error}`);
        }
    }
    
    validateImage(imageData, filename) {
        try {
            // 检查JPEG文件头
            if (imageData[0] === 0xFF && imageData[1] === 0xD8) {
                console.log(`✓ ${filename} 是有效的JPEG文件`);
            } else {
                console.log(`✗ ${filename} 不是有效的JPEG文件`);
            }
        } catch (error) {
            console.error(`图片验证失败: ${error}`);
        }
    }
}

// 启动服务器
console.log('启动图片接收服务器...');
const receiver = new ImageReceiver();
receiver.start();