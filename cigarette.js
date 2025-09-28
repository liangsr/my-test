const axios = require('axios');
const fs = require('fs');
const path = require('path');
const recognizeTest = require('./recognizeTest');
const { Jimp, JimpMime, rgbaToInt } = require('jimp');
const lodash = require('lodash');

async function mark(image, markList = []) {
  if (!Array.isArray(markList) || markList.length === 0) {
    return image;
  }

  const jimp = await Jimp.read(image);
  const redBoard = rgbaToInt(255, 0, 0, 255);
  const thickness = 4;

  for (const item of markList) {
    // 上边框
    for (let t = 0; t < thickness; t++) {
      for (let x = item.x1; x < item.x2; x++) {
        jimp.setPixelColor(redBoard, x, item.y1 + t);
      }
    }
    // 下边框
    for (let t = 0; t < thickness; t++) {
      for (let x = item.x1; x < item.x2; x++) {
        jimp.setPixelColor(redBoard, x, item.y2 - 1 - t);
      }
    }
    // 左边框
    for (let t = 0; t < thickness; t++) {
      for (let y = item.y1; y < item.y2; y++) {
        jimp.setPixelColor(redBoard, item.x1 + t, y);
      }
    }
    // 右边框
    for (let t = 0; t < thickness; t++) {
      for (let y = item.y1; y < item.y2; y++) {
        jimp.setPixelColor(redBoard, item.x2 - 1 - t, y);
      }
    }

	lodash.forEach(item.alarmPoint, (point) => {
		jimp.circle(point.x, point.y, 10, redBoard);
	});
  }

  const buffer = await jimp.getBuffer(JimpMime.jpeg, { quality: 100 });
  return buffer;
}

async function detectCigarette(imagePath) {
    // const base64Image = recognizeTest.imageToBase64(imagePath);
	const imageBuffer = fs.readFileSync(imagePath);
    const response = await axios.post('http://10.42.0.1:8082/', imageBuffer, {
        headers: {
            "Content-Type": 'application/octet-stream',
			"Content-Length": imageBuffer.length,
        }
    });

    // console.log(response.status);
	fs.writeFileSync('./cigarette-test-response.json', JSON.stringify(response.data, null, 4));

    return response.data;
}

// detectCigarette('E:/测试图片/cigarette_small.jpg');

async function recognizeCigarette(cigarettePath) {
    // const cigaretteParams = {
    //     "task_id": 211,
    //     "result": {
    //         cigarettes: {
    //             classes: [],
    //             image: fs.readFileSync(cigarettePath),
    //         },
    //     },
    // };

    // const result = await detectCigarette(cigarettePath);

	// // console.log(result);
	// // cigaretteParams.result.cigarettes.classes = result.data;

    // const markList = [];
    // result.data.forEach(element => {
	// 	const temp = {
	// 		class: element.class,
	// 	};
	// 	if (element.x1 > 0) {
	// 		temp.x1 = element.x1
	// 	}
	// 	if (element.y1 > 0) {
	// 		temp.y1 = element.y1
	// 	}
	// 	if (element.x2 > 0) {
	// 		temp.x2 = element.x2
	// 	}
	// 	if (element.y2 > 0) {
	// 		temp.y2 = element.y2
	// 	}
    //     cigaretteParams.result.cigarettes.classes.push(temp);
    //     markList.push({
    //         x1: element.x1,
    //         y1: element.y1,
    //         x2: element.x2,
    //         y2: element.y2,
    //     });
    // });

    // // const markedImage = await mark(fs.readFileSync(cigarettePath), markList);
    // // fs.writeFileSync('./marked.jpg', markedImage);

    // console.log(cigaretteParams.result.cigarettes.classes);

	// fs.writeFileSync('./cigarette-金陵十二钗2.json', JSON.stringify(cigaretteParams, null, 4));

	const cigaretteParams = require('./cigarette-金陵十二钗2.json');

	cigaretteParams.result.cigarettes.image = fs.readFileSync(cigarettePath);

    recognizeTest.report(cigaretteParams);
}

recognizeCigarette('E:/测试图片/cigarette-金陵十二钗2.jpg');

