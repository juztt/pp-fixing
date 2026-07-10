PP Fixingระบบรับงานและจัดการสถานะงานซ่อมมือถือ (Repair Job Management) — เปลี่ยนจากการเขียนใบรับซ่อมกระดาษสู่ระบบดิจิทัล ออกแบบให้ Mobile First และใช้งานง่ายสำหรับช่างหน้าโต๊ะซ่อมโปรเจกต์คืออะไรPP Fixing เป็น Web Application ที่ต่อยอดมาจาก PP Framework สร้างขึ้นเพื่อทดแทนการใช้กระดาษจดบันทึกหน้าโต๊ะซ่อม โดยออกแบบระบบให้สอดคล้องกับขั้นตอนการรับงานซ่อมอุปกรณ์มือถือโดยเฉพาะ ตั้งแต่การรับเครื่อง เช็คอาการเสีย เสนอราคา ไปจนถึงการส่งมอบหลักการสำคัญ:Mobile First — หน้าจอออกแบบให้ช่างสามารถกดรับงานหรืออัปเดตสถานะผ่านมือถือและแท็บเล็ตได้ทันทีPaperless — ออกแบบมาเพื่อทดแทนใบรับซ่อมแบบกระดาษ มีระบบออกเลขอ้างอิงและค้นหาประวัติจากเบอร์โทรศัพท์หรือ IMEIไม่พึ่ง Frontend Framework — ใช้ Vanilla JS + CSS เท่านั้น ทำงานได้รวดเร็วภาษาไทยทั้งระบบ — เข้าใจง่ายตั้งแต่ UI, เอกสาร ไปจนถึงคอมเมนต์ในโค้ดวิธีติดตั้งข้อกำหนดเบื้องต้นNode.js >= 18.0.0npm หรือ yarnขั้นตอนการติดตั้งBash# 1. Clone หรือดาวน์โหลดโปรเจกต์
git clone <repository-url>
cd pp-fixing

# 2. ติดตั้ง dependencies
npm install

# 3. คัดลอกไฟล์ .env.example เป็น .env
cp .env.example .env

# 4. แก้ไขค่าใน .env ตามต้องการ (เช่น PORT, SESSION_SECRET)
วิธีรันBash# Production
npm start

# Development (auto-reload เมื่อไฟล์เปลี่ยน)
npm run dev
เปิดเบราว์เซอร์ที่ http://localhost:3000วิธี DeployDeploy บน CoolifyPush โค้ดขึ้น GitHubใน Coolify สร้าง Application ใหม่:Build Pack: NixpacksRepository: เลือก repo ที่ push ไว้Port: 3000ตั้งค่า Environment Variables ตาม .env.exampleตั้ง Persistent Storage ที่ path /app/data (เพื่อเก็บฐานข้อมูล SQLite อย่างปลอดภัย)กด DeployFolder Structure (ส่วนที่เพิ่มเติมจาก Framework)Plaintextpp-fixing/
├── controllers/               
│   ├── jobController.js       # จัดการระบบรับงานซ่อม (สร้าง, อัปเดตสถานะ)
│   ├── customerController.js  # จัดการข้อมูลลูกค้าและประวัติการซ่อม
│   └── ...
├── database/                  
│   ├── migrations/
│   │   ├── 003_create_customers.js
│   │   └── 004_create_jobs.js # ตารางเก็บข้อมูล IMEI, อาการเสีย, ราคา
├── models/                    
│   ├── Job.js                 # โมเดลใบรับซ่อม
│   ├── Customer.js            # โมเดลข้อมูลลูกค้า
│   └── ...
├── routes/                    
│   ├── jobs.js                # URL สำหรับ /jobs
│   └── ...
├── views/                     
│   ├── jobs/
│   │   ├── form.ejs           # หน้าฟอร์มรับงานซ่อม (กรอกรุ่น, IMEI, อาการ)
│   │   ├── index.ejs          # ตารางคิวงานซ่อมทั้งหมด
│   │   ├── view.ejs           # หน้ารายละเอียดงานซ่อม
│   │   └── slip.ejs           # หน้าสำหรับพิมพ์ใบรับซ่อม/ใบเสร็จ
└── ...
Tech Stackส่วนเทคโนโลยีFrontendHTML5, CSS3 (Vanilla), Vanilla JavaScript (ES6+)BackendNode.js (>=18), Express.jsDatabaseSQLite (better-sqlite3)TemplateEJSSessionexpress-sessionSecurity & Authbcryptjs, helmetFile Uploadmulter (สำหรับอัปโหลดรูปเครื่องก่อนซ่อม)DeployNixpacks + Coolifyห้ามใช้: React, Vue, Angular, Bootstrap, Tailwind, jQuery, TypeScriptDefault Loginรายการค่าUsernameadminPasswordadmin123Emailadmin@pp-framework.localสำคัญ: เปลี่ยนรหัสผ่านทันทีหลังเข้าสู่ระบบครั้งแรกเมื่อใช้งานจริงหน้าโต๊ะซ่อมคำสั่งที่มีให้คำสั่งคำอธิบายnpm installติดตั้ง dependenciesnpm startรันเซิร์ฟเวอร์ (production)npm run devรันเซิร์ฟเวอร์พร้อม auto-reloadnpm run migrateรัน migrations ทั้งหมดที่ยังไม่ได้รันnpm run seedรัน seeders ข้อมูลตั้งต้น (เช่น สถานะงานซ่อมเริ่มต้น)Features หลักสำหรับระบบซ่อม (PP Fixing)1. ระบบจัดการใบรับซ่อม (Job Ticketing)เปิดบิลรับซ่อมใหม่ได้อย่างรวดเร็ว รองรับการเก็บข้อมูลสำคัญครบถ้วน เช่น รุ่นโทรศัพท์, หมายเลข IMEI, อาการเสีย (เช่น เปลี่ยนจอ, เปลี่ยนแบตเตอรี่, ชาร์จไม่เข้า), รหัสผ่านเครื่อง (ถ้ามี) และการประเมินราคาเบื้องต้น2. ระบบจัดการสถานะงาน (Status Workflow)ปรับเปลี่ยนสถานะงานซ่อมเพื่อให้รู้ความคืบหน้าของแต่ละเครื่อง เช่น:รอดำเนินการรออะไหล่กำลังซ่อมซ่อมเสร็จ (รอส่งมอบ)ยกเลิก/คืนเครื่อง3. ระบบพิมพ์ใบรับซ่อม (Print Slip)Component พิเศษสำหรับแปลงข้อมูลในระบบให้อยู่ในรูปแบบใบรับซ่อมขนาด A5 หรือสลิปใบเสร็จ สามารถสั่งพิมพ์ผ่านเบราว์เซอร์เพื่อมอบให้ลูกค้าเป็นหลักฐานแทนการใช้สมุดฉีก4. ถ่ายภาพก่อนซ่อม (Pre-repair Photos)รองรับการอัปโหลดหรือถ่ายรูปสภาพตัวเครื่องก่อนทำการซ่อม (ผ่าน multer) เพื่อเก็บเป็นหลักฐานยืนยันสภาพเครื่องกับลูกค้า5. สืบค้นข้อมูลอย่างรวดเร็ว (Quick Search)ค้นหาประวัติการซ่อมเก่าของลูกค้าได้อย่างรวดเร็วผ่านเบอร์โทรศัพท์ หรือหมายเลข IMEI เพื่อตรวจสอบการรับประกันงานซ่อมLicenseMIT