// const nacl = require('tweetnacl');

// const key = nacl.sign.keyPair();

// console.log(Buffer.from(key.publicKey).toString('hex'));
// console.log(Buffer.from(key.secretKey).toString('hex'));

// const timestamp = Date.now();
// const sign = nacl.sign(Buffer.from('0SRmgsr882Mw4v3yO53vq1hr2WysfDMs:' + timestamp), key.secretKey);

// console.log(sign);

// const isValid = nacl.sign.open(Buffer.from('0SRmgsr882Mw4v3yO53vq1hr2WysfDMs:' + timestamp), sign, key.publicKey);

// console.log(isValid);

//=====================================================================================================

// const crypto = require('crypto');
// const fs = require('fs');

// // 生成包含大小写字母和数字的随机字符串
// function generateRandomString(length = 32) {
//     const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
//     let result = '';
//     const randomBytes = crypto.randomBytes(length);
//     for (let i = 0; i < length; i++) {
//         const randomIndex = randomBytes[i] % chars.length;
//         result += chars[randomIndex];
//     }
//     return result;
// }

// // 生成指定数量的 key 和 secret_key
// function generateKeys(count = 10) {
//     const keys = [];
//     for (let i = 0; i < count; i++) {
//         keys.push({
//             key: generateRandomString(32), // 16 位随机字符串
//             secret_key: generateRandomString(64), // 32 位随机字符串
//         });
//     }
//     return keys;
// }

// // 生成 100 对 key 和 secret_key
// const keyPairs = generateKeys(10);

// // 保存为 JSON 文件
// fs.writeFileSync('key_pairs.json', JSON.stringify(keyPairs, null, 2));
// console.log('已生成 key_pairs.json 文件');

//====================================================================================================

const crypto = require('crypto');

const key = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

console.log(key.publicKey);

console.log(key.privateKey);

const data = Buffer.from('Some data to sign');
const sign = crypto.sign(null, data, key.privateKey);

const result = crypto.verify(null, data, key.publicKey, sign);

console.log(result);