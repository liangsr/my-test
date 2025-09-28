import lodash from 'lodash';
import moment from 'moment';


interface Tree {
    value: any;
    children: Tree[];
    rows: number;
}

const tree: Tree = {
    value: '',
    children: [],
    rows: 0,
};

function handleTree(data: any, fieldArray: string[], level: number, levelRows: any[], lastIndex: number = -1) {
    if (level >= 3) {
        return [];
    }

    let value = lodash.get(data, fieldArray[0]);
    if (fieldArray[0].includes('time') || fieldArray[0].includes('_at')) {
        if (value) {
            value = moment(value).format('YYYY-MM-DD HH:mm:ss');
        } else {
            value = '';
        }
    }

    let values: any[] = [];
    if (lodash.isArray(value)) {
        if (lodash.isEmpty(value)) {
            values.push('');
            if (level == 0) {
                levelRows[level] = levelRows[level] || 0;
                levelRows[level] = '';
            } else if (level == 1) {
                levelRows[level] = levelRows[level] || [];
                levelRows[level].push('');
            } else if (level == 2) {
                levelRows[level] = levelRows[level] || [];
                levelRows[level][lastIndex] = levelRows[level][lastIndex] || [];
                levelRows[level][lastIndex].push('');
            }
        } else {
            for (let i = 0; i < value.length; i++) {
                const subValues = handleTree(value[i], fieldArray.slice(1), level, levelRows, lastIndex < 0 ? i : lastIndex);
                values = values.concat(subValues);
            }
        }
    } else if (lodash.isObject(value)) {
        const subValues = handleTree(value, fieldArray.slice(1), level, levelRows);
        values = values.concat(subValues);
    } else {
        values.push(value);
        if (level == 0) {
            levelRows[level] = levelRows[level] || 0;
            levelRows[level] = value;
        } else if (level == 1) {
            levelRows[level] = levelRows[level] || [];
            levelRows[level].push(value);
        } else if (level == 2) {
            levelRows[level] = levelRows[level] || [];
            levelRows[level][lastIndex] = levelRows[level][lastIndex] || [];
            levelRows[level][lastIndex].push(value);
        }
    }

    return values;
}

