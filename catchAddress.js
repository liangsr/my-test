const request = require("request");
const fs = require("fs");

request.get(encodeURI("http://zabm.fjadd.com/weixin/zhfw/xxcx_cs.jsp?operid=ovT0guJ4bl3cyfujDkLERrQAI8A0&ss_qx=350212&sunitname=福建省厦门市同安区西柯街道东头埔溪路9号101室"), (err, res, body) => {
    console.log(body.toString());
    const match = body.toString().match(/href="javascript:show_pic\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\);"\s*/);
    console.log(match[1], match[2]);
    request.get(`http://zabm.fjadd.com/weixin/zhfw/house_fwxx.jsp?operid=ovT0guJ4bl3cyfujDkLERrQAI8A0&systemid=${match[2]}`, (err, res, body) => {
        if (err) {
            console.log(err);
        } else {
            fs.writeFileSync("body.html", body.toString());
            console.log((body.toString().match(/mapxy\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/)));
        }
    });
});

// const body = fs.readFileSync("body.html", "utf-8");
// const match = body.match(/mapxy\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/);
// if (match) {
//     console.log(match[1], match[2], match[3]);
// } else {
//     console.log("No match found");
// }

// const body1 = fs.readFileSync("body1.html", "utf-8");
// const match1 = body1.match(/href="javascript:show_pic\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\);"\s*/);
// if (match1) {
//     console.log(match1[1], match1[2]);
// } else {
//     console.log("No match found");
// }