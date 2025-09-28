// 零售户导入测试脚本
// 使用方法: node retailer-import-test.js

const fs = require('fs');
const path = require('path');
const request = require('request');
const FormData = require('form-data');
const { log } = require('console');

const url = 'http://localhost:5858/api/';

// 配置信息
const config = {
  // API基础URL，根据实际部署环境修改
  // baseUrl: 'http://localhost:5858/api',
  // baseUrl: 'https://test.smart-eye-v2.jiabainong.cn/api',
  baseUrl: 'https://smart-eye-v2.jiabainong.cn/api',
  // 认证信息，根据实际认证方式修改
  auth: {
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwidXNlcm5hbWUiOiJhZG1pbiIsInBsYXRmb3JtIjoiUENfV0VCIiwiaWF0IjoxNzQ3OTk3MDUyLCJleHAiOjE3NDgyNTYyNTJ9.GNHsHW0wirQeEGdE8IwmhYZOtoU9a14cFO-F81TStks'
  },
  // 上传的Excel文件路径
  excelFilePath: path.join(__dirname, '零售户信息查询2025.4.3（带经纬度）.xlsx'),
  // 导入状态检查间隔(毫秒)
  checkInterval: 2000,
  // 最大检查次数
  maxChecks: 30
};

// 检查文件是否存在
if (!fs.existsSync(config.excelFilePath)) {
  console.error(`错误：Excel文件不存在：${config.excelFilePath}`);
  process.exit(1);
}

// 设置请求头
const headers = {
  'x-sys-token': config.auth.token
};

const login = function(username, password, platform, callback) {
  const request = require('request');
  
  // 构建请求选项
  const options = {
    url: `${config.baseUrl}/auth/login`, // 默认本地测试服务器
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

  console.log("options:", options);
  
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
}

// 1. 首先检查是否有导入任务正在进行
function checkImportStatus() {
  return new Promise((resolve, reject) => {
    request.get({
      url: `${config.baseUrl}/v2/retailers/import/status`,
      headers: headers,
      json: true
    }, (error, response, body) => {
      if (error) {
        return reject(`检查导入状态失败: ${error.message}`);
      }
      console.log(body);
      if (response.statusCode !== 200) {
        return reject(`检查导入状态失败: HTTP状态码 ${response.statusCode}, ${body.message || '未知错误'}`);
      }
      
      if (body.data && body.data.importing) {
        return reject('当前有导入任务正在进行，请等待完成后再试');
      }
      
      resolve();
    });
  });
}

// 2. 上传Excel文件进行导入
function importExcel() {
  return new Promise((resolve, reject) => {
    // 创建一个formData对象
    const formData = {
      file: fs.createReadStream(config.excelFilePath)
    };
    
    console.log(`开始上传文件: ${config.excelFilePath}`);
    
    request.post({
      url: `${config.baseUrl}/v2/retailers/import`,
      headers: headers,
      formData: formData,
      json: true
    }, (error, response, body) => {
      if (error) {
        return reject(`导入失败: ${error.message}`);
      }
      
      if (response.statusCode !== 200) {
        return reject(`导入失败: HTTP状态码 ${response.statusCode}, ${body.message || '未知错误'}`);
      }
      
      console.log('文件上传成功，服务器开始处理导入...');
      resolve(body);
    });
  });
}

// 3. 轮询检查导入状态，直到完成
function pollImportStatus(checkCount = 0) {
  return new Promise((resolve, reject) => {
    if (checkCount >= config.maxChecks) {
      return reject('导入超时，请检查服务器日志');
    }
    
    setTimeout(() => {
      request.get({
        url: `${config.baseUrl}/v2/retailers/import/status`,
        headers: headers,
        json: true
      }, async (error, response, body) => {
        if (error) {
          return reject(`检查导入状态失败: ${error.message}`);
        }
        
        if (body.data && body.data.importing) {
          console.log(`导入正在进行中... (${checkCount + 1}/${config.maxChecks})`);
          try {
            resolve(await pollImportStatus(checkCount + 1));
          } catch (err) {
            reject(err);
          }
        } else {
          console.log('导入已完成！');
          resolve();
        }
      });
    }, config.checkInterval);
  });
}

// 4. 获取零售户列表，验证导入结果
function verifyImport() {
  return new Promise((resolve, reject) => {
    request.get({
      url: `${config.baseUrl}/v2/retailers?page=1&pageSize=10`,
      headers: headers,
      json: true
    }, (error, response, body) => {
      if (error) {
        return reject(`验证导入结果失败: ${error.message}`);
      }
      
      if (response.statusCode !== 200) {
        return reject(`验证导入结果失败: HTTP状态码 ${response.statusCode}, ${body.message || '未知错误'}`);
      }
      
      console.log(`验证成功：系统中共有 ${body} 条零售户数据`);
      console.log('最近导入的零售户数据示例:');
      if (body.data.list && body.data.list.length > 0) {
        const sample = body.data.list[0];
        console.log(JSON.stringify({
          id: sample.id,
          license_number: sample.license_number,
          name: sample.name,
          contact_number: sample.contact_number,
          address: sample.address
        }, null, 2));
      }
      
      resolve(body);
    });
  });
}

/**
 * 将图片文件转换为 Base64 字符串
 * @param imagePath 图片的路径
 * @returns 返回 Base64 编码的字符串
 */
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

function addPerson() {
    return new Promise((resolve, reject) => {
        request.post({
            url: `${config.baseUrl}/v2/retailers/1/persons`,
            headers: headers,
            json: true,
            body: {
                person_type: 1,
                image: imageToBase64('e:/测试图片/jay.jpg')
            }
        }, (error, response, body) => {
            console.log("error:", error);
            console.log("response:", response);
            console.log("body:", body);
            if (error) {
                return reject(`添加人员失败: ${error.message}`);
            } else {
                resolve(body);
            }
        });
    });
}

// 执行整个导入流程
async function runImportTest() {
  console.log('=== 零售户数据导入测试 ===');
  
  try {
    // 步骤1: 检查是否有导入任务正在进行
    console.log('步骤1: 检查当前导入状态...');
    await checkImportStatus();
    console.log('检查通过，当前无导入任务进行中');
    
    // 步骤2: 上传Excel文件进行导入
    console.log(`\n${new Date().getTime()} 步骤2: 上传Excel文件...`);
    const importResult = await importExcel();
    console.log(importResult);
    console.log(`${new Date().getTime()} 上传成功，共 ${importResult.data.data.total} 条记录，其中 ${importResult.data.data.successCount} 条有效，${importResult.data.data.failCount} 条错误`);
    fs.writeFileSync('importResult.json', JSON.stringify(importResult.data.data.failMessages, null, 2));
    
    // 步骤3: 轮询检查导入状态
    console.log('\n步骤3: 检查导入进度...');
    await pollImportStatus();
    
    // 步骤4: 验证导入结果
    console.log('\n步骤4: 验证导入结果...');
    await verifyImport();
    
    console.log('\n=== 导入测试完成 ===');

    // console.log('\n步骤5: 添加人员...');
    // await addPerson();
    // console.log('添加人员成功');
  } catch (error) {
    console.error(`\n错误: ${error}`);
    process.exit(1);
  }
}

// 运行测试
// runImportTest();

login('admin', '3HBGkJDZwLJ91n69yPGZgQ==', 'PC_WEB', (error, response) => {
  console.log("response:", response);
  headers['x-sys-token'] = response.data.token;
  runImportTest();
});