const originalData = {
	"code": 0,
	"data": {
		"specs": [
			{
				"cigarette_spec_id": 265,
				"cigarette_spec_name": "七匹狼(红)",
				"cigarette_spec_code": "6901028137492",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 279,
				"cigarette_spec_name": "七匹狼(蓝)",
				"cigarette_spec_code": "6901028141147",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 266,
				"cigarette_spec_name": "七匹狼(软红)",
				"cigarette_spec_code": "6901028137676",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 205,
				"cigarette_spec_name": "七匹狼(软灰)",
				"cigarette_spec_code": "6901028138536",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 217,
				"cigarette_spec_name": "七匹狼(厦门)",
				"cigarette_spec_code": "6901028141734",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 212,
				"cigarette_spec_name": "七匹狼(尚品)",
				"cigarette_spec_code": "6901028141178",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 242,
				"cigarette_spec_name": "七匹狼(星辰大海双中支)",
				"cigarette_spec_code": "6901028209236",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1795,
				"cigarette_spec_name": "冬虫夏草(双中支)",
				"cigarette_spec_code": "6901028177757",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 357,
				"cigarette_spec_name": "双喜(硬金五叶神)",
				"cigarette_spec_code": "6901028003056",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1010,
				"cigarette_spec_name": "芙蓉王(硬蓝新版)",
				"cigarette_spec_code": "6901028063883",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1048,
				"cigarette_spec_name": "芙蓉王(硬中支)",
				"cigarette_spec_code": "6901028204835",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 422,
				"cigarette_spec_name": "贵烟(福中支)",
				"cigarette_spec_code": "6901028095808",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1273,
				"cigarette_spec_name": "哈德门(纯香)",
				"cigarette_spec_code": "6901028149921",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1338,
				"cigarette_spec_name": "好猫(招财猫1600)",
				"cigarette_spec_code": "6901028936996",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1375,
				"cigarette_spec_name": "恒大(硬中支)",
				"cigarette_spec_code": "6901028212281",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 2
			},
			{
				"cigarette_spec_id": 458,
				"cigarette_spec_name": "黄果树(长征)",
				"cigarette_spec_code": "6901028095891",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 835,
				"cigarette_spec_name": "黄鹤楼(软蓝)",
				"cigarette_spec_code": "6901028180580",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1270,
				"cigarette_spec_name": "泰山(心悦)",
				"cigarette_spec_code": "6901028159753",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1944,
				"cigarette_spec_name": "天子(重庆印象)",
				"cigarette_spec_code": "6901028229739",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1936,
				"cigarette_spec_name": "天子(中支)",
				"cigarette_spec_code": "6901028229074",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 840,
				"cigarette_spec_name": "黄鹤楼(硬峡谷柔情)",
				"cigarette_spec_code": "6901028181457",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 2
			},
			{
				"cigarette_spec_id": 652,
				"cigarette_spec_name": "玉溪(软)",
				"cigarette_spec_code": "6901028317177",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 566,
				"cigarette_spec_name": "黄金叶(天香细支)",
				"cigarette_spec_code": "6901028165365",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 581,
				"cigarette_spec_name": "黄金叶(天叶)",
				"cigarette_spec_code": "6901028169967",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 2
			},
			{
				"cigarette_spec_id": 35,
				"cigarette_spec_name": "黄山(红方印细支)",
				"cigarette_spec_code": "6901028208949",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 28,
				"cigarette_spec_name": "黄山(小红方印)",
				"cigarette_spec_code": "6901028131643",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 2
			},
			{
				"cigarette_spec_id": 801,
				"cigarette_spec_name": "云烟(细支云龙)",
				"cigarette_spec_code": "6901028339957",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 2
			},
			{
				"cigarette_spec_id": 781,
				"cigarette_spec_name": "云烟(小熊猫家园)",
				"cigarette_spec_code": "6901028340618",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 807,
				"cigarette_spec_name": "云烟(紫)",
				"cigarette_spec_code": "6901028046893",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1839,
				"cigarette_spec_name": "长白山(777)",
				"cigarette_spec_code": "6901028100274",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1760,
				"cigarette_spec_name": "长白山(蓝尚)",
				"cigarette_spec_code": "6901028098335",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1471,
				"cigarette_spec_name": "娇子(宽窄好运细支)",
				"cigarette_spec_code": "6901028145077",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 378,
				"cigarette_spec_name": "真龙(美人香草)",
				"cigarette_spec_code": "6901028013772",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1429,
				"cigarette_spec_name": "中华(全开式)",
				"cigarette_spec_code": "6901028075725",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1426,
				"cigarette_spec_name": "中华(软)",
				"cigarette_spec_code": "6901028075022",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1178,
				"cigarette_spec_name": "金圣(圣地中国红中支)",
				"cigarette_spec_code": "6901028224611",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1409,
				"cigarette_spec_name": "中南海(典8)",
				"cigarette_spec_code": "6901028010115",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1734,
				"cigarette_spec_name": "兰州(黑中支)",
				"cigarette_spec_code": "6901028067799",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 484,
				"cigarette_spec_name": "钻石(荷花)",
				"cigarette_spec_code": "6901028079990",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1825,
				"cigarette_spec_name": "兰州(硬珍品)",
				"cigarette_spec_code": "6901028065504",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1684,
				"cigarette_spec_name": "利群(软蓝)",
				"cigarette_spec_code": "6901028216166",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_code": "",
				"cigarette_spec_name": "其他",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1680,
				"cigarette_spec_name": "利群(软长嘴)",
				"cigarette_spec_code": "6901028120708",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1670,
				"cigarette_spec_name": "利群(西子阳光)",
				"cigarette_spec_code": "6901028119009",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1683,
				"cigarette_spec_name": "利群(硬)",
				"cigarette_spec_code": "6901028207850",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1669,
				"cigarette_spec_name": "利群(长嘴)",
				"cigarette_spec_code": "6901028118828",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 1131,
				"cigarette_spec_name": "南京(炫赫门)",
				"cigarette_spec_code": "6901028111270",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 246,
				"cigarette_spec_name": "古田(光芒)",
				"cigarette_spec_code": "6901028211024",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 277,
				"cigarette_spec_name": "七匹狼(白)",
				"cigarette_spec_code": "6901028137270",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 254,
				"cigarette_spec_name": "七匹狼(乘风启航)",
				"cigarette_spec_code": "6901028211321",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 275,
				"cigarette_spec_name": "七匹狼(纯境)",
				"cigarette_spec_code": "6901028211352",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 269,
				"cigarette_spec_name": "七匹狼(纯雅)",
				"cigarette_spec_code": "6901028142168",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 2
			},
			{
				"cigarette_spec_id": 233,
				"cigarette_spec_name": "七匹狼(锋芒)",
				"cigarette_spec_code": "6901028143554",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 262,
				"cigarette_spec_name": "七匹狼(古田红军灰)",
				"cigarette_spec_code": "6901028211833",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			},
			{
				"cigarette_spec_id": 261,
				"cigarette_spec_name": "七匹狼(古田金中支)",
				"cigarette_spec_code": "6901028211802",
				"suspicious_type": "",
				"type": 1,
				"create_time": "2025-08-08 16:29:49",
				"total_carton": 0,
				"total_pack": 1
			}
		],
		"image": "http://192.168.2.222:5858/uploads/recognize/cigarette/86/1754641789073.jpg"
	}
};

