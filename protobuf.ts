import protobuf from "protobufjs";
import fs from "fs";
import path from "path";
import request from "request";

class Protobuf {
    private static instance: Protobuf;
    private protobufMap: Map<string, protobuf.Root>;
    private constructor() {
        this.protobufMap = new Map();
    }

    public static getInstance(): Protobuf {
        if (!Protobuf.instance) {
            Protobuf.instance = new Protobuf();
        }
        return Protobuf.instance;
    }

    public load(protoDir: string): void {
        if (!fs.existsSync(protoDir)) {
            throw new Error(`proto dir not found: ${protoDir}`);
        }
        
        const files = fs.readdirSync(protoDir);
        files.forEach(file => {
            const filePath = path.join(protoDir, file);
            const stat = fs.statSync(filePath);
            if (!stat.isFile() || path.extname(file) !== '.proto') {
                return;
            }
            
            try {
                const root = protobuf.loadSync(filePath);
                const fileName = path.basename(file, '.proto');
                this.protobufMap.set(fileName, root);
            } catch (error) {
                console.error(`load proto file failed:: ${file}`, error);
                throw error;
            }
        });
    }

    public decode(api string, data: protobuf.Reader|Uint8Array): any {
        const root = this.protobufMap.get(controller);
        if (!root) {
            throw new Error(`proto file not found: ${controller}`);
        }
        const message = root.lookupType(action);
        if (!message) {
            throw new Error(`proto message not found: ${action}`);
        }
        return message.decode(data).toJSON();
    }

    public encode(controller: string, action: string, data: any): Uint8Array {
        const root = this.protobufMap.get(controller);
        if (!root) {
            throw new Error(`proto file not found: ${controller}`);
        }
        const message = root.lookupType(action);
        if (!message) {
            throw new Error(`proto message not found: ${action}`);
        }
        return message.encode(data).finish();
    }
}

const myProtobuf = Protobuf.getInstance();
myProtobuf.load('./struct-pb/app.proto');

// request.post('http://localhost:5858/api/auth/login', {
//     body: myProtobuf.encode('auth', 'login', {
//         username: 'lsr',
//         password: '3HBGkJDZwLJ91n69yPGZgQ==',
//         platform: 'PC_WEB',
//     }),
//     headers: {
//         'Content-Type': 'application/protobuf',
//         'x-key': 'THEifuxDs7UxWdwl',
//     },
// }, (error, response, body) => {
//     if (error) {
//         console.error(error);
//     }

//     console.log(body);
// });

const data = myProtobuf.decode('app', 'LoginRequest', {
