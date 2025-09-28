const { default: axios } = require("axios");
const fs = require('fs');
const ExcelJS = require('exceljs');

function catchProductId(page, callback) {
    axios.get(`https://jinniuph.com/api/app2_product/getTodayProductMarketByPage?type=1&pageNumber=${page}`, {
        headers: {
            token: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3NTY5NTE0ODYsInVzZXJuYW1lIjoiOTM0NzQifQ.S9b7SLiQ2e8GC3v_UkoGhRO9mtWe_rvVt9RkZ1OwZec',
        }
    }).then(res => {
        let keepGoing = false;
        if (res.data.code === 'SUCCESS') {
            if (res.data.data.length > 0) {
                fs.appendFileSync(`./productId.json`, JSON.stringify(res.data.data, null, 2));
                keepGoing = true;
            } else {
                console.log('没有数据了');
            }
        } else {
            console.log(res.data);
        }

        callback(keepGoing);
    }).catch(err => {
        console.log(err);
    });
}

function startCatching() {
    let page = 1;
    function executeNext() {
        catchProductId(page, (keepGoing) => {
            if (keepGoing) {
                page++;

                setTimeout(executeNext, 1000);
            } else {
                console.log('执行完毕');
            }
        });
    }

    executeNext();
}

// startCatching();


const productIds = require('./productId.json');

async function catchProductPrice(productId, days) {
    return await axios.get(`https://jinniuph.com/api/app2_product/getMarketByDays?productId=${productId}&days=${days}`, {
        headers: {
            token: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3NTcyMTM0ODAsInVzZXJuYW1lIjoiOTM0NzQifQ.nMGEkpfSzVkp5hCccurOrcPHvW7TKXt-gzpGTUEZCQE',
        }
    }).then(res => {
        return res.data;
    }).catch(err => {
        console.log(err);
        return null;
    });
}

async function catchAllProductPrice() {
    const filename = './口粮行情价格数据.csv';
    const startCount = 0;

    if (!fs.existsSync(filename)) {
        const header = '产品名称,价格,日期,产品ID';
        fs.writeFileSync(filename, header + '\n');
    }

    const singleLimit = productIds.length;
    for (let i = startCount; i < productIds.length && i - startCount < singleLimit; i++) {
        const productId = productIds[i].product_id;
        const data = await catchProductPrice(productId, 180);
        if (data) {
            data.data.forEach(item => {
                fs.appendFileSync(filename, `${productIds[i].product_name},${item.price},${item.date},${productId}\n`);
            });
        }
        await new Promise(resolve => setTimeout(resolve, 10000));
    }
}

catchAllProductPrice();