const fs = require('fs');
const path = require('path');
const url = 'https://smart-eye-v2.jiabainong.cn/api/';
/**
     * 执行登录请求
     * @param {string} username - 用户名
     * @param {string} password - 密码
     * @param {string} platform - 平台标识
     * @param {Function} callback - 回调函数，参数为(error, response)
     */
const login = function(username, password, platform, callback) {
    const request = require('request');
    
    // 构建请求选项
    const options = {
      url: `${url}auth/login`, // 默认本地测试服务器
      // url: 'http://localhost:5858/api/auth/login', // 默认本地测试服务器
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Key': 'THEifuxDs7UxWdwl'  // API密钥，实际使用中替换为合适的值
      },
      json: {
        username: username,
        password: password,
        platform: platform || 'PC_WEB'
      }
    };
    
    console.log('options:', options);
    
    // 发送请求
    request(options, function(error, response, body) {
      if (error) {
        callback(error, null);
        return;
      }
      
      if (response.statusCode !== 200) {
        callback(new Error(`请求失败，状态码: ${response.statusCode}`), response);
        return;
      }
      
      // 返回成功响应数据
      callback(null, body);
    });
};

const requestApi = function(api, token, params, callback) {
  const request = require('request');
  
  // 构建请求选项
  const options = {
    url: `${url}${api}`, // 默认本地测试服务器
    // url: 'http://localhost:5858/api/auth/login', // 默认本地测试服务器
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sys-token': `${token}`  // API密钥，实际使用中替换为合适的值
    },
    json: params,
  };
  
  // 发送请求
  request(options, function(error, response, body) {
    if (error) {
      callback(error, null);
      return;
    }
    
    if (response.statusCode !== 200) {
      callback(new Error(`请求失败，状态码: ${response.statusCode}`), response);
      return;
    }
    
    // 返回成功响应数据
    callback(null, body);
  });
};

function imageToBase64(imagePath) {
  // 读取图片文件
  const imageBuffer = fs.readFileSync(imagePath);
  
  // 将 Buffer 转换为 Base64 字符串
  const base64String = imageBuffer.toString('base64');
  
  // 获取文件的 MIME 类型
  const extname = path.extname(imagePath).toLowerCase();
  let mimeType = '';
  
  switch (extname) {
    case '.jpg':
    case '.jpeg':
      mimeType = 'image/jpeg';
      break;
    case '.png':
      mimeType = 'image/png';
      break;
    case '.gif':
      mimeType = 'image/gif';
      break;
    case '.webp':
      mimeType = 'image/webp';
      break;
    default:
      mimeType = 'image/jpeg';
  }
  
  // 返回完整的 Base64 字符串（包括 Data URL 前缀）
  return `data:${mimeType};base64,${base64String}`;
}

login('admin', '3HBGkJDZwLJ91n69yPGZgQ==', 'PC_WEB', function(error, response) {
    const token = response.data.token;
    const image = imageToBase64('E:/测试图片/succ1.png');
    console.log(token)
    requestApi('recognize/checkImageUpload', token, {
      base64_image: image,
      id: 9772,
    }, function(error, response) {
      console.log(response);
    });
});

