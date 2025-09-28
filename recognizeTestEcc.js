const md5 = require('md5');
const request = require('request');
const fs = require('fs');
const path = require('path');
const protobuf = require('protobufjs');
const crypto = require('crypto');

const x_key = "123456";
const x_timestamp = new Date().getTime()/1000;
const secret_key = "E7A2DYHIjZkxky0k3lVwHLHYZHw3GQwP8tYkWkKxiYf12sagIn7qtvAasxw4FltP";

// console.log("original sign:", [x_key, x_timestamp, secret_key].join(''));
// console.log("md5 sign:", md5([x_key, x_timestamp, secret_key].join('')).toUpperCase());

let root = new protobuf.Root();
root = root.loadSync("E:/code/smart-eye-server-v2-2/struct-pb/server.proto", {keepCase: true});

function protobufEncode(api, data) {
  const message = root.lookupType(`${api}`);
  const buffer = message.encode(data).finish();
  return buffer;
}

function protobufDecode(api, buffer) {
  // const message = root.lookupType(`${api}Response`);
  const message = root.lookupType(`${api}`);
  const data = message.decode(buffer);
  const customOptions = {
    longs: String,      // Long 类型转为字符串
    enums: String,      // 枚举转为字符串
    bytes: Buffer,       // bytes 保持为数组，不转 base64
    json: true
  };
  
  return message.toObject(data, customOptions);
}

function eccSign (data) {
  const privateKey = '-----BEGIN PRIVATE KEY-----\n' + 
    'MC4CAQAwBQYDK2VwBCIEICIm+GP3G7wYndtsWVaBI0b5YXTl35PirddhwAAhfVLp\n' +
    '-----END PRIVATE KEY-----';

  return crypto.sign(null, data, privateKey);
}

function getFeature(file, cb) {
    const data = imageToBase64(file).split(',')[1];
    // 请求目标URL
    const url = 'http://49.235.104.57:5000/api/v1/unified_detect';

    // 请求头
    const headers = {
      'Content-Type': 'application/json;charset=utf-8'
    };

    // 请求选项
    const options = {
      url: url,
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        image: data
      })
    };

    // 发送请求
    request(options, (error, response, body) => {
      if (error) {
        console.error('请求出错:', error);
        return;
      }
      
      // console.log('状态码:', response.statusCode);
      // console.log('响应头:', response.headers);
      // console.log('响应体:', body);
      
      // 如果响应是JSON格式，可以解析它
      try {
        // const parsedBody = JSON.stringify(body);
        // console.log('解析后的响应:', parsedBody);
        // console.log('解析后的响应:', body);
        if (response.statusCode === 200) {
          cb(JSON.parse(body));
        }
      } catch (e) {
        console.log('响应不是有效的JSON,', e);
      }
    });
}

/**
 * 将图片文件转换为 Base64 字符串
 * @param imagePath 图片的路径
 * @returns 返回 Base64 编码的字符串
 */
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


function report(recognize_result) {
  console.log(protobufEncode('OpenRecognizeNotifyRequest', recognize_result).toString('hex'));
  request.post({
    url: 'http://localhost:5858/api/open/recognizeNotify',
    // url: 'http://test.smart-eye-v2.jiabainong.cn:5858/api/open/recognizeNotify',
    headers: {
        'Content-Type': 'application/protobuf',
        'Accept': 'application/protobuf',
        'x-key': x_key,
        'x-timestamp': x_timestamp,
        'x-sign': eccSign(protobufEncode('OpenRecognizeNotifyRequest', recognize_result)).toString('base64'),
    },
    body: protobufEncode('OpenRecognizeNotifyRequest', recognize_result),
    encoding: null,
  }, (err, res, body) => {
      if (err) {
          console.log("error", err.message);
      } else {
          if (res.statusCode != 200) {
              // console.log("res:", res);
          } else {
              console.log("body:", body.toString());
              console.log(new Date().toISOString(), " report res:", JSON.stringify(protobufDecode('OpenRecognizeNotifyResponse', Buffer.from(body)), null, 2));
          }
      }
  });
}


