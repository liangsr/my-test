const crypto = require("crypto-js");
const path = require("path");
const lodash = require("lodash");
const moment = require("moment");
const Joi = require("joi");
const fs = require("fs");
const dotenv = require("dotenv");

const secretKey = "iksVriD72FHgEZIoLbeLHUZjmRiIP88X0tflolEY883DStFTa5HqHYoan0WcHAj1";
const secretMsg = "3HBGkJDZwLJ91n69yPGZgQ==";
const message = "Jbn@123456";

// const encrypted = crypto.AES.encrypt(message, secretKey);

// const key = crypto.enc.Utf8.parse(secretKey);
// const decrypted = crypto.TripleDES.decrypt(secretMsg, key, { mode: crypto.mode.ECB, padding: crypto.pad.Pkcs7, }).toString(crypto.enc.Utf8);

// console.log(decrypted);

// const encrypted = crypto.TripleDES.encrypt(message, key, { mode: crypto.mode.ECB, padding: crypto.pad.Pkcs7, });

// console.log(encrypted.ciphertext.toString(crypto.enc.Base64));

// const siteUrl = "https://smart-eye-v2.jiabainong.cn/";
// const directoryName = "upload";
// const filePath = "/retailerCheck/20250319175321-3569.jpg";
// console.log([siteUrl, path.join(directoryName, filePath)].join('').replace(/\\/g, '/'));


function isValidContactNumber(contactNumber) {
    const trimContactNumber = contactNumber.trim();

    // 联系方式不能为空
    if (trimContactNumber.length === 0) {
        return false;
    }
    
    const patterns = [
        /^1[3-9]\d{9}$/,                        // 手机号
        /^0\d{2,3}-\d{7,8}$/,                   // 固话(区号-号码)
        /^\(0\d{2,3}\)\d{7,8}$/,                // 固话((区号)号码)
        /^0\d{2,3}-\d{7,8}-\d{1,5}$/,           // 固话带分机号
        /^0\d{2,3}-\d{7,8}#\d{1,5}$/,           // 固话带#分机号
        /^\(0\d{2,3}\)\d{7,8}-\d{1,5}$/,        // 固话带分机号(括号区号)
        /^\(0\d{2,3}\)\d{7,8}#\d{1,5}$/         // 固话带#分机号(括号区号)
    ];
      
    return patterns.some(pattern => pattern.test(trimContactNumber));
}

const emojiRegex = require('emoji-regex');

function checkEmoji(str) {
    const regex = emojiRegex();
    if (regex.test(str)) {
        throw new Error('字符串中不能包含emoji表情');
    }
}

const schema = Joi.object({
    keyword: Joi.string().optional().custom((value, helpers) => {
        if (checkEmoji(value)) {
            return helpers.message('关键词不能包含emoji');
        }
        return value;
    }).error(errors => {
        if (errors[0]?.local?.error?.message) {
            return new Error(errors[0].local.error.message);
        } else {
            return new Error('关键字错误');
        }
    }),
});

const result = schema.validate({ keyword: 'hello😊' });
console.log(result.error.message);

const result2 = schema.validate({ keyword: 123 });
console.log(result2.error.message);

const result3 = schema.validate({ keyword: '' });
console.log(result3.error.message);


const XLSX = require('xlsx');

// const workbook = XLSX.readFile('零售户信息查询2025.4.3（带经纬度）.xlsx');
// const sheetName = workbook.SheetNames[0];
// const worksheet = workbook.Sheets[sheetName];
// const rows = XLSX.utils.sheet_to_json(worksheet);

// // 提取所有客户分类字段的值
// const categories = rows.map(row => row['客户分类']);

// // 去重
// const uniqueCategories = Array.from(new Set(categories));

// // 中文数字转阿拉伯数字
// function chineseToNumber(category) {
//     if (!category || typeof category !== 'string' || category.trim() === '') {
//         return -1;
//     }

//     // 优先匹配阿拉伯数字（如"18档"）
//     const arabicMatch = category.match(/^(\d+)/);
//     if (arabicMatch) {
//         return parseInt(arabicMatch[1], 10);
//     }

//     // 中文数字映射表
//     const chineseNumberMap = {
//         '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
//         '十一': 11, '十二': 12, '十三': 13, '十四': 14, '十五': 15, '十六': 16, '十七': 17, '十八': 18, '十九': 19,
//         '二十': 20, '二十一': 21, '二十二': 22, '二十三': 23, '二十四': 24, '二十五': 25, '二十六': 26, '二十七': 27, '二十八': 28, '二十九': 29, '三十': 30
//     };

//     // 优先匹配多位中文数字（如"二十一档"）
//     const chineseMultiMatch = category.match(/((三十|二十[一二三四五六七八九]?|十[一二三四五六七八九]?|[一二三四五六七八九十]))档/);
//     if (chineseMultiMatch && chineseNumberMap[chineseMultiMatch[1]]) {
//         return chineseNumberMap[chineseMultiMatch[1]];
//     }

//     // 匹配单个中文数字（如"八档"）
//     const chineseSingleMatch = category.match(/([一二三四五六七八九十])档/);
//     if (chineseSingleMatch && chineseNumberMap[chineseSingleMatch[1]]) {
//         return chineseNumberMap[chineseSingleMatch[1]];
//     }

//     // 其它情况排最后
//     return Infinity;
// }

// uniqueCategories.sort((a, b) => chineseToNumber(a) - chineseToNumber(b));
// console.log(uniqueCategories);

