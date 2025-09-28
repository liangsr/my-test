const fs = require('fs');
const path = require('path');
const request = require('request');

function httpRequest(data, cb) {
  // 请求目标URL
    const url = 'http://localhost:5000/detect';

    // 请求头
    const headers = {
      'Content-Type': 'application/json;charset=utf-8'
    };

    // 请求选项
    const options = {
      url: url,
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        image: data
      })
    };

    // 发送请求
    request(options, (error, response, body) => {
      if (error) {
        console.error('请求出错:', error);
        return;
      }
      
      // console.log('状态码:', response.statusCode);
      // console.log('响应头:', response.headers);
      // console.log('响应体:', body);
      
      // 如果响应是JSON格式，可以解析它
      try {
        // const parsedBody = JSON.stringify(body);
        // console.log('解析后的响应:', parsedBody);
        console.log('解析后的响应:', body);
        if (response.statusCode === 200) {
          cb(JSON.parse(body));
        }
      } catch (e) {
        console.log('响应不是有效的JSON,', e);
      }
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

/**
 * 计算两个点之间的欧氏距离
 * @param {Array<number>} point1 - 第一个点的坐标数组
 * @param {Array<number>} point2 - 第二个点的坐标数组
 * @returns {number} 两点之间的欧氏距离
 * @throws {Error} 当两个点的维度不相同时抛出错误
 */
function euclideanDistance(arr1, arr2) {
  const desc1 = Array.from(arr1);
  const desc2 = Array.from(arr2);
  return Math.sqrt(desc1.map((val, i) => val - desc2[i]).reduce((res, diff) => res + diff * diff, 0));
}

function computeMeanDistance(queryDescriptor, descriptors) {
  return descriptors.map((d) => euclideanDistance(d, queryDescriptor)/(Math.sqrt(queryDescriptor.length)*Math.sqrt(2))).reduce((d1, d2) => d1 + d2, 0) / (descriptors.length || 1);
}

// 使用示例
// const imagePath = 'E:/code/smart-eye-server-v2/static/uploads/person/3759/1741763835621.jpg';
const imagePath1 = 'E:/jay.jpg';
const imagePath2 = 'E:/ttt2.jpg';
const carPath = 'E:/code/smart-eye-server-v2/static/uploads/recognize/2/HD732778/1742805652950.jpg';
// const base64Data1 = imageToBase64(imagePath1);
// const base64Data2 = imageToBase64(imagePath2);
// console.log(base64Data);

// 如果你只需要Base64字符串，不需要Data URL前缀
// const rawBase64_1 = imageToBase64(imagePath1).split(',')[1];
// console.log(rawBase64_1);
// const rawBase64_2 = imageToBase64(imagePath2).split(',')[1];

console.log(path.basename(imagePath1));
const base64String = imageToBase64(imagePath1);
console.log(base64String);
fs.writeFileSync(`./base64${path.basename(imagePath1).split(".")[0]}.txt`, base64String);

// httpRequest(rawBase64_1, (res1) => {
//   console.log(res1);
//   // httpRequest(rawBase64_2, (res2) => {
//   //   const distance = computeMeanDistance(res1.data.face[0].feature, [res2.data.face[0].feature]);
//   //   console.log(distance);
//   // });
// });