function recognizeFace(recognize_result) {
    // const facePath = "e:/测试图片/jay.jpg";
    const facePath = "E:/code/smart-eye-server-v2/static/uploads/person/4007/1747279061560.jpg";
    const faceParams = {
        "task_id": 1038,
        "result": {
          faces: [],
        },
    };
    
    const carPath = 'E:/code/smart-eye-server-v2/static/uploads/recognize/2/HD732778/1742805652950.jpg';
    const carParams = {
        task_id: 1038,
        result: {
            cars: [
              {
                license_plate_number: 'HD732778',
                image: fs.readFileSync(carPath),
              }
            ],
        },
    };

    report(carParams);

    // faceParams.recognize_result = recognize_result;

    // getFeature(facePath, (data) => {
    //     // console.log(data.data);
        
    //     const face = data.data.face[0];
    //     faceParams.result.faces = [{
    //       feature:  face.feature,
    //       metadata: face.metadata,
    //       xyxy: face.xyxy,
    //       image: fs.readFileSync(facePath),
    //     }];
    //     report(faceParams);
    // }); 
}

// const result = {
//   "carplate": [],
//   "face": [
//     {
//       "feature": [
//         -0.7900266051292419,
//         -0.6274428367614746,
//         -0.403067409992218,
//         -1.2745287418365479,
//         0.23048725724220276,
//         1.0328295230865479,
//         -0.2924742102622986,
//         0.156373992562294,
//         0.5948402881622314,
//         0.5216215252876282,
//         1.8437494039535522,
//         0.7975906729698181,
//         0.11549869179725647,
//         -0.6276972889900208,
//         0.3344234824180603,
//         1.497981071472168,
//         -0.914734423160553,
//         0.6263717412948608,
//         -1.1026926040649414,
//         0.7165398001670837,
//         0.9939827919006348,
//         -1.3995609283447266,
//         -0.6261682510375977,
//         -1.9747285842895508,
//         0.805997371673584,
//         0.7688455581665039,
//         1.8545581102371216,
//         0.920828640460968,
//         -1.4986673593521118,
//         -0.5463029146194458,
//         0.3404269218444824,
//         0.4055538773536682,
//         0.6397895812988281,
//         -0.5039384961128235,
//         -0.32325634360313416,
//         1.06107759475708,
//         1.2852755784988403,
//         -0.1945277601480484,
//         1.8452436923980713,
//         0.8222360610961914,
//         0.27660128474235535,
//         -0.37911257147789,
//         -0.6695032119750977,
//         -0.2058814913034439,
//         -0.5605626702308655,
//         1.9739781618118286,
//         -0.6019800305366516,
//         0.8179928064346313,
//         -0.08208535611629486,
//         0.25771698355674744,
//         -0.33588504791259766,
//         -0.9973509907722473,
//         -0.14853209257125854,
//         0.6118741035461426,
//         1.4770169258117676,
//         -0.5839515924453735,
//         0.07756024599075317,
//         -0.873651921749115,
//         -0.11453983187675476,
//         -1.6799440383911133,
//         -1.4498052597045898,
//         -0.7592441439628601,
//         -0.6793850660324097,
//         0.06114520877599716,
//         1.3875399827957153,
//         0.1774735301733017,
//         0.5914579033851624,
//         -1.2255817651748657,
//         -0.7153098583221436,
//         0.6486824154853821,
//         -0.9840784668922424,
//         1.213773488998413,
//         -1.3667798042297363,
//         -0.04669772833585739,
//         1.7937228679656982,
//         -0.7564995288848877,
//         0.5357703566551208,
//         0.3182833790779114,
//         0.7811696529388428,
//         -0.41881927847862244,
//         0.5996488332748413,
//         -1.1332815885543823,
//         0.05782095342874527,
//         2.1896984577178955,
//         0.7460965514183044,
//         0.326011598110199,
//         -0.5592809319496155,
//         -0.5269445180892944,
//         0.37697717547416687,
//         0.029767511412501335,
//         1.5004823207855225,
//         -0.925679087638855,
//         -0.1841251254081726,
//         -0.17617341876029968,
//         0.7439636588096619,
//         1.0188977718353271,
//         -0.3232508897781372,
//         -0.924759566783905,
//         -0.12066648155450821,
//         -1.0805997848510742,
//         -0.043370530009269714,
//         1.8013018369674683,
//         1.3591831922531128,
//         -0.12037979066371918,
//         0.7356195449829102,
//         -0.04040542244911194,
//         0.7331594228744507,
//         -0.12401480972766876,
//         -0.8285287022590637,
//         1.114092469215393,
//         -0.7745665311813354,
//         0.2588101327419281,
//         -0.662937581539154,
//         1.622102975845337,
//         -0.8458350896835327,
//         -0.7967009544372559,
//         0.05349773168563843,
//         -1.2194430828094482,
//         -0.909604549407959,
//         -0.723385214805603,
//         0.04152051359415054,
//         0.3104992210865021,
//         -0.3644697070121765,
//         0.5009222030639648,
//         -0.3695545792579651,
//         -0.9078418016433716,
//         1.6159411668777466,
//         1.8924565315246582,
//         1.973349690437317,
//         1.1810873746871948,
//         0.5911983251571655,
//         0.6363739371299744,
//         -0.1788671612739563,
//         -0.22904714941978455,
//         -1.6003735065460205,
//         0.6083929538726807,
//         0.6480091214179993,
//         -0.28063684701919556,
//         0.4660910964012146,
//         -1.7466228008270264,
//         1.1507548093795776,
//         -0.9108138084411621,
//         -1.0453307628631592,
//         -0.5656540989875793,
//         0.40037086606025696,
//         0.6118888854980469,
//         0.8409267663955688,
//         -1.2740578651428223,
//         0.18886107206344604,
//         -0.3035312592983246,
//         -0.8373091816902161,
//         0.5980448126792908,
//         -0.19646060466766357,
//         0.27654337882995605,
//         0.698104977607727,
//         -0.5521511435508728,
//         0.7064008712768555,
//         0.2516101002693176,
//         0.40060651302337646,
//         -1.2772499322891235,
//         0.24244432151317596,
//         1.0470260381698608,
//         -0.4871181845664978,
//         -1.8230390548706055,
//         0.06543532013893127,
//         0.3505215346813202,
//         -0.28711357712745667,
//         1.3067405223846436,
//         1.7499933242797852,
//         -0.564423143863678,
//         0.3642076253890991,
//         -0.18815869092941284,
//         -0.5150600075721741,
//         0.9447031617164612,
//         -0.38950085639953613,
//         0.35065537691116333,
//         -2.2041218280792236,
//         0.17093738913536072,
//         -1.4102866649627686,
//         -0.19962294399738312,
//         -1.270817518234253,
//         -1.241106629371643,
//         -0.9788222908973694,
//         0.451043963432312,
//         0.639584481716156,
//         -0.6186468005180359,
//         2.3560101985931396,
//         0.673963189125061,
//         -1.7305635213851929,
//         0.9136508703231812,
//         0.06201799213886261,
//         -0.6210722327232361,
//         -0.7158918976783752,
//         0.26036059856414795,
//         -0.8235567808151245,
//         -0.137271910905838,
//         -0.23095068335533142,
//         1.107427716255188,
//         -0.11707961559295654,
//         -0.32371124625205994,
//         0.030831895768642426,
//         -1.112801432609558,
//         0.5352266430854797,
//         -0.8220348358154297,
//         -1.594329595565796,
//         -0.13265511393547058,
//         1.238093614578247,
//         -1.990774393081665,
//         -0.5580809116363525,
//         1.4274957180023193,
//         -1.0695323944091797,
//         -1.1868371963500977,
//         -1.4399904012680054,
//         -0.22937025129795074,
//         0.5255346298217773,
//         0.4315219223499298,
//         -0.27176615595817566,
//         0.5567793846130371,
//         1.0875613689422607,
//         -0.20415154099464417,
//         -1.3308916091918945,
//         0.46340492367744446,
//         1.0461872816085815,
//         1.6293984651565552,
//         -0.6297752261161804,
//         -0.8389734029769897,
//         -0.5759605765342712,
//         0.21940234303474426,
//         1.0334628820419312,
//         -0.11691288650035858,
//         0.16541297733783722,
//         0.9212701916694641,
//         1.1563464403152466,
//         1.2812360525131226,
//         1.4914947748184204,
//         0.6980770826339722,
//         0.3132370114326477,
//         -1.2120249271392822,
//         -1.2414988279342651,
//         1.3014814853668213,
//         0.2252160608768463,
//         -0.49720874428749084,
//         -2.2645270824432373,
//         -1.0609633922576904,
//         -0.6435403823852539,
//         2.137809991836548,
//         1.3276394605636597,
//         -1.6492538452148438,
//         -0.010935705155134201,
//         1.102461576461792,
//         -0.08818414062261581,
//         0.4424576759338379,
//         -1.0504322052001953,
//         -2.0249102115631104,
//         0.8041414618492126,
//         -0.5076875686645508,
//         0.3951750695705414,
//         -0.6878069043159485,
//         0.00219736248254776,
//         1.2417348623275757,
//         -0.3533245325088501,
//         -0.6573128700256348,
//         -0.548353910446167,
//         -0.16924557089805603,
//         -0.26089274883270264,
//         -0.5373783111572266,
//         -0.6189696192741394,
//         -2.468852996826172,
//         2.1820616722106934,
//         -0.48464876413345337,
//         -0.17487962543964386,
//         -1.6866815090179443,
//         -0.6320565342903137,
//         -0.6225979924201965,
//         -0.12220326066017151,
//         -1.0224934816360474,
//         -1.1056666374206543,
//         -0.6842014193534851,
//         0.22141413390636444,
//         0.9432278871536255,
//         1.472163438796997,
//         -0.0204648245126009,
//         -0.05475439876317978,
//         0.38551628589630127,
//         0.31133511662483215,
//         -0.6237543225288391,
//         -0.9585328102111816,
//         1.9957795143127441,
//         -0.5746798515319824,
//         0.7250121831893921,
//         0.31136083602905273,
//         0.07763619720935822,
//         0.03587812930345535,
//         -1.2930934429168701,
//         -0.6918859481811523,
//         -0.9371689558029175,
//         -0.8812073469161987,
//         -1.2745518684387207,
//         0.07387199252843857,
//         -0.524231493473053,
//         0.09659615159034729,
//         0.40392106771469116,
//         -0.09395453333854675,
//         -0.9593017101287842,
//         -0.8972804546356201,
//         -0.30821287631988525,
//         -0.04133535176515579,
//         0.6993998885154724,
//         -0.32562726736068726,
//         -1.932883381843567,
//         -2.2257492542266846,
//         -0.31898361444473267,
//         -0.2359108179807663,
//         0.18049946427345276,
//         -0.08498959988355637,
//         0.813036322593689,
//         -0.076179638504982,
//         -0.7117724418640137,
//         0.20513242483139038,
//         1.7737692594528198,
//         0.7320097088813782,
//         -0.0704307109117508,
//         0.6598866581916809,
//         -0.9454219341278076,
//         -1.31200110912323,
//         -0.458810955286026,
//         -0.24687559902668,
//         -0.1930917203426361,
//         -0.6840865612030029,
//         -1.4412431716918945,
//         0.44014400243759155,
//         0.9137122631072998,
//         0.6472651958465576,
//         0.1218971312046051,
//         -1.210620641708374,
//         -1.188854455947876,
//         0.712694525718689,
//         0.4934767186641693,
//         -0.5572065711021423,
//         0.1717011034488678,
//         0.3297046720981598,
//         -0.4854169189929962,
//         0.30754369497299194,
//         0.14453372359275818,
//         0.14473849534988403,
//         -0.12733061611652374,
//         1.3703196048736572,
//         -1.271632194519043,
//         0.12488196790218353,
//         -0.1657443642616272,
//         -0.029461760073900223,
//         0.05842267721891403,
//         -0.5930043458938599,
//         0.5441266298294067,
//         0.9528757333755493,
//         -0.2852895259857178,
//         -0.22596222162246704,
//         0.8101696372032166,
//         -0.9656863808631897,
//         1.8090574741363525,
//         -2.075427770614624,
//         4.086000919342041,
//         0.06577303260564804,
//         -0.7353860139846802,
//         1.716976523399353,
//         -0.7749844789505005,
//         -0.4150579869747162,
//         -0.20962432026863098,
//         -1.4257094860076904,
//         0.8252986669540405,
//         0.4874882698059082,
//         -0.020329944789409637,
//         -1.2662278413772583,
//         1.2005586624145508,
//         -0.4532119333744049,
//         0.17866875231266022,
//         -0.35707107186317444,
//         -1.9413440227508545,
//         -1.0983401536941528,
//         -1.6568090915679932,
//         1.2819104194641113,
//         0.17591331899166107,
//         -0.6992251873016357,
//         -2.731106758117676,
//         0.12101927399635315,
//         0.7226990461349487,
//         0.3615741729736328,
//         -1.4913525581359863,
//         0.31353771686553955,
//         0.2809303402900696,
//         0.12681680917739868,
//         0.2609211802482605,
//         0.47674256563186646,
//         1.5213942527770996,
//         0.5573323369026184,
//         -0.8931463956832886,
//         -1.75383722782135,
//         -1.3856538534164429,
//         0.3174416720867157,
//         0.30267956852912903,
//         0.4060910940170288,
//         0.9707218408584595,
//         -1.727020025253296,
//         0.006474040448665619,
//         -0.4202607274055481,
//         1.5623469352722168,
//         0.6067343950271606,
//         -0.5006969571113586,
//         -0.8982532024383545,
//         0.08481518924236298,
//         -0.4239969253540039,
//         -0.7175562977790833,
//         1.3277761936187744,
//         0.13791342079639435,
//         -0.7578400373458862,
//         0.9573864936828613,
//         -0.06271474063396454,
//         -0.19132938981056213,
//         -0.45326510071754456,
//         1.684497594833374,
//         -0.6315665245056152,
//         0.48880669474601746,
//         1.0500984191894531,
//         0.10827545076608658,
//         -0.11280819028615952,
//         1.0666183233261108,
//         -1.4189456701278687,
//         0.2810477018356323,
//         -0.8777247667312622,
//         0.07955916970968246,
//         1.8342204093933105,
//         -1.4890282154083252,
//         -1.6603227853775024,
//         0.034094199538230896,
//         -0.9587558507919312,
//         0.635582685470581,
//         0.2232072353363037,
//         2.280740261077881,
//         0.1609453558921814,
//         0.6777191162109375,
//         0.42612630128860474,
//         0.1093100905418396,
//         -0.7036285996437073,
//         -0.08588335663080215,
//         -0.06918330490589142,
//         -0.14155538380146027,
//         0.5547485947608948,
//         0.4906547963619232,
//         0.6749993562698364,
//         0.7846317887306213,
//         0.708169162273407,
//         -0.6524059772491455,
//         1.7578186988830566,
//         0.8716104626655579,
//         0.10505802929401398,
//         -1.5364036560058594,
//         -1.0000725984573364,
//         -1.889989972114563,
//         1.4027453660964966,
//         -1.003749132156372,
//         0.4223252534866333,
//         -0.09248794615268707,
//         0.013418387621641159,
//         -0.12543749809265137,
//         -0.6274644136428833,
//         0.15546748042106628,
//         -0.29453518986701965,
//         -0.5800837874412537,
//         -0.03230612725019455,
//         0.1719905138015747,
//         0.7182421088218689,
//         -1.7778126001358032,
//         -1.5607963800430298,
//         0.9575362205505371,
//         -0.10463035851716995,
//         -1.189942479133606,
//         0.4025891125202179,
//         0.777521550655365,
//         -0.2672872543334961,
//         -0.5872106552124023,
//         1.6178748607635498,
//         -0.09436800330877304,
//         -0.18998228013515472,
//         -1.2087982892990112,
//         -0.6307975053787231,
//         -1.2142378091812134,
//         0.6789571642875671,
//         0.25046005845069885,
//         0.38472774624824524,
//         -1.450258731842041,
//         -0.419049471616745,
//         1.9555447101593018,
//         0.3679642677307129,
//         -0.1641063392162323,
//         -0.008194521069526672,
//         -1.4766567945480347,
//         -0.4171336591243744,
//         -1.042038917541504,
//         0.3090643584728241,
//         -0.9793548583984375,
//         -0.6383188366889954,
//         1.310856580734253,
//         -0.43907469511032104,
//         -0.15697941184043884,
//         1.8784507513046265,
//         -2.0366179943084717,
//         1.2230585813522339,
//         -1.5668972730636597,
//         0.68928462266922,
//         0.11404614895582199,
//         0.3771728277206421,
//         0.9117307662963867
//       ],
//       "metadata": {
//         "capture_time": "2025-04-25T03:14:50.664398",
//         "device_id": "api_device_001",
//         "local_store_decision": "no",
//         "person_uuid": "b8c0e172-1bf3-4174-9bb3-1513d78221e1",
//         "pitch": -0.17522601783275604,
//         "roll": 0.031931981444358826,
//         "yaw": -4.616219997406006,
//         "quality_score": 0.8651757836341858
//       },
//       "xyxy": [
//         856,
//         887,
//         1679,
//         1969
//       ]
//     }
//   ]
// };
// recognizeFace(result.face[0]);

