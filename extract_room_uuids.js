const fs = require('fs');
const path = require('path');

/**
 * 从HTML文件中提取房间UUID和对应的房间号
 * @param {string} htmlFilePath HTML文件路径
 * @returns {Array} 提取的UUID和房间号的配对数组
 */
function extractRoomUUIDsFromHTMLFile(htmlFilePath) {
  try {
    // 读取HTML文件内容
    const htmlContent = fs.readFileSync(htmlFilePath, 'utf8');
    
    // 优化的正则表达式，专门匹配<td>元素中的房间信息
    const regex = /<td class="settd" onclick="goto_fwxx\('([^']+)'[^>]*>[\s\S]*?<div style="font-size: \.7rem;">(.*?)<\/div>/g;
    
    const results = [];
    let match;
    
    // 使用正则表达式找出所有匹配项
    while ((match = regex.exec(htmlContent)) !== null) {
      const uuid = match[1]; // UUID
      const roomNumber = match[2].trim(); // 房间号
      
      // 确保两个值都不为空
      if (uuid && roomNumber) {
        results.push({
          uuid: uuid,
          roomNumber: roomNumber
        });
      }
    }
    
    return results;
  } catch (error) {
    console.error(`读取或解析HTML文件时出错: ${error.message}`);
    return [];
  }
}

/**
 * 主函数
 */
function main() {
  // 获取命令行参数指定的HTML文件，或者使用默认值
  const htmlFilePath = process.argv[2] || "room.html";
  
  // 检查文件是否存在
  if (!fs.existsSync(htmlFilePath)) {
    console.error(`文件不存在: ${htmlFilePath}`);
    process.exit(1);
  }
  
  // 提取UUID和房间号
  const results = extractRoomUUIDsFromHTMLFile(htmlFilePath);
  
  console.log(`在文件 ${htmlFilePath} 中找到 ${results.length} 个UUID和房间号配对\n`);
  
  // 打印前10个结果作为示例
  if (results.length > 0) {
    console.log("前10个结果示例:");
    results.slice(0, 10).forEach((result, index) => {
      console.log(`${index + 1}. 房间号: ${result.roomNumber}`);
      console.log(`   UUID: ${result.uuid}`);
      console.log('----------------------------');
    });
  } else {
    console.log("未找到任何匹配项");
  }
  
  // 保存结果到CSV文件
  const csvContent = "房间号,UUID\n" + 
    results.map(r => `"${r.roomNumber}","${r.uuid}"`).join("\n");
  
  const outputPath = path.join(
    path.dirname(htmlFilePath), 
    `rooms_${path.basename(htmlFilePath, path.extname(htmlFilePath))}.csv`
  );
  
  fs.writeFileSync(outputPath, csvContent);
  console.log(`结果已保存到: ${outputPath}`);
}

// 运行主函数
main();