const Rows: any = {};
const valueMap: any = {};
const data = {
	"task_id": 570,
	"task_name": "0715",
	"task_type_id": 3,
	"retailer_id": 1,
	"warning_id": null,
	"release_time": "2025-07-15T06:32:39.000Z",
	"updator_time": "2025-07-15T08:10:33.000Z",
	"deadline": "2025-07-18T15:59:59.000Z",
	"complete_time": null,
	"task_status": 2,
	"must_check_finished": 1,
	"creator_id": 95,
	"creator_name": "卢汉晔",
	"remark": "",
	"updator_id": 95,
	"updator_name": null,
	"is_delete": 0,
	"is_close": 0,
	"is_happened": 2,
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
		"credit_classify": "关注户",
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
		"classify": 1,
		"longitude": 0,
		"latitude": 0,
		"location": {
			"x": 0,
			"y": 0
		},
		"remark": [],
		"store_sign_photo": null,
		"business_license_photo": null,
		"tobacco_license_photo": "http://192.168.2.222:5858/images/retailer/1/tobaccoLicense/1750654299229.jpg",
		"last_visit_time": "2025-07-17 19:52:05",
		"last_visit_abnormal": 0,
		"is_delete": 0,
		"extend": "{\"credit_classify_changed\":true}",
		"created_at": "2025-07-18 13:54:52",
		"updated_at": "2025-07-18 13:54:52",
		"retailer_id": 1,
		"store_name": "厦门市同安区鑫全天贰拾肆便利店(个体工商户)"
	},
	"userTasks": [
		{
			"user_task_id": 570,
			"user_id": 95,
			"retailer_id": 1,
			"task_id": 570,
			"task_status": 2,
			"create_time": "2025-07-15 14:32:39",
			"last_feedback_time": "2025-07-16 10:11:00",
			"complete_time": null,
			"consume_time": null,
			"is_abnormal": 0
		}
	],
	"taskAbnormals": [
		{
			"id": 2976,
			"task_id": 570,
			"abnormal_type": 1,
			"create_time": "2025-07-15 15:30:27",
			"update_time": "2025-07-15 15:36:21"
		},
		{
			"id": 2975,
			"task_id": 570,
			"abnormal_type": 2,
			"create_time": "2025-07-15 15:25:54",
			"update_time": "2025-07-15 15:34:27"
		},
		{
			"id": 2987,
			"task_id": 570,
			"abnormal_type": 6,
			"create_time": "2025-07-16 00:00:00",
			"update_time": "2025-07-18 00:00:00"
		},
		{
			"id": 2988,
			"task_id": 570,
			"abnormal_type": 7,
			"create_time": "2025-07-16 00:00:00",
			"update_time": "2025-07-18 00:00:00"
		}
	],
	"logs": [
		{
			"id": 1132,
			"task_id": 570,
			"user_id": 95,
			"created_at": "2025-07-15 16:12:45",
			"action": "打标签",
			"is_delete": 0,
			"content": "可疑车辆标签",
			"image": null,
			"extends": [
				{
					"id": 13,
					"task_id": 570,
					"task_log_id": 1132,
					"content": "12345678901234556789012345678901234567890123456789",
					"images": [
						"http://192.168.2.222:5858/images/tag/570/1132/1752580025413.jpg",
						"http://192.168.2.222:5858/images/tag/570/1132/1752580025507.jpg",
						"http://192.168.2.222:5858/images/tag/570/1132/1752580025608.jpg",
						"http://192.168.2.222:5858/images/tag/570/1132/1752580025662.jpg"
					],
					"created_at": "2025-07-15T11:43:53.000Z",
					"updated_at": "2025-07-15T13:10:57.000Z"
				},
				{
					"id": 14,
					"task_id": 570,
					"task_log_id": 1132,
					"content": null,
					"images": [],
					"created_at": "2025-07-15T11:43:53.000Z",
					"updated_at": "2025-07-15T13:10:57.000Z"
				}
			],
			"suspiciousTagPersons": [
				{
					"id": 10,
					"task_id": 570,
					"task_log_id": 1132,
					"name": "1",
					"id_number": null,
					"contact_number": null,
					"case": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"is_permittee": 0,
					"created_at": "2025-07-15T11:22:06.000Z",
					"updated_at": "2025-07-15T13:10:57.000Z"
				}
			],
			"suspiciousTagCars": [
				{
					"id": 8,
					"task_id": 570,
					"task_log_id": 1132,
					"license_plate_number": "111111",
					"color": null,
					"style": null,
					"district": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"task_ids": null,
					"created_at": "2025-07-15T09:18:55.000Z",
					"updated_at": "2025-07-15T13:10:57.000Z"
				}
			],
			"suspiciousTagCustoms": [],
			"user": {
				"id": 95,
				"username": "luhanye",
				"password": "bee1a2b40aa13e4aa62dba3ffdd7f976",
				"truename": "卢汉晔",
				"avatar": "/images/user/95/avatar/1747279865889.jpg",
				"org_id": 13,
				"phone": "13876404822",
				"email": "",
				"status": "0",
				"create_time": "2025-03-27T03:59:33.000Z",
				"update_time": "2025-07-15T06:58:23.000Z",
				"del_flag": 0,
				"registration_id": "13065ffa4f30d433998"
			}
		},
		{
			"id": 1138,
			"task_id": 570,
			"user_id": 95,
			"created_at": "2025-07-15 16:54:56",
			"action": "打标签",
			"is_delete": 0,
			"content": "可疑车辆标签",
			"image": null,
			"extends": [],
			"suspiciousTagPersons": [],
			"suspiciousTagCars": [
				{
					"id": 7,
					"task_id": 570,
					"task_log_id": 1138,
					"license_plate_number": "111111",
					"color": null,
					"style": null,
					"district": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"task_ids": null,
					"created_at": "2025-07-15T08:56:19.000Z",
					"updated_at": "2025-07-15T13:11:22.000Z"
				}
			],
			"suspiciousTagCustoms": [],
			"user": {
				"id": 95,
				"username": "luhanye",
				"password": "bee1a2b40aa13e4aa62dba3ffdd7f976",
				"truename": "卢汉晔",
				"avatar": "/images/user/95/avatar/1747279865889.jpg",
				"org_id": 13,
				"phone": "13876404822",
				"email": "",
				"status": "0",
				"create_time": "2025-03-27T03:59:33.000Z",
				"update_time": "2025-07-15T06:58:23.000Z",
				"del_flag": 0,
				"registration_id": "13065ffa4f30d433998"
			}
		},
		{
			"id": 1140,
			"task_id": 570,
			"user_id": 95,
			"created_at": "2025-07-15 19:59:40",
			"action": "打标签",
			"is_delete": 0,
			"content": "可疑车辆标签",
			"image": null,
			"extends": [
				{
					"id": 20,
					"task_id": 570,
					"task_log_id": 1140,
					"content": null,
					"images": [
						"http://192.168.2.222:5858/images/tag/570/1140/1752633227972.jpg"
					],
					"created_at": "2025-07-16T02:33:47.000Z",
					"updated_at": "2025-07-16T02:33:47.000Z"
				}
			],
			"suspiciousTagPersons": [],
			"suspiciousTagCars": [
				{
					"id": 11,
					"task_id": 570,
					"task_log_id": 1140,
					"license_plate_number": "456",
					"color": null,
					"style": null,
					"district": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"task_ids": null,
					"created_at": "2025-07-16T02:33:24.000Z",
					"updated_at": "2025-07-16T02:33:47.000Z"
				},
				{
					"id": 12,
					"task_id": 570,
					"task_log_id": 1140,
					"license_plate_number": "45",
					"color": null,
					"style": null,
					"district": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"task_ids": null,
					"created_at": "2025-07-16T02:33:24.000Z",
					"updated_at": "2025-07-16T02:33:47.000Z"
				},
				{
					"id": 13,
					"task_id": 570,
					"task_log_id": 1140,
					"license_plate_number": "5",
					"color": null,
					"style": null,
					"district": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"task_ids": null,
					"created_at": "2025-07-16T02:33:24.000Z",
					"updated_at": "2025-07-16T02:33:47.000Z"
				}
			],
			"suspiciousTagCustoms": [],
			"user": {
				"id": 95,
				"username": "luhanye",
				"password": "bee1a2b40aa13e4aa62dba3ffdd7f976",
				"truename": "卢汉晔",
				"avatar": "/images/user/95/avatar/1747279865889.jpg",
				"org_id": 13,
				"phone": "13876404822",
				"email": "",
				"status": "0",
				"create_time": "2025-03-27T03:59:33.000Z",
				"update_time": "2025-07-15T06:58:23.000Z",
				"del_flag": 0,
				"registration_id": "13065ffa4f30d433998"
			}
		},
		{
			"id": 1141,
			"task_id": 570,
			"user_id": 95,
			"created_at": "2025-07-15 19:59:51",
			"action": "打标签",
			"is_delete": 0,
			"content": "可疑车辆标签",
			"image": null,
			"extends": [
				{
					"id": 17,
					"task_id": 570,
					"task_log_id": 1141,
					"content": null,
					"images": [
						"http://192.168.2.222:5858/images/tag/570/1141/1752581032077.jpg"
					],
					"created_at": "2025-07-15T12:03:52.000Z",
					"updated_at": "2025-07-16T02:35:53.000Z"
				}
			],
			"suspiciousTagPersons": [
				{
					"id": 12,
					"task_id": 570,
					"task_log_id": 1141,
					"name": null,
					"id_number": null,
					"contact_number": null,
					"case": null,
					"retailer_id": 1,
					"retailer_name": "厦门市同安区鑫全天贰拾肆便利店(个体工商户)",
					"license_number": "350212109561",
					"is_permittee": 0,
					"created_at": "2025-07-16T02:35:53.000Z",
					"updated_at": "2025-07-16T02:35:53.000Z"
				}
			],
			"suspiciousTagCars": [
				{
					"id": 9,
					"task_id": 570,
					"task_log_id": 1141,
					"license_plate_number": "1",
					"color": null,
					"style": null,
					"district": null,
					"retailer_id": null,
					"retailer_name": null,
					"license_number": null,
					"task_ids": null,
					"created_at": "2025-07-15T12:00:31.000Z",
					"updated_at": "2025-07-16T02:35:53.000Z"
				}
			],
			"suspiciousTagCustoms": [],
			"user": {
				"id": 95,
				"username": "luhanye",
				"password": "bee1a2b40aa13e4aa62dba3ffdd7f976",
				"truename": "卢汉晔",
				"avatar": "/images/user/95/avatar/1747279865889.jpg",
				"org_id": 13,
				"phone": "13876404822",
				"email": "",
				"status": "0",
				"create_time": "2025-03-27T03:59:33.000Z",
				"update_time": "2025-07-15T06:58:23.000Z",
				"del_flag": 0,
				"registration_id": "13065ffa4f30d433998"
			}
		}
	],
	"taskType": {
		"id": 3,
		"name": "走访",
		"type": 3,
		"creator_id": 1,
		"create_time": "2024-06-05 15:19:17"
	}
};
const fields = [
	{
		"name": "时间",
		"field": "logs.created_at",
		"notMerge": false,
		"level": 2
	},
	{
		"name": "操作人",
		"field": "logs.user.truename",
		"notMerge": false,
		"level": 2
	},
	{
		"name": "内容",
		"field": "logs.content",
		"notMerge": false,
		"level": 2
	},
	{
		"name": "车牌号",
		"field": "logs.suspiciousTagCars.license_plate_number",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "车辆颜色",
		"field": "logs.suspiciousTagCars.color",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "车辆款式",
		"field": "logs.suspiciousTagCars.style",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "车牌区域",
		"field": "logs.suspiciousTagCars.district",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "关联零售户",
		"field": "logs.suspiciousTagCars.retailer_name",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "许可证号",
		"field": "logs.suspiciousTagCars.license_number",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "姓名",
		"field": "logs.suspiciousTagPersons.name",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "身份证",
		"field": "logs.suspiciousTagPersons.id_number",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "手机号",
		"field": "logs.suspiciousTagPersons.contact_number",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "关联案件",
		"field": "logs.suspiciousTagPersons.case",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "关联零售户",
		"field": "logs.suspiciousTagPersons.retailer_name",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "许可证号",
		"field": "logs.suspiciousTagPersons.license_number",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "文字",
		"field": "logs.extends.content",
		"notMerge": true,
		"level": 3
	},
	{
		"name": "任务编号",
		"field": "task_id",
		"notMerge": false,
		"level": 1
	},
	{
		"name": "任务名称",
		"field": "task_name",
		"notMerge": false,
		"level": 1
	},
	{
		"name": "目标零售户",
		"field": "retailer.name",
		"notMerge": false,
		"level": 1
	}
];