function numberArrayToBase64(numberArray) {
  const float32Array = new Float32Array(result.face[0].feature);

  // 转换为字节数组 (相当于 .tobytes())
  const buffer = float32Array.buffer;

  // 将 ArrayBuffer 转换为 Uint8Array 用于 base64 编码
  const bytes = new Uint8Array(buffer);

  // 转换为 base64 字符串
  const base64String = Buffer.from(buffer).toString('base64');

  const base64String2 = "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";

  console.log(base64String);

  console.log(base64String === base64String2);
}

recognizeFace();

// fs.writeFileSync("business.txt", imageToBase64("e:/测试图片/businessLicense.jpg"));
// fs.writeFileSync("tobacco.txt", imageToBase64("e:/测试图片/宏舆便利店-烟草证.jpg"));

// fs.writeFileSync("business.jpg", Buffer.from(imageToBase64("e:/测试图片/businessLicense.jpg").replace(/^data:image\/\w+;base64,/, ''), 'base64'));


// console.log(fs.readFileSync('E:/code/smart-eye-server-v2/static/uploads/person/4007/1747279061560.jpg').toString('base64'));
// console.log(imageToBase64('E:/code/smart-eye-server-v2/static/uploads/person/4007/1747279061560.jpg'));

// const protoBuf = fs.readFileSync('E:/code/smart-eye-server-v2/open-recognizeNotify.bin');
// const data = protobufDecode('OpenRecognizeNotify', protoBuf);

// console.log(data.result.faces[0].image);

// fs.writeFileSync('./test_original.jpg', data.result.faces[0].image);

// fs.writeFileSync('./test_decode.jpg', Buffer.from(data.result.faces[0].image, 'base64'));

module.exports = {
  protobufEncode,
  protobufDecode,
  imageToBase64,
  report,
  recognizeFace
};