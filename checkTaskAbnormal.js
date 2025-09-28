const axios = require('axios');
const fs = require('fs');
const path = require('path');

const retailerId = 1013;
async function login() {
    const res = await axios.post('http://localhost:5858/api/auth/login', {
        "username": "lsr",
        "password": "3HBGkJDZwLJ91n69yPGZgQ==",
        "platform": "MOBILE_APP"
    }, {
        headers: {
            'Content-Type': 'application/json',
            'X-Key': 'THEifuxDs7UxWdwl'
        },
    });

    console.log('login res: ', res.data);

    return res.data;
}

async function createPlanTask(userId, token) {
    const res = await axios.post('http://localhost:5858/api/task/add', {
        retailer_ids: [retailerId],
        task_name: `lsr_plan_test_${retailerId}`,
        task_type_id: 3,
        dispatch_user_list: [userId],
        deadline: '2025-08-28 23:59:59',
        source_type: 1, 
    }, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    console.log('createPlanTask res: ', res.data);

    return res.data;
}

async function createRandomTask(userId, token, id) {
    const res = await axios.post('http://localhost:5858/api/task/add', {
        retailer_ids: [retailerId],
        task_name: `lsr_random_test_${retailerId}_${id}`,
        task_type_id: 3,
        dispatch_user_list: [userId],
        deadline: '2025-08-26 23:59:59',
        source_type: 2,
    }, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    return res.data;
}

async function taskInformation(taskId, token) {
    const res = await axios.get(`http://localhost:5858/api/task/taskInfo?task_id=${taskId}`, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    console.log('taskInformation res: ', res.data);

    return res.data;
}

async function finishTask(userTaskId, token) {
    const res = await axios.get(`http://localhost:5858/api/task/complete?user_task_id=${userTaskId}`, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    console.log('finishTask res: ', res.data);

    return res.data;
}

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

async function uploadTaskImage(checkItemId, token) {
    const res = await axios.post(`http://localhost:5858/api/recognize/checkImageUpload`, {
        id: checkItemId,
        base64_image: imageToBase64('E:/测试图片/jay.jpg'),
    }, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    return res.data;
}

async function searchUserTask(userId, keyword, token) {
    const res = await axios.get(`http://localhost:5858/api/userTask/retrieve?page=1&size=10&keyword=${keyword}&start_time=2025-08-26 00:00:00&end_time=2025-08-26 23:59:59`, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    return res.data;
}

async function searchTask(userId, keyword, token) {
    const res = await axios.get(`http://localhost:5858/api/task/retrieve?page=1&size=10&keyword=${keyword}`, {
        headers: {
            'Content-Type': 'application/json',
            'x-sys-token': token,
        },
    });

    return res.data;
}

async function checkTaskAbnormal(userId, token, id) {
    let errno, errmsg, data;
    ({errno, errmsg, data} = await searchTask(userId, `lsr_plan_test_${retailerId}`, token));
    if (errno !== 0) {
        console.log('searchTask errMsg: ', errmsg);
        return false;
    }
    const taskInfo = data.data[0];
    if (taskInfo.abnormal_type.length > 0) {
        console.log('task already has abnormal');
        return true;
    }

    if (data.length > 0) {
        console.log('task already exists');
        return false;
    }

    ({errno, errmsg, data} = await createRandomTask(userId, token, id));
    if (errno !== 0) {
        console.log('createRandomTask errMsg: ', errmsg);
        return false;
    }

    console.log('createRandomTask data: ', data);

    const taskId = data[0];
    ({errno, errmsg, data} = await taskInformation(taskId, token));
    if (errno !== 0) {
        console.log('taskInfo errMsg: ', errmsg);
        return false;
    }

    const uploadCheckItemIds = [6, 46, 4, 47];
    const checkItems = data.task_checkItem;
    for (const checkItem of checkItems) {
        if (!uploadCheckItemIds.includes(checkItem.check_item_id)) {
            continue;
        }

        ({errno, errmsg, data} =  await uploadTaskImage(checkItem.id, token));
        if (errno !== 0) {
            console.log('uploadTaskImage errMsg: ', errmsg);
            return;
        }
    }

    ({errno, errmsg, data} = await searchUserTask(userId, `lsr_random_test_${retailerId}_${id}`, token));
    if (errno !== 0) {
        console.log('searchUserTask errMsg: ', errmsg);
        return;
    }

    console.log('searchUserTask data: ', data);
    
    ({errno, errmsg, data} = await finishTask(data.data[0].user_task_id, token));
    if (errno !== 0) {
        console.log('finishTask errMsg: ', errmsg);
        return;
    }
}

async function loopCheckTaskAbnormal(userId, token, i) {
    const result = await checkTaskAbnormal(userId, token, i);
    if (!result) {
        setTimeout(() => {
            loopCheckTaskAbnormal(userId, token, ++i);
        }, 5000);
    }
}

async function test() {
    let errno, errmsg, data;
    ({errno, errmsg, data} = await login());
    if (errno !== 0) {
        console.log('login errMsg: ', errmsg);
        return;
    }

    const token = data.token;
    const userId = data.userInfo.id;

    let i = 1;
    ({errno, errmsg, data} = await createPlanTask(userId, token));
    if (errno !== 0) {
        console.log('createPlanTask errMsg: ', errmsg);
        return;
    }

    console.log('createPlanTask data: ', data);

    const taskId = data[0];
    ({errno, errmsg, data} = await taskInformation(taskId, token));
    if (errno !== 0) {
        console.log('taskInfo errMsg: ', errmsg);
        return;
    }

    const uploadCheckItemIds = [6, 46, 4, 47];
    const checkItems = data.task_checkItem;
    for (const checkItem of checkItems) {
        if (!uploadCheckItemIds.includes(checkItem.check_item_id)) {
            continue;
        }

        ({errno, errmsg, data} =  await uploadTaskImage(checkItem.id, token));
        if (errno !== 0) {
            console.log('uploadTaskImage errMsg: ', errmsg);
            return;
        }
    }

    loopCheckTaskAbnormal(userId, token, i);
}

test();