// const encodeData = recognizeTest.protobufEncode('OpenRecognizeNotifyResponse', originalData);
// const decodeData = recognizeTest.protobufDecode('OpenRecognizeNotifyResponse', encodeData);

// console.log('encodeData:', encodeData.toString());

// const decodeData = recognizeTest.protobufDecode('Msg', Buffer.from([10,0]));
// console.log(decodeData);

// const bfr = Buffer.from([8, 0, 18, 12, 232, 175, 134, 229, 136, 171, 230, 136, 144, 229, 138, 159, 26, 239, 191, 189, 2, 10, 46, 10, 23, 228, 184, 131, 229, 140, 185, 231, 139, 188, 40, 233, 135, 145, 231, 160, 150, 230, 151, 182, 228, 187, 163, 41, 18, 13, 54, 57, 48, 49, 48, 50, 56, 50, 49, 49, 57, 53, 54, 24, 0, 32, 1, 42, 0, 10, 37, 10, 14, 231, 156, 159, 233, 190, 153, 40, 230, 181, 183, 233, 159, 181, 41, 18, 13, 54, 57, 48, 49, 48, 50, 56, 48, 49, 51, 54, 49, 49, 24, 0, 32, 1, 42, 0, 10, 37, 10, 14, 233, 135, 145, 230, 161, 165, 40, 229, 134, 176, 231, 136, 134, 41, 18, 13, 54, 57, 48, 49, 48, 50, 56, 49, 52, 51, 56, 53, 49, 24, 0, 32, 1, 42, 0, 10, 46, 10, 23, 232, 138, 153, 232, 147, 137, 231, 142, 139, 40, 231, 161, 172, 232, 147, 157, 230, 150, 176, 231, 137, 136, 41, 18, 13, 54, 57, 48, 49, 48, 50, 56, 48, 54, 51, 56, 56, 51, 24, 0, 32, 1, 42, 0, 10, 37, 10, 14, 233, 146, 187, 231, 159, 179, 40, 232, 189, 175, 231, 187, 191, 41, 18, 13, 54, 57, 48, 49, 48, 50, 56, 48, 55, 55, 55, 48, 53, 24, 0, 32, 1, 42, 0, 10, 46, 10, 23, 233, 187, 132, 229, 177, 177, 40, 231, 186, 162, 230, 150, 185, 229, 141, 176, 231, 187, 134, 230, 148, 175, 41, 18, 13, 54, 57, 48, 49, 48, 50, 56, 50, 48, 56, 57, 52, 57, 24, 0, 32, 1, 42, 0, 18, 74, 104, 116, 116, 112, 58, 47, 47, 49, 57, 50, 46, 49, 54, 56, 46, 50, 46, 50, 50, 50, 58, 53, 56, 53, 56, 47, 117, 112, 108, 111, 97, 100, 115, 47, 114, 101, 99, 111, 103, 110, 105, 122, 101, 47, 99, 105, 103, 97, 114, 101, 116, 116, 101, 47, 54, 53, 47, 49, 55, 53, 52, 57, 54, 57, 51, 50, 56, 56, 49, 52, 46, 106, 112, 103]);

// console.log(bfr.toString());
// console.log(recognizeTest.protobufDecode('OpenRecognizeNotifyResponse', bfr));