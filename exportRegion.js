const mysql = require('mysql');
const md5 = require('md5');
const fs = require('fs');

const connection = mysql.createConnection({
    host: 'sh-cdb-f2qz8bqi.sql.tencentcdb.com',
    port: 63633,
    user: 'smart_eye_v2',
    password: 'JIAbainong1.',
    database: 'waybills'
});

connection.connect((err) => {
    console.log('mysql connect err:', err);
});

connection.query('SELECT id,pid,shortname,name,merger_name,level,pinyin,code FROM sys_region;', (err, rows) => {
    let sql = 'INSERT INTO `sys_region` \n' + 
    '(`id`, `pid`, `short_name`, `name`, `merge_name`, `level`, `pinyin`, `code`) \n' + 
    'VALUES \n';
    const getSql = (id, pid, short_name, name, merge_name, level, pinyin, code) => {
        return `(${id}, ${pid}, '${short_name}', '${name}', '${merge_name}', ${level}, '${pinyin}', '${code}'),\n`;
    };

    console.log('err:', err);
    rows.forEach(row => {
        sql += getSql(row.id, row.pid, row.shortname, row.name, row.merger_name, row.level, row.pinyin, row.code);
    });

    fs.writeFileSync('./region.sql', sql.slice(0, -2) + ';');
});