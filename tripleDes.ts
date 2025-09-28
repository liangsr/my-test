import CryptoJS from 'crypto-js';
import token from 'jsonwebtoken';

export const encrypt3des = (text = '', secretKey = '') => {
    const key = CryptoJS.enc.Utf8.parse(secretKey)
    return CryptoJS.TripleDES.encrypt(text, key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    }).toString()
}

export const decrypt3des = (encryptedText = '', secretKey = '') => {
    const key = CryptoJS.enc.Utf8.parse(secretKey);
    return CryptoJS.TripleDES.decrypt(encryptedText, key, { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7, }).toString(CryptoJS.enc.Utf8);
}

const secretKey = 'iksVriD72FHgEZIoLbeLHUZjmRiIP88X0tflolEY883DStFTa5HqHYoan0WcHAj1';
console.log(encrypt3des('Jbn@888888', secretKey));

const pointDate = Math.floor(new Date('2025-08-15 00:00:00').getTime()/1000);

const token1 = token.sign({
    id: 95,
    username: 'lsr',
    platform: 'PC_WEB',
}, 'jiabainong@2023', {
    expiresIn: pointDate - Math.floor(new Date().getTime()/1000)
})

console.log(token1);

const verifyToken = token.verify('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOiIzZCIsImlkIjo5NCwicGxhdGZvcm0iOiJQQ19XRUIiLCJ1c2VybmFtZSI6ImxzciJ9.fgjC3dDeHVDbO6ATAjjWWxYBHSJOXAj-JBR9NtdXxZ8', 'jiabainong@2023');
console.log(verifyToken);
console.log(new Date((verifyToken as any).exp * 1000).toLocaleString());