lodash.forEach(fields, (field) => {
    const levelRows: any[] = [];
    const values = handleTree(data, field.field.split('.'), field.level - 1, levelRows);
    Rows[field.field] = levelRows;
    valueMap[field.field] = values;
});
// console.log(JSON.stringify(Rows));
// console.log(valueMap);

const mergeRows: any[] = [];

const maxLevel = 3;
console.log('Rows:', Rows);
for (let i = maxLevel - 1; i >= 0; i--) {
    lodash.forEach(Rows, (row, index1) => {
        if (!row[i]) {
            return;
        }

        // lodash.forEach(row[i], (value, index2) => {
        //     // console.log('value', value, ', index2', index2);
        //     const len = lodash.isArray(value) ? value.length : 1;
        //     mergeRows[i - 1] = mergeRows[i - 1] || [];
        //     mergeRows[i - 1][index2] = mergeRows[i - 1][index2] || 0;
        //     if (len > mergeRows[i - 1][index2]) {
        //         mergeRows[i - 1][index2] = len;
        //     }
        //     if (1 === i) {
        //         const len = row[i + 1].length;;
        //         mergeRows[i - 1] = mergeRows[i - 1] || [];
        //         mergeRows[i - 1][0] = mergeRows[i - 1][0] || 0;
        //         if (len > mergeRows[i - 1][0]) {
        //             mergeRows[i - 1][0] = len;
        //         }
        //     }
        // });
        lodash.forEach(row[i], (value, index2) => {
            if (maxLevel - 1 === i) {
                console.log('value', value, ', value.length', value.length);
                mergeRows[i] = mergeRows[i] || [];
                const len = lodash.isArray(value) ? value.length : 1;
                mergeRows[i][index2] = mergeRows[i][index2] || [];
                if (len > mergeRows[i][index2].length) {
                    mergeRows[i][index2] = new Array(len).fill(1);
                }
            } else {
                if (i === 0) {
                    mergeRows[i] = mergeRows[i] || [];
                    mergeRows[0] = lodash.sum(mergeRows[i + 1]);
                } else {
                    mergeRows[i] = mergeRows[i] || [];
                    mergeRows[i][index2] = lodash.sum(mergeRows[i + 1][index2]);
                }
            }
        });
    });
}

// mergeRows[0] = [lodash.sum(mergeRows[1])];

console.log(mergeRows);