const data = [
    {
        "task_id": 1039,
        "task_name": "0702测试",
        "task_type_id": 3,
        "retailer_id": 1,
        "warning_id": null,
        "release_time": "2025-07-02 14:07:01",
        "updator_time": "2025-07-02 14:07:23",
        "deadline": "2025-08-01 23:59:59",
        "complete_time": null,
        "task_status": 2,
        "must_check_finished": 1,
        "creator_id": 80,
        "creator_name": "fgz",
        "remark": "1",
        "updator_id": 80,
        "updator_name": null,
        "is_delete": 0,
        "is_close": 0,
        "is_happened": 0,
        "task_tag": null,
        "check_item_list": "6,46",
        "source_type": 1,
        "retailer": {
            "id": 1,
            "license_number": "350212109561",
            "name": "厦门市同安区鑫全天贰拾肆便利店(个体工商户)",
            "unified_social_credit_code": "92350212MAEAR46B88",
            "address": "福建省厦门市同安区西柯街道东头埔溪路9号101室",
            "permittee": "夏婷",
            "contact_number": "13950095007",
            "id_number": "513030198903247520",
            "id_address": "福建省厦门市同安区西柯镇美溪二里8-6号",
            "issue_date": "2025-02-21",
            "license_valid_start": "2025-02-21",
            "license_valid_end": "2030-02-18",
            "license_invalid": null,
            "license_status": "正常经营",
            "supply_status": "正常供货",
            "category": "十档",
            "credit_rating": "A",
            "credit_classify": "引导户",
            "credit_score": 40,
            "type": "个体",
            "retail_format": "便利店",
            "monopoly_manager": "未分配专卖管理员",
            "sales_manager": "方子铖",
            "management_office": "未分配队所",
            "territory": "厦门市烟草专卖局第一分局",
            "district": "同安区",
            "street": "西柯街道",
            "community": "滨海社区居委会",
            "classify": 0,
            "longitude": 118.162815,
            "latitude": 24.654184,
            "location": {
                "x": 118.162815,
                "y": 24.654184
            },
            "remark": [],
            "store_sign_photo": "",
            "business_license_photo": "",
            "tobacco_license_photo": "",
            "last_visit_time": "2025-07-03 16:29:24",
            "last_visit_abnormal": 0,
            "is_delete": 0,
            "extend": "{\"credit_classify_changed\":true}",
            "created_at": "2025-06-23 16:02:25",
            "updated_at": "2025-06-23 16:02:25",
            "retailer_id": 1,
            "store_name": "厦门市同安区鑫全天贰拾肆便利店(个体工商户)"
        },
        "userTasks": [
            {
                "user_task_id": 1989,
                "user_id": 80,
                "retailer_id": 1,
                "task_id": 1039,
                "task_status": 2,
                "create_time": "2025-07-02 14:07:01",
                "last_feedback_time": "2025-07-03 12:01:26",
                "complete_time": null,
                "consume_time": null,
                "is_abnormal": 0
            }
        ],
        "taskAbnormals": [],
        "taskType": {
            "id": 3,
            "name": "走访",
            "type": 3,
            "creator_id": 1,
            "create_time": "2024-06-05 15:19:17"
        },
        "logs": [
            {
                "id": 1936,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-02 14:07:01",
                "action": "发布",
                "is_delete": 0,
                "content": "任务名称：0702测试，备注：1",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1937,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-02 14:07:23",
                "action": "开始",
                "is_delete": 0,
                "content": "",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1938,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-02 14:07:23",
                "action": "持证人对比",
                "is_delete": 0,
                "content": "持证人匹配",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1939,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-02 14:07:23",
                "action": "从业人员对比",
                "is_delete": 0,
                "content": "从业人员不匹配",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1940,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-02 14:15:22",
                "action": "打标签",
                "is_delete": 0,
                "content": "可疑人员标签",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [
                    {
                        "id": 18,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "234234",
                        "color": null,
                        "style": "234",
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-01T16:00:00.000Z",
                        "updated_at": "2025-07-01T16:00:00.000Z"
                    },
                    {
                        "id": 32,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "234",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 33,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "234",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 34,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "234",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 35,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "234",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 36,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "231",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 37,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": null,
                        "color": null,
                        "style": "266",
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 38,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "5",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 40,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "1234",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 42,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": null,
                        "color": null,
                        "style": "32453455",
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 46,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "license_plate_number": "1",
                        "color": null,
                        "style": null,
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagPersons": [
                    {
                        "id": 42,
                        "task_id": 1039,
                        "task_log_id": 1940,
                        "name": "1",
                        "id_number": null,
                        "contact_number": null,
                        "case": null,
                        "retailer_id": 1,
                        "retailer_name": "厦门市同安区鑫全天贰拾肆便利店(个体工商户)",
                        "license_number": "350212109561",
                        "is_permittee": 1,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1943,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-02 15:06:02",
                "action": "打标签",
                "is_delete": 0,
                "content": "可疑车辆标签",
                "image": null,
                "extends": [
                    {
                        "id": 112,
                        "task_id": 1039,
                        "task_log_id": 1943,
                        "content": "2",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1943/1039/1751530219333.jpg",
                            "http://192.168.2.222:5858/uploads/tag/1943/1039/1751530219335.jpg",
                            "http://192.168.2.222:5858/uploads/tag/1943/1039/1751530219338.jpg",
                            "http://192.168.2.222:5858/uploads/tag/1943/1039/1751530219339.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [
                    {
                        "id": 49,
                        "task_id": 1039,
                        "task_log_id": 1943,
                        "license_plate_number": "2",
                        "color": null,
                        "style": "4",
                        "district": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "task_ids": null,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagPersons": [
                    {
                        "id": 44,
                        "task_id": 1039,
                        "task_log_id": 1943,
                        "name": "4",
                        "id_number": null,
                        "contact_number": "4",
                        "case": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "is_permittee": 0,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    },
                    {
                        "id": 45,
                        "task_id": 1039,
                        "task_log_id": 1943,
                        "name": "2",
                        "id_number": null,
                        "contact_number": null,
                        "case": null,
                        "retailer_id": null,
                        "retailer_name": null,
                        "license_number": null,
                        "is_permittee": 0,
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1948,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 09:26:37",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 96,
                        "task_id": 1039,
                        "task_log_id": 1948,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1948/1039/1751505997053.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": [
                    {
                        "id": 141,
                        "task_id": 1039,
                        "task_log_id": 1948,
                        "content": "1232123",
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 154,
                        "task_id": 1039,
                        "task_log_id": 1948,
                        "content": "2353245",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 155,
                        "task_id": 1039,
                        "task_log_id": 1948,
                        "content": "jgjty",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 156,
                        "task_id": 1039,
                        "task_log_id": 1948,
                        "content": "34535",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 157,
                        "task_id": 1039,
                        "task_log_id": 1948,
                        "content": "AAAAAAAASSSSSSSSSSSS",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    }
                ]
            },
            {
                "id": 1949,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 11:28:46",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 97,
                        "task_id": 1039,
                        "task_log_id": 1949,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1949/1039/1751513326138.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": [
                    {
                        "id": 159,
                        "task_id": 1039,
                        "task_log_id": 1949,
                        "content": "啊沙发斯蒂芬斯蒂芬是的啊沙发斯蒂芬斯蒂芬",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 160,
                        "task_id": 1039,
                        "task_log_id": 1949,
                        "content": "456456",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 161,
                        "task_id": 1039,
                        "task_log_id": 1949,
                        "content": "rtyeyt",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 162,
                        "task_id": 1039,
                        "task_log_id": 1949,
                        "content": "sdfsd",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 163,
                        "task_id": 1039,
                        "task_log_id": 1949,
                        "content": "j,jklkjlkj;.",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    }
                ]
            },
            {
                "id": 1950,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 11:50:12",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 98,
                        "task_id": 1039,
                        "task_log_id": 1950,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1950/1039/1751514612311.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1951,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 11:51:53",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 99,
                        "task_id": 1039,
                        "task_log_id": 1951,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1951/1039/1751514713326.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1952,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 11:53:26",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 100,
                        "task_id": 1039,
                        "task_log_id": 1952,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1952/1039/1751514806355.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1953,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 11:55:13",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 101,
                        "task_id": 1039,
                        "task_log_id": 1953,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1953/1039/1751514913797.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": [
                    {
                        "id": 151,
                        "task_id": 1039,
                        "task_log_id": 1953,
                        "content": "啊啊啊啊啊啊啊啊啊啊",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 152,
                        "task_id": 1039,
                        "task_log_id": 1953,
                        "content": "1111111111",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    }
                ]
            },
            {
                "id": 1954,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:00:00",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": [
                    {
                        "id": 146,
                        "task_id": 1039,
                        "task_log_id": 1954,
                        "content": "1233333333",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 147,
                        "task_id": 1039,
                        "task_log_id": 1954,
                        "content": "单方事故大范甘迪地方",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 148,
                        "task_id": 1039,
                        "task_log_id": 1954,
                        "content": "eeeeeeefff",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 149,
                        "task_id": 1039,
                        "task_log_id": 1954,
                        "content": "sdfsdfffff",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    },
                    {
                        "id": 150,
                        "task_id": 1039,
                        "task_log_id": 1954,
                        "content": "sa十多个第三个点顺",
                        "created_at": "2025-07-03T16:00:00.000Z",
                        "updated_at": "2025-07-03T16:00:00.000Z"
                    }
                ]
            },
            {
                "id": 1955,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:00:04",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1956,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:00:18",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 102,
                        "task_id": 1039,
                        "task_log_id": 1956,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1956/1039/1751515218264.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1957,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:01:30",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1958,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:01:40",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 103,
                        "task_id": 1039,
                        "task_log_id": 1958,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1958/1039/1751515300541.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1959,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:01:49",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 104,
                        "task_id": 1039,
                        "task_log_id": 1959,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1959/1039/1751515310001.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            },
            {
                "id": 1960,
                "task_id": 1039,
                "user_id": 80,
                "created_at": "2025-07-03 12:02:09",
                "action": "打标签",
                "is_delete": 0,
                "content": "自定义标签",
                "image": null,
                "extends": [
                    {
                        "id": 105,
                        "task_id": 1039,
                        "task_log_id": 1960,
                        "content": "",
                        "images": [
                            "http://192.168.2.222:5858/uploads/tag/1960/1039/1751515329170.jpg"
                        ],
                        "created_at": "2025-07-02T16:00:00.000Z",
                        "updated_at": "2025-07-02T16:00:00.000Z"
                    }
                ],
                "suspiciousTagCars": [],
                "suspiciousTagPersons": [],
                "suspiciousTagCustoms": []
            }
        ]
    }
];

function getFilesInDirectory(directoryPath) {
    if (!fs.existsSync(directoryPath)) {
        return [];
    }
    return fs.readdirSync(directoryPath);
}

const ocrdata = fs.readFileSync('./ocr.txt');
fs.writeFileSync('./ocr.jpg', Buffer.from(ocrdata.toString().replace(/^data:image\/\w+;base64,/, ''), 'base64'));
