const ExcelJS = require('exceljs');

// 示例数据
const data = [
    {
        index: 1,
        time: "2025/6/16 16:58",
        operator: "张三",
        content: "识别到可疑车辆",
        plateNumber: "闽D123456",
        vehicleColor: "白色",
        vehicleStyle: "SUV",
        plateRegion: "同安区",
        retailStore: "厦门市同安区忠富发副食品商店",
        licenseNumber1: "123456",
        name: "李四",
        idCard: "350XXXXXXXXXXXX1234",
        phone: "186XXXXXXXX",
        relatedCase: "无",
        relatedStore: "厦门市同安区忠富发副食品商店",
        licenseNumber2: "123456",
        text: "这是文字信息",
        taskId: "RW202506161652001",
        taskName: "0616随机走访",
        targetRetailer: "厦门市同安区忠富发副食品商店"
    }
];

async function exportSuspiciousVehicleTags(data) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('可疑车辆标签');

    // 设置列宽
    const columns = [
        { width: 8 },      // A - 序号
        { width: 20 },     // B - 时间
        { width: 10 },     // C - 操作人
        { width: 20 },     // D - 内容
        { width: 12 },     // E - 车牌号
        { width: 10 },     // F - 车辆颜色
        { width: 10 },     // G - 车辆款式
        { width: 10 },     // H - 车牌区域
        { width: 30 },     // I - 零售店
        { width: 12 },     // J - 许可证号
        { width: 10 },     // K - 姓名
        { width: 18 },     // L - 身份证
        { width: 12 },     // M - 手机号
        { width: 22 },     // N - 关联案件
        { width: 30 },     // O - 关联零售店
        { width: 12 },     // P - 许可证号
        { width: 12 },     // Q - 文字
        { width: 20 },     // R - 任务编号
        { width: 20 },     // S - 任务名称
        { width: 30 }      // T - 目标零售户
    ];
    worksheet.columns = columns;

    // 设置标题
    const headers1 = [
        { text: '序号' },           // A1
        { text: '时间' },           // B1
        { text: '操作人' },         // C1
        { text: '内容' },           // D1
        { text: '车辆信息' },       // E1
        { text: '车辆信息' },       // F1
        { text: '车辆信息' },       // G1
        { text: '车辆信息' },       // H1
        { text: '车辆信息' },       // I1
        { text: '车辆信息' },       // J1
        { text: '人员信息' },       // K1
        { text: '人员信息' },       // L1
        { text: '人员信息' },       // M1
        { text: '人员信息' },       // N1
        { text: '人员信息' },       // O1
        { text: '人员信息' },       // P1
        { text: '文字' },           // Q1
        { text: '任务编号' },       // R1
        { text: '任务名称' },       // S1
        { text: '目标零售户' }      // T1
    ];

    const headers2 = [
        { text: '序号' },           // A2
        { text: '时间' },           // B2
        { text: '操作人' },         // C2
        { text: '内容' },           // D2
        { text: '车牌号' },         // E2
        { text: '车辆颜色' },       // F2
        { text: '车辆款式' },       // G2
        { text: '车牌区域' },       // H2
        { text: '零售店' },         // I2
        { text: '许可证号' },       // J2
        { text: '姓名' },           // K2
        { text: '身份证' },         // L2
        { text: '手机号' },         // M2
        { text: '关联案件' },       // N2
        { text: '关联零售店' },     // O2
        { text: '许可证号' },       // P2
        { text: '文字' },           // Q2
        { text: '任务编号' },       // R2
        { text: '任务名称' },       // S2
        { text: '目标零售户' }      // T2
    ];

    // 设置第一行
    const row1 = worksheet.getRow(1);
    headers1.forEach((header, i) => {
        const cell = row1.getCell(i + 1);
        cell.value = header.text;
        cell.font = {
            name: '宋体',
            size: 11,
            bold: true
        };

        // 设置背景色
        if (i <= 3 || i >= 16) {
            // 序号、时间、操作人、内容、任务相关列
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { theme: 7, tint: 0.8 },
                bgColor: { indexed: 64 }
            };
        } else {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { theme: 2 },
                bgColor: { indexed: 64 }
            };
        }

        // 设置边框
        cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };

        // 设置对齐方式
        cell.alignment = {
            vertical: 'middle',
            horizontal: 'center'
        };
    });

    // 设置第二行
    const row2 = worksheet.getRow(2);
    headers2.forEach((header, i) => {
        const cell = row2.getCell(i + 1);
        cell.value = header.text;
        cell.font = {
            name: '宋体',
            size: 11,
            bold: true
        };

        // 设置背景色
        if (i <= 3 || i >= 16) {
            // 序号、时间、操作人、内容、任务相关列
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { theme: 7, tint: 0.8 },
                bgColor: { indexed: 64 }
            };
        } else {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { theme: 2 },
                bgColor: { indexed: 64 }
            };
        }

        // 设置边框
        cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };

        // 设置对齐方式
        cell.alignment = {
            vertical: 'middle',
            horizontal: 'center'
        };
    });

    // 合并单元格
    worksheet.mergeCells('A1:A2');    // 序号
    worksheet.mergeCells('B1:B2');    // 时间
    worksheet.mergeCells('C1:C2');    // 操作人
    worksheet.mergeCells('D1:D2');    // 内容
    worksheet.mergeCells('E1:J1');    // 车辆信息
    worksheet.mergeCells('K1:P1');    // 人员信息
    worksheet.mergeCells('Q1:Q2');    // 文字
    worksheet.mergeCells('R1:R2');    // 任务编号
    worksheet.mergeCells('S1:S2');    // 任务名称
    worksheet.mergeCells('T1:T2');    // 目标零售户

    // 设置数据行
    data.forEach((item, rowIndex) => {
        const row = worksheet.getRow(rowIndex + 3);
        
        // 设置数据
        row.getCell(1).value = rowIndex + 1;              // 序号
        row.getCell(2).value = item.time;                 // 时间
        row.getCell(3).value = item.operator;             // 操作人
        row.getCell(4).value = item.content;              // 内容
        row.getCell(5).value = item.plateNumber;          // 车牌号
        row.getCell(6).value = item.vehicleColor;         // 车辆颜色
        row.getCell(7).value = item.vehicleStyle;         // 车辆款式
        row.getCell(8).value = item.plateRegion;          // 车牌区域
        row.getCell(9).value = item.retailStore;          // 零售店
        row.getCell(10).value = item.licenseNumber1;      // 许可证号
        row.getCell(11).value = item.name;                // 姓名
        row.getCell(12).value = item.idCard;              // 身份证
        row.getCell(13).value = item.phone;               // 手机号
        row.getCell(14).value = item.relatedCase;         // 关联案件
        row.getCell(15).value = item.relatedStore;        // 关联零售店
        row.getCell(16).value = item.licenseNumber2;      // 许可证号
        row.getCell(17).value = item.text;                // 文字
        row.getCell(18).value = item.taskId;              // 任务编号
        row.getCell(19).value = item.taskName;            // 任务名称
        row.getCell(20).value = item.targetRetailer;      // 目标零售户

        // 设置样式
        for (let i = 1; i <= 20; i++) {
            const cell = row.getCell(i);
            cell.font = {
                name: '宋体',
                size: 11
            };

            // 设置背景色
            if (i <= 4 || i >= 17) {
                // 序号、时间、操作人、内容、任务相关列
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { theme: 7, tint: 0.8 },
                    bgColor: { indexed: 64 }
                };
            } else {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { theme: 2 },
                    bgColor: { indexed: 64 }
                };
            }

            // 设置边框
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };

            // 设置对齐方式
            cell.alignment = {
                horizontal: 'center',
                vertical: 'middle'
            };
        }
    });

    // 保存文件
    const fileName = '可疑车辆标签.xlsx';
    await workbook.xlsx.writeFile(fileName);
    console.log(`文件已保存：${fileName}`);

    return workbook;
}

// 执行导出
exportSuspiciousVehicleTags(data);

module.exports = {
    exportSuspiciousVehicleTags
};