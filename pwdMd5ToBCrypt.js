const mysql = require('mysql');
const md5 = require('md5');
const bcrypt = require('bcryptjs');

const connection = mysql.createConnection({
    // host: 'sh-cdb-m8sgd4xa.sql.tencentcdb.com',
    host: 'localhost',
    port: 3306,
    user: 'toolkit_user',
    password: 'JIAbainong1.',
    database: 'toolkit'
});

connection.connect();

// connection.query('SELECT * FROM sys_user', (err, rows) => {
//     rows.forEach(row => {
//         bcrypt.hash('Jbn@888888', 12, (err, hash) => {
//             console.log(hash.length);
//             connection.query('UPDATE sys_user SET password = ? WHERE id = ?', [hash, row.id], (err, result) => {
//                 console.log(err);
//             });
//         });
//     });
// });

bcrypt.hash('Jbn@Md2025toolkit', 12, (err, hash) => {
    if (!err) {
        console.log(`insert user (username, password, real_name, sale_manager, administration, type, status, is_delete, created_at, updated_at) 
            values ('admin', '${hash}', '系统管理员', '', '迦百农', 0, 0, 0, '2025-09-25 18:11:50', '2025-09-25 18:11:50')`);
    }
});
