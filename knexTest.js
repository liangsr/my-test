const knex = require('knex');

const connection = knex({
    client: 'mysql',
    pool: {
        min: 0,
        max: 10,
    },
    connection: {
        host: "localhost",
        port: 3306,
        user: "smart_eye_v2",
        password: "JIAbainong1.",
        database: "smart-eye-v2",
        charset: "utf8",
        multipleStatements: true,
    },
    debug: true,
});

connection("sys_person")
.insert({uuid: "bddbbb99-1f43-11f0-9576-c87f540ab40b", tag_list: "1,2,3"})
.onConflict("uuid")
.merge()
.then((res) => {console.log(res)});