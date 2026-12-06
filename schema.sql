-- 1. ตารางเก็บข้อมูลบันทึกมิเตอร์น้ำ-ไฟฟ้า
CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY,
    room TEXT NOT NULL,
    month TEXT NOT NULL,
    recorder TEXT DEFAULT '',
    elecPrev REAL DEFAULT 0,
    elecCurr REAL DEFAULT 0,
    elecUnits REAL DEFAULT 0,
    waterPrev TEXT DEFAULT '',
    waterCurr TEXT DEFAULT '',
    waterUnits TEXT DEFAULT '0',
    status TEXT DEFAULT 'ค้างชำระ / รอชำระ',
    type TEXT DEFAULT 'student',
    updatedAt TEXT DEFAULT '',
    calcElec REAL DEFAULT 0,
    calcWater REAL DEFAULT 0,
    location TEXT DEFAULT '',
    receiptNo TEXT DEFAULT '',
    imgUrl TEXT DEFAULT '',
    totalAmount REAL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_records_room_month_type ON records(room, month, type);
CREATE INDEX IF NOT EXISTS idx_records_month ON records(month);

-- 2. ตารางเก็บการตั้งค่าระบบ (ห้องเรียน, บ้านพัก, ร้านค้า, คำชี้แจง, หัวเอกสาร, โลโก้)
CREATE TABLE IF NOT EXISTS app_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    value TEXT NOT NULL,
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_config_kind ON app_config(kind);

-- 3. ตารางเก็บรายการเดือน / ปี ที่เปิดให้บันทึก
CREATE TABLE IF NOT EXISTS active_months (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    month_name TEXT UNIQUE NOT NULL
);

-- ข้อมูลเริ่มต้น (Default Data)
INSERT OR IGNORE INTO active_months (month_name) VALUES ('ต.ค. 2569');

INSERT INTO app_config (kind, value, active) VALUES
('instStudent', 'ชี้แจงข้อปฏิบัติการชำระค่าไฟฟ้าประจำห้องเรียน
ข้อ 1: ให้นักเรียนกรอกหมายเลขมาตรไฟฟ้า ลงในแบบฟอร์มนี้ ภายในช่วงวันที่ 25 ถึง สิ้นเดือน ของทุกเดือน
ข้อ 2: ทุกวันสิ้นเดือนงานการเงินจะแจ้งยอดชำระค่าไฟฟ้าประจำเดือนนั้นๆให้ทราบ โดยแจกใบแจ้งยอดชำระให้แก่นักเรียน
ข้อ 3: ให้นักเรียนชำระเงิน(เงินสด)ที่ห้องการเงินตามยอดที่ระบุ ภายในสัปดาห์แรกของเดือนถัดไป (วันที่ 1-7) พร้อมกรอกข้อมูลการชำระด้วยตัวเองทุกครั้ง
ข้อ 4: นักเรียนสามารถรับใบเสร็จค่าไฟฟ้าของห้องเรียนได้ในเดือนถัดไป', 1),
('instTeacher', 'ชี้แจงข้อปฏิบัติการชำระค่าไฟฟ้า สำหรับบ้านพักครู คาเฟ่ และร้านค้าโรงอาหาร
1. กรอกหมายเลขมาตรไฟฟ้า และน้ำประปา ลงในแบบฟอร์มนี้ ภายในช่วงวันที่ 25 ถึง สิ้นเดือน ของทุกเดือน
2. ทุกวันสิ้นเดือนงานการเงินจะแจ้งยอดชำระค่าไฟฟ้าประจำเดือนนั้นๆให้ทราบ โดยแจกใบแจ้งยอดชำระ
3. สามารถชำระเงิน(เงินสด)ที่ห้องการเงินตามยอดที่ระบุ ภายในสัปดาห์แรกของเดือนถัดไป (วันที่ 1-7)
4. สามารถรับใบเสร็จค่าไฟฟ้าและค่าน้ำประปาได้ในเดือนถัดไป', 1),
('invoiceHeader', 'ใบแจ้งยอดค่าไฟฟ้าและค่าน้ำประปา', 1),
('invoiceOrganization', 'โรงเรียนท่าวังผาพิทยาคม', 1),
('invoiceFooter', 'กรุณาชำระเงินที่งานการเงินภายในสัปดาห์แรกของเดือนถัดไป', 1),
('receiptHeader', 'ใบเสร็จรับเงิน', 1),
('receiptOrganization', 'โรงเรียนท่าวังผาพิทยาคม', 1),
('receiptFooter', 'ขอบคุณที่ชำระเงิน', 1),
('receiptSignature', 'ผู้รับเงิน / งานการเงิน โรงเรียนท่าวังผาพิทยาคม', 1);
