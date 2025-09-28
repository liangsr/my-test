const cryptoJs = require('crypto-js');

const aesKey = cryptoJs.lib.WordArray.random(32);
const key = cryptoJs.enc.Utf8.parse(aesKey.toString());

function encrypt(pwd) {
    const encrypted = cryptoJs.AES.encrypt(pwd, key, {
        mode: cryptoJs.mode.ECB,
        padding: cryptoJs.pad.Pkcs7
    });
    return encrypted.toString();
};

function decrypt(encrypted) {
    const decrypted = cryptoJs.AES.decrypt(encrypted, key, {
        mode: cryptoJs.mode.ECB,
        padding: cryptoJs.pad.Pkcs7
    });
    console.log(decrypted);
    return decrypted.toString(cryptoJs.enc.Utf8);
};

console.log(aesKey.toString());
const encrypted = encrypt('Jbn@888888');
console.log(encrypted);
console.log(decrypt(encrypted));