<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ระบบบันทึกหน่วยมาตรน้ำ - มิเตอร์ไฟฟ้า โรงเรียนท่าวังผาพิทยาคม</title>
    
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Mali:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>

    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: { pastelRed: '#ff6b81', pastelRedLight: '#ffe5e8', pastelRedBg: '#fff0f2' },
                    fontFamily: { mali: ['Mali', 'sans-serif'] }
                }
            }
        }
    </script>
    <style>
        body { font-family: 'Mali', sans-serif; background-color: #f0f7ff; color: #334155; }
        .soft-card { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); border: 2px solid #ffffff; box-shadow: 0 10px 25px -5px rgba(186, 216, 255, 0.4); }
        .soft-input { background-color: #f8fafc; border: 1.5px solid #cbd5e1; outline: none; transition: 0.2s; }
        .soft-input:focus { background-color: #ffffff; border-color: #ff6b81; box-shadow: 0 0 0 3px rgba(255, 107, 129, 0.2); }
        .btn-pastel-red { background-color: #ff6b81; color: white; transition: 0.2s; }
        .btn-pastel-red:hover { background-color: #ff4762; transform: translateY(-2px); }
        .printable-doc { font-family: 'THSarabunPK', 'TH Sarabun New', 'TH SarabunPSK', 'Sarabun', sans-serif !important; font-size: 16px !important; color: #000 !important; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.3s forwards; }
        
        .dashboard-hero { background: linear-gradient(125deg, #ff6b81 0%, #fb7185 48%, #f59e0b 100%); }
        .dashboard-stat { background: rgba(255,255,255,.94); border: 1px solid #e8edf5; border-radius: 22px; box-shadow: 0 8px 24px rgba(148,163,184,.12); }
        .dashboard-icon { width: 46px; height: 46px; border-radius: 16px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:18px; flex-shrink:0; }
        .dashboard-bar { min-width: 10px; border-radius: 8px 8px 2px 2px; background: linear-gradient(180deg,#fb7185,#f59e0b); }
        .print-job { display:none; }
        .document-card { font-family:'THSarabunPK','TH Sarabun New','TH SarabunPSK','Sarabun',sans-serif !important; font-size:16px; line-height:1.18; color:#111827; background:#fff; border:1px solid #111827; box-sizing:border-box; padding:10px 14px; }
        .document-card .doc-head { border-bottom:1px solid #111827; padding-bottom:7px; margin-bottom:8px; }
        .document-card table { border-collapse:collapse; width:100%; }
        .document-card th,.document-card td { border:1px solid #374151; padding:5px 6px; }
        .document-card .doc-total { color:#0284c7; font-weight:800; font-size:20px; }
        .document-card .doc-month { font-size:20px; font-weight:800; color:#111827; }
        .document-card .doc-org { font-size:16px; }
        .document-card .doc-amount-words { font-size:16px; font-weight:600; }
        .document-card .doc-logo { width:48px; height:48px; object-fit:contain; flex:0 0 auto; }
        .document-card .doc-head-title { font-size:20px; }
        .document-card .doc-meta { font-size:16px; }
        .document-card .doc-number { font-size:16px; white-space:nowrap; text-align:right; }
        .document-card .doc-footer { font-size:16px; margin-top:5px; }
        .document-card .doc-signature { font-size:16px; text-align:center; width:220px; margin:8px 0 0 auto; }
        .document-card .doc-signature-line { border-bottom:1px dotted #374151; height:22px; margin-bottom:4px; }
        .document-card .doc-table th,.document-card .doc-table td { font-size:16px; }
        .print-card-wrapper.is-unselected .document-card { opacity:.42; filter:grayscale(.45); }
        .document-modal-card { max-height:calc(90vh - 150px); overflow:auto; background:#f8fafc; padding:14px; }
        .document-modal-card .document-card { border-radius:12px; box-shadow:0 8px 28px rgba(15,23,42,.08); }
        .dashboard-donut { width:174px; height:174px; border-radius:50%; margin:auto; display:grid; place-items:center; position:relative; }
        .dashboard-donut::after { content:''; width:112px; height:112px; border-radius:50%; background:white; position:absolute; }
        .dashboard-donut-center { position:relative; z-index:1; text-align:center; }
        @media print {
            @page { size:A4 portrait; margin:5mm 6mm; }
            html,body { background:#fff !important; margin:0 !important; padding:0 !important; width:100% !important; }
            body * { visibility:hidden !important; }
            #print-job, #print-job * { visibility:visible !important; }
            #print-job { display:block !important; position:absolute !important; left:0 !important; top:0 !important; width:100% !important; margin:0 !important; padding:0 !important; background:#fff !important; }
            .print-a4-sheet { width:198mm !important; height:287mm !important; padding:0 !important; margin:0 auto !important; box-sizing:border-box !important; display:flex !important; flex-direction:column !important; justify-content:space-between !important; page-break-after:always !important; break-after:page !important; background:#fff !important; }
            .print-a4-sheet:last-child { page-break-after:auto !important; break-after:auto !important; }
            .print-a4-sheet .document-card {
                height:92mm !important; min-height:92mm !important; max-height:92mm !important;
                width:100% !important; box-sizing:border-box !important; overflow:hidden !important;
                display:flex !important; flex-direction:column !important;
                padding:4mm 7mm !important; border:1px dashed #333 !important;
                border-radius:0 !important; box-shadow:none !important;
                page-break-inside:avoid !important; break-inside:avoid !important;
                font-family:'THSarabunPK','TH Sarabun New','TH SarabunPSK','Sarabun',sans-serif !important;
                font-size:16px !important; line-height:1.08 !important;
            }
            .document-card .doc-head { padding-bottom:3px !important; margin-bottom:4px !important; flex:0 0 auto !important; }
            .document-card .doc-logo { width:38px !important; height:38px !important; }
            .document-card .doc-head-title { font-size:20px !important; line-height:1.05 !important; }
            .document-card .doc-month { font-size:20px !important; line-height:1.05 !important; }
            .document-card .doc-org,.document-card .doc-meta,.document-card .doc-number,
            .document-card .doc-footer,.document-card .doc-signature { font-size:16px !important; line-height:1.08 !important; }
            .document-card .doc-meta { margin-bottom:4px !important; row-gap:2px !important; flex:0 0 auto !important; }
            .document-card .doc-table { margin-bottom:3px !important; width:100% !important; flex:0 0 auto !important; }
            .document-card .doc-table th,.document-card .doc-table td {
                padding:1px 4px !important; font-size:16px !important; line-height:1.05 !important;
            }
            .document-card .doc-total { font-size:18px !important; }
            .document-card .doc-amount-words { font-size:16px !important; line-height:1.05 !important; }
            .document-card .doc-footer { margin-top:2px !important; flex:0 0 auto !important; }
            .document-card .doc-signature {
                display:block !important; visibility:visible !important;
                width:210px !important; margin: auto 0 0 auto !important;
                padding-top:2px !important; text-align:center !important;
                flex:0 0 auto !important; page-break-inside:avoid !important;
            }
            .document-card .doc-signature-line { display:block !important; height:16px !important; margin-bottom:2px !important; border-bottom:1px dotted #374151 !important; }
            .print-job * { -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }
        }
    </style>
</head>
<body class="min-h-screen flex flex-col justify-between">

    <div id="toast-container" class="fixed top-5 right-5 z-50 flex flex-col gap-2"></div>

    <!-- Image Viewer Modal -->
    <div id="image-viewer-modal" class="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-[60] hidden flex items-center justify-center p-4" onclick="if(event.target===this) closeImageModal()">
        <div class="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-2xl animate-fade-in relative shadow-2xl">
            <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <div>
                    <h3 id="image-viewer-title" class="font-bold text-slate-800 text-base">รูปภาพหลักฐานมิเตอร์</h3>
                    <p id="image-viewer-subtitle" class="text-xs text-slate-500"></p>
                </div>
                <div class="flex items-center gap-2">
                    <a id="image-viewer-external" href="#" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold"><i class="fa-solid fa-up-right-from-square mr-1"></i> เปิดแท็บใหม่</a>
                    <button onclick="closeImageModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
                </div>
            </div>
            <div class="bg-slate-50 rounded-2xl p-2 flex items-center justify-center max-h-[72vh] overflow-auto">
                <img id="image-viewer-img" src="" alt="หลักฐานมิเตอร์" class="max-h-[68vh] w-auto object-contain rounded-xl shadow">
            </div>
        </div>
    </div>

    <!-- Document Preview Modal -->
    <div id="document-preview-modal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 hidden items-center justify-center p-4" onclick="if(event.target===this) closeDocumentPreview()">
        <div class="bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl animate-fade-in">
            <div class="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                    <h3 id="document-preview-title" class="font-bold text-slate-800 text-base">พรีวิวเอกสาร</h3>
                    <p id="document-preview-subtitle" class="text-xs text-slate-500"></p>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="printPreviewDocument()" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"><i class="fa-solid fa-print mr-1"></i> พิมพ์ใบนี้</button>
                    <button type="button" onclick="closeDocumentPreview()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-rose-600"><i class="fa-solid fa-xmark"></i></button>
                </div>
            </div>
            <div id="document-preview-content" class="document-modal-card"></div>
        </div>
    </div>

    <!-- Login Modal -->
    <div id="login-modal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
        <div class="soft-card rounded-3xl p-6 sm:p-8 w-full max-w-md animate-fade-in relative border-t-4 border-pastelRed">
            <button onclick="closeLoginModal()" class="absolute top-4 right-4 text-slate-400 hover:text-pastelRed text-xl"><i class="fa-solid fa-xmark"></i></button>
            <div class="text-center mb-6">
                <div class="w-16 h-16 bg-pastelRedLight text-pastelRed rounded-full flex items-center justify-center mx-auto mb-3 text-2xl"><i class="fa-solid fa-user-shield"></i></div>
                <h3 class="text-xl font-bold">เข้าสู่ระบบแอดมิน</h3>
            </div>
            <form onsubmit="handleLogin(event)" class="space-y-4">
                <div><label class="block text-sm font-medium text-slate-700 mb-1">ID</label><input type="text" id="login-id" required class="w-full px-4 py-2.5 rounded-xl soft-input text-sm"></div>
                <div><label class="block text-sm font-medium text-slate-700 mb-1">Password</label><input type="password" id="login-pass" required class="w-full px-4 py-2.5 rounded-xl soft-input text-sm"></div>
                <button type="submit" class="w-full py-3 rounded-xl btn-pastel-red font-semibold text-sm shadow-md mt-2">เข้าสู่ระบบ</button>
            </form>
        </div>
    </div>

    <!-- Edit Modal for Admin -->
    <div id="edit-modal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
        <div class="soft-card rounded-3xl p-6 sm:p-8 w-full max-w-lg animate-fade-in relative border-t-4 border-blue-500 max-h-[90vh] overflow-y-auto">
            <button onclick="closeEditModal()" class="absolute top-4 right-4 text-slate-400 hover:text-pastelRed text-xl"><i class="fa-solid fa-xmark"></i></button>
            <div class="text-center mb-4">
                <h3 class="text-xl font-bold text-slate-800 flex items-center justify-center gap-2">
                    <span class="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-sm"><i class="fa-solid fa-pen-to-square"></i></span>
                    แก้ไขข้อมูล
                </h3>
            </div>
            <form onsubmit="handleEditSubmit(event)" class="space-y-3.5 text-xs">
                <input type="hidden" id="edit-id">
                
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold mb-1 text-slate-700">สถานที่ / ห้อง</label>
                        <input type="text" id="edit-room" required class="w-full px-3 py-2.5 rounded-xl soft-input text-slate-700">
                    </div>
                    <div>
                        <label class="block font-bold mb-1 text-slate-700">ประเภท</label>
                        <select id="edit-type" class="w-full px-3 py-2.5 rounded-xl soft-input font-medium text-slate-700">
                            <option value="student">นักเรียน</option>
                            <option value="teacher">บ้านพักครู</option>
                            <option value="foreign_teacher">ครูต่างชาติ</option>
                            <option value="shop">ร้านค้า</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block font-bold mb-1 text-slate-700">เดือน / ปี</label>
                    <input type="text" id="edit-month" required class="w-full px-3 py-2.5 rounded-xl soft-input text-slate-700">
                </div>
                
                <div class="grid grid-cols-2 gap-3">
                    <div><label class="block font-bold mb-1 text-slate-700">เลขไฟเดือนก่อน</label><input type="number" id="edit-elec-prev" step="any" required class="w-full px-3 py-2.5 rounded-xl soft-input"></div>
                    <div><label class="block font-bold mb-1 text-slate-700">เลขไฟเดือนนี้</label><input type="number" id="edit-elec-curr" step="any" required class="w-full px-3 py-2.5 rounded-xl soft-input"></div>
                </div>
                
                <div class="grid grid-cols-2 gap-3">
                    <div><label class="block font-bold mb-1 text-slate-700">เลขน้ำเดือนก่อน</label><input type="text" id="edit-water-prev" class="w-full px-3 py-2.5 rounded-xl soft-input"></div>
                    <div><label class="block font-bold mb-1 text-slate-700">เลขน้ำเดือนนี้</label><input type="text" id="edit-water-curr" class="w-full px-3 py-2.5 rounded-xl soft-input"></div>
                </div>

                <div class="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3 grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold mb-1 text-amber-800 flex items-center gap-1">
                            <i class="fa-solid fa-bolt text-amber-500"></i> หน่วยไฟฟ้าที่ใช้
                        </label>
                        <input type="text" id="edit-elec-units" class="w-full px-3 py-2.5 rounded-xl soft-input font-bold text-amber-600 bg-white">
                    </div>
                    <div>
                        <label class="block font-bold mb-1 text-cyan-800 flex items-center gap-1">
                            <i class="fa-solid fa-droplet text-cyan-500"></i> หน่วยน้ำที่ใช้
                        </label>
                        <input type="text" id="edit-water-units" class="w-full px-3 py-2.5 rounded-xl soft-input font-bold text-cyan-600 bg-white">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div><label class="block font-bold mb-1 text-slate-700">ค่าไฟ (บาท)</label><input type="number" id="edit-calc-elec" step="any" class="w-full px-3 py-2.5 rounded-xl soft-input"></div>
                    <div><label class="block font-bold mb-1 text-slate-700">ค่าน้ำ (บาท)</label><input type="number" id="edit-calc-water" step="any" class="w-full px-3 py-2.5 rounded-xl soft-input"></div>
                </div>

                <div>
                    <label class="block font-bold mb-1 text-slate-700">สถานะชำระเงิน</label>
                    <select id="edit-status" class="w-full px-3 py-2.5 rounded-xl soft-input font-semibold text-slate-700">
                        <option value="ค้างชำระ / รอชำระ">ค้างชำระ / รอชำระ</option>
                        <option value="รอผลักเงิน/ชำระแล้ว">รอผลักเงิน/ชำระแล้ว</option>
                        <option value="นำฝากสำเร็จ">นำฝากสำเร็จ</option>
                        <option value="ออกใบเสร็จ">ออกใบเสร็จ</option>
                    </select>
                </div>

                <div>
                    <label class="block font-bold mb-1 text-slate-700">เลขที่เอกสาร / ใบเสร็จ</label>
                    <input type="text" id="edit-receipt-no" class="w-full px-3 py-2.5 rounded-xl soft-input">
                </div>

                <div id="edit-image-preview-wrap" class="hidden rounded-2xl border border-pink-200 bg-pink-50/60 p-3 flex items-center justify-between">
                    <span class="font-bold text-pink-800"><i class="fa-solid fa-image mr-1"></i> มีรูปหลักฐานแนบไว้</span>
                    <button type="button" id="edit-view-image-btn" class="px-3 py-1.5 rounded-xl bg-pink-600 text-white font-bold text-xs">เปิดดูรูปหลักฐาน</button>
                </div>

                <button type="submit" class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow mt-2 transition">บันทึกการแก้ไข</button>
            </form>
        </div>
    </div>

    <!-- HEADER -->
    <header class="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-blue-100 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
            <div class="flex items-center gap-3 cursor-pointer" onclick="switchMode('user')">
                <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pastelRed to-pink-400 text-white flex items-center justify-center shadow-md"><i class="fa-solid fa-bolt text-lg"></i></div>
                <div><h1 class="font-bold text-slate-800 text-base sm:text-lg leading-tight">โรงเรียนท่าวังผาพิทยาคม</h1><p class="text-xs text-pastelRed font-semibold">ระบบบันทึกค่าน้ำ-ค่าไฟ</p></div>
            </div>
            <div class="flex items-center gap-2">
                <div id="current-mode-badge" class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span><span>โหมดใช้งานทั่วไป</span></div>
                <button id="auth-btn" onclick="openLoginModal()" class="ml-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold btn-pastel-red shadow-sm"><i class="fa-solid fa-lock"></i> <span id="auth-btn-text">เข้าสู่ระบบแอดมิน</span></button>
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-grow w-full">
        <div class="bg-amber-100 border border-amber-300 text-amber-800 px-4 py-3 rounded-xl mb-6 text-sm font-medium text-center shadow-sm">
            <i class="fa-solid fa-bullhorn mr-2"></i> แบบฟอร์มสำหรับบันทึกหน่วยมาตรน้ำ- มิเตอร์ไฟฟ้า โรงเรียนท่าวังผาพิทยาคม โดยงานการเงิน ผู้ประสานงานครูมัลลิกา เบอร์ติดต่อ 0864937455
        </div>

        <!-- ================= PUBLIC VIEW ================= -->
        <div id="public-view" class="space-y-6 animate-fade-in">
            <div class="soft-card rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-blue-50/80 via-white to-pink-50/50 relative overflow-hidden">
                <div class="absolute -right-6 -bottom-6 text-blue-100/60 text-9xl pointer-events-none"><i class="fa-solid fa-droplet"></i></div>
                <div class="max-w-2xl relative z-10">
                    <span class="inline-block px-3 py-1 rounded-full bg-pastelRedLight text-pastelRed text-xs font-bold mb-3"><i class="fa-solid fa-star"></i> ยินดีต้อนรับนักเรียน ครู และร้านค้า</span>
                    <h2 class="text-2xl sm:text-3xl font-bold text-slate-800">บันทึกหน่วยมาตรน้ำ - มิเตอร์ไฟฟ้า <span class="text-pastelRed">ประจำเดือน</span></h2>
                </div>
            </div>

            <div class="soft-card rounded-3xl p-6 sm:p-8 border-t-4 border-blue-400">
                <h3 class="text-lg font-bold text-slate-800 mb-4"><i class="fa-solid fa-pen-to-square text-blue-600 mr-2"></i>ฟอร์มบันทึกข้อมูล</h3>
                <form onsubmit="handleFormSubmit(event)" class="space-y-6">
                    <div class="mb-4 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                        <p class="text-sm font-bold text-slate-700 mb-3">ประเภทผู้ใช้งาน</p>
                        <div class="flex flex-wrap gap-5">
                            <label class="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                                <input type="radio" name="user-category" id="category-student" value="student" checked onchange="handleCategoryChange()"> 1. นักเรียน
                            </label>
                            <label class="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                                <input type="radio" name="user-category" id="category-teacher" value="teacher" onchange="handleCategoryChange()"> 2. บ้านพักครู
                            </label>
                            <label class="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                                <input type="radio" name="user-category" id="category-foreign-teacher" value="foreign_teacher" onchange="handleCategoryChange()"> 3. บ้านพักครูต่างชาติ
                            </label>
                            <label class="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                                <input type="radio" name="user-category" id="category-shop" value="shop" onchange="handleCategoryChange()"> 4. ร้านค้า
                            </label>
                        </div>
                    </div>
                    
                    <div id="instruction-container" class="p-4 bg-yellow-50 border border-yellow-200 rounded-xl mb-4 text-sm text-slate-700 whitespace-pre-line"></div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1.5">สถานที่ <span class="text-red-500">*</span></label>
                            <select id="form-room" required onchange="autoFetchPreviousMonthData('room')" class="w-full px-4 py-2.5 rounded-xl soft-input text-sm font-medium"><option value="">-- เลือก --</option></select>
                        </div>
                        <div id="year-select-wrap">
                            <label class="block text-xs font-bold text-slate-700 mb-1.5">ปีการศึกษา <span class="text-red-500">*</span></label>
                            <select id="form-location" required class="w-full px-4 py-2.5 rounded-xl soft-input text-sm font-medium"><option value="">-- เลือก --</option></select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1.5">ประจำเดือน / ปี <span class="text-red-500">*</span></label>
                            <select id="form-month" required onchange="autoFetchPreviousMonthData('month')" class="w-full px-4 py-2.5 rounded-xl soft-input text-sm font-medium"><option value="">กำลังโหลด...</option></select>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2" id="meters-container">
                        <div id="elec-box-container" class="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                            <div class="font-bold text-sm text-amber-700 border-b border-amber-200/60 pb-2"><i class="fa-solid fa-bolt text-amber-500"></i> มิเตอร์ไฟฟ้า (หน่วย)</div>
                            <div class="grid grid-cols-2 gap-3">
                                <div><label class="block text-xs text-slate-600 mb-1">เลขเดือนก่อน</label><input type="number" id="elec-prev" step="any" min="0" required oninput="calculateUnits()" placeholder="0" class="w-full px-3 py-2 rounded-lg soft-input text-sm bg-amber-100/50"></div>
                                <div><label class="block text-xs text-slate-600 mb-1">เลขเดือนนี้</label><input type="number" id="elec-curr" step="any" min="0" required oninput="calculateUnits()" placeholder="0" class="w-full px-3 py-2 rounded-lg soft-input text-sm"></div>
                            </div>
                            <div class="bg-amber-100/70 p-3 rounded-xl flex items-center justify-between text-xs font-semibold text-amber-800"><span>หน่วยที่ใช้:</span><span id="elec-units-display" class="text-base font-bold">0 หน่วย</span></div>
                        </div>
                        <div id="water-box-container" class="p-5 rounded-2xl bg-cyan-50/60 border border-cyan-200/80 space-y-3 hidden">
                            <div class="font-bold text-sm text-cyan-700 border-b border-cyan-200/60 pb-2"><i class="fa-solid fa-droplet text-cyan-500"></i> มาตรวัดน้ำ</div>
                            <div class="grid grid-cols-2 gap-3">
                                <div><label class="block text-xs text-slate-600 mb-1">เลขเดือนก่อน</label><input type="text" id="water-prev" oninput="calculateUnits()" placeholder="" class="w-full px-3 py-2 rounded-lg soft-input text-sm bg-cyan-100/50"></div>
                                <div><label class="block text-xs text-slate-600 mb-1">เลขเดือนนี้</label><input type="text" id="water-curr" oninput="calculateUnits()" placeholder="" class="w-full px-3 py-2 rounded-lg soft-input text-sm"></div>
                            </div>
                            <div class="bg-cyan-100/70 p-3 rounded-xl flex items-center justify-between text-xs font-semibold text-cyan-800"><span>หน่วยที่ใช้:</span><span id="water-units-display" class="text-base font-bold">0 หน่วย</span></div>
                        </div>
                    </div>

                    <div id="form-record-summary" class="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="font-bold text-sm text-slate-700"><i class="fa-solid fa-clipboard-list text-blue-600 mr-2"></i>สรุปข้อมูลที่บันทึก / ยอดค่าใช้จ่าย</div>
                            <span id="form-record-status" class="px-3 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600">ยังไม่มีข้อมูลเดือนนี้</span>
                        </div>
                        <div id="form-record-note" class="text-xs text-slate-500">เมื่อเลือกสถานที่และเดือน ระบบจะแสดงเลขมิเตอร์และยอดเงินที่บันทึกไว้</div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div class="rounded-xl bg-amber-50 border border-amber-100 p-3"><div class="text-xs text-amber-700">ค่าไฟฟ้า</div><div id="form-elec-amount" class="text-lg font-bold text-amber-800">0.00 บาท</div></div>
                            <div class="rounded-xl bg-cyan-50 border border-cyan-100 p-3"><div class="text-xs text-cyan-700">ค่าน้ำประปา</div><div id="form-water-amount" class="text-lg font-bold text-cyan-800">0.00 บาท</div></div>
                            <div class="rounded-xl bg-pink-50 border border-pink-100 p-3"><div class="text-xs text-pink-700">ยอดรวม</div><div id="form-total-amount" class="text-lg font-bold text-pink-800">0.00 บาท</div></div>
                        </div>
                    </div>

                    <div class="p-4 bg-pink-50/60 border border-pink-200 rounded-2xl">
                        <label class="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-2">
                            <span class="text-xl">🖼️</span> <span>รูปภาพหลักฐาน / แนบรูปภาพ</span> <span class="text-slate-400 font-normal">(รองรับ คอมพิวเตอร์, โทรศัพท์, ไอแพด)</span>
                        </label>
                        <input type="file" id="form-image" accept="image/*" class="w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200">
                    </div>

                    <div class="flex justify-end pt-2"><button type="submit" class="w-full sm:w-auto px-8 py-3 rounded-xl btn-pastel-red font-bold shadow-md"><i class="fa-solid fa-floppy-disk"></i> บันทึกส่งข้อมูล</button></div>
                </form>
            </div>

            <!-- ตารางสถานะ -->
            <div class="soft-card rounded-3xl p-6 sm:p-8 border-t-4 border-pastelRed">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                    <h3 class="text-lg font-bold text-slate-800">ตารางสรุปสถานะการกรอกข้อมูลและชำระเงิน</h3>
                    <div class="flex items-center gap-2">
                        <label class="text-xs text-slate-600 font-semibold">เลือกเดือน:</label>
                        <select id="public-month-filter" onchange="renderPublicStatusTable()" class="px-3 py-1.5 rounded-xl soft-input text-xs font-semibold"><option value="">กำลังโหลด...</option></select>
                    </div>
                </div>
                <div class="overflow-x-auto rounded-2xl border border-slate-100">
                    <table class="w-full min-w-[1120px] text-left text-xs sm:text-sm"><thead class="bg-blue-50/70 text-slate-700 font-bold"><tr><th class="p-3">สถานที่</th><th class="p-3">เดือน/ปี</th><th class="p-3 text-center">สถานะการกรอก</th><th class="p-3 text-center">สถานะชำระเงิน</th><th class="p-3 text-right">ไฟเดือนก่อน</th><th class="p-3 text-right">ไฟเดือนนี้</th><th class="p-3 text-right">ไฟ (หน่วย)</th><th class="p-3 text-right">น้ำเดือนก่อน</th><th class="p-3 text-right">น้ำเดือนนี้</th><th class="p-3 text-right">น้ำ (หน่วย)</th><th class="p-3 text-right">ยอดรวม (บาท)</th></tr></thead><tbody id="public-status-tbody" class="divide-y divide-slate-100 bg-white"></tbody></table>
                </div>
            </div>
        </div>

        <!-- ================= ADMIN VIEW ================= -->
        <div id="admin-view" class="space-y-6 hidden animate-fade-in">
            <div class="soft-card rounded-2xl p-3 bg-white flex flex-col xl:flex-row items-center justify-between gap-3">
                <div class="flex items-center gap-2 overflow-x-auto w-full xl:w-auto pb-1 xl:pb-0">
                    <button onclick="switchAdminTab('dashboard')" id="tab-btn-dashboard" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-pastelRed text-white whitespace-nowrap"><i class="fa-solid fa-chart-pie"></i> ภาพรวม</button>
                    <button onclick="switchAdminTab('students')" id="tab-btn-students" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-graduation-cap"></i> 1. นักเรียน</button>
                    <button onclick="switchAdminTab('teachers')" id="tab-btn-teachers" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-chalkboard-user"></i> 2. ครูบ้านพัก</button>
                    <button onclick="switchAdminTab('foreign')" id="tab-btn-foreign" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-globe"></i> 3. ครูต่างชาติ</button>
                    <button onclick="switchAdminTab('shops')" id="tab-btn-shops" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-store"></i> 4. ร้านค้า</button>
                    <button onclick="switchAdminTab('calc')" id="tab-btn-calc" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-calculator"></i> 5. บันทึกยอดเงิน</button>
                    <button onclick="switchAdminTab('invoices')" id="tab-btn-invoices" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-file-invoice-dollar"></i> 6. ใบแจ้งหนี้</button>
                    <button onclick="switchAdminTab('receipts')" id="tab-btn-receipts" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-receipt"></i> 7. ใบเสร็จ</button>
                    <button onclick="switchAdminTab('settings')" id="tab-btn-settings" class="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"><i class="fa-solid fa-gear"></i> ตั้งค่า</button>
                </div>
                <div class="flex flex-wrap gap-2 w-full xl:w-auto justify-end">
                    <button onclick="importFromSheets()" class="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm" title="ดึงข้อมูลเดิมจาก Google Sheets เข้า Cloudflare D1"><i class="fa-solid fa-cloud-arrow-down"></i> ดึงข้อมูลจาก Sheets</button>
                    <button onclick="syncAllToSheets()" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm" title="ส่งข้อมูลทั้งหมดใน D1 ไปอัปเดตใน Google Sheets"><i class="fa-solid fa-cloud-arrow-up"></i> ซิงก์ไป Sheets</button>
                    <button onclick="refreshAdminData()" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"><i class="fa-solid fa-rotate-right" id="refresh-icon"></i> รีเฟรช</button>
                    <button onclick="exportToExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-sm"><i class="fa-solid fa-file-excel"></i> Export</button>
                    <button onclick="switchMode('user')" class="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition shadow-sm"><i class="fa-solid fa-right-from-bracket"></i> ออกระบบ</button>
                </div>
            </div>

            <!-- TAB: DASHBOARD -->
            <div id="tab-content-dashboard" class="admin-tab-content space-y-5">
                <section class="dashboard-hero rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
                    <div class="absolute -right-8 -top-10 text-white/10 text-[190px] pointer-events-none"><i class="fa-solid fa-gauge-high"></i></div>
                    <div class="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                        <div>
                            <span class="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold mb-3"><i class="fa-solid fa-sparkles"></i> ภาพรวมระบบมิเตอร์ (Cloudflare D1)</span>
                            <h2 class="text-2xl sm:text-3xl font-bold">แดชบอร์ดงานการเงินและสาธารณูปโภค</h2>
                            <p class="text-sm text-white/90 mt-2">โรงเรียนท่าวังผาพิทยาคม · ซิงก์ข้อมูลกับ Google Sheets อัตโนมัติ</p>
                        </div>
                        <div class="bg-white/15 border border-white/25 rounded-2xl p-3 min-w-[180px]">
                            <label for="dashboard-month-filter" class="block text-xs text-white/90 mb-1">เลือกช่วงข้อมูล</label>
                            <select id="dashboard-month-filter" onchange="renderDashboard()" class="w-full rounded-xl px-3 py-2 text-sm font-bold text-slate-800 bg-white/95 outline-none"><option value="ALL">ทุกเดือน</option></select>
                        </div>
                    </div>
                </section>

                <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    <div class="dashboard-stat p-5 flex items-start justify-between gap-3"><div><p class="text-xs font-bold text-slate-500">ยอดเรียกเก็บทั้งหมด</p><div id="dash-total" class="text-2xl sm:text-3xl font-extrabold text-slate-800 mt-2">0.00</div><p id="dash-total-count" class="text-xs text-slate-400 mt-1">0 รายการ</p></div><div class="dashboard-icon bg-gradient-to-br from-amber-400 to-orange-500"><i class="fa-solid fa-file-invoice-dollar"></i></div></div>
                    <div class="dashboard-stat p-5 flex items-start justify-between gap-3"><div><p class="text-xs font-bold text-slate-500">ยอดรับชำระแล้ว</p><div id="dash-paid" class="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2">0.00</div><p id="dash-paid-count" class="text-xs text-slate-400 mt-1">0 รายการ</p></div><div class="dashboard-icon bg-gradient-to-br from-emerald-400 to-teal-600"><i class="fa-solid fa-money-bill-wave"></i></div></div>
                    <div class="dashboard-stat p-5 flex items-start justify-between gap-3"><div><p class="text-xs font-bold text-slate-500">ยอดค้างชำระ</p><div id="dash-pending" class="text-2xl sm:text-3xl font-extrabold text-rose-600 mt-2">0.00</div><p id="dash-pending-count" class="text-xs text-slate-400 mt-1">0 รายการ</p></div><div class="dashboard-icon bg-gradient-to-br from-rose-400 to-pink-600"><i class="fa-solid fa-triangle-exclamation"></i></div></div>
                    <div class="dashboard-stat p-5 flex items-start justify-between gap-3"><div><p class="text-xs font-bold text-slate-500">รายการออกใบเสร็จ / นำฝากแล้ว</p><div id="dash-complete" class="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-2">0</div><p class="text-xs text-slate-400 mt-1">รายการ</p></div><div class="dashboard-icon bg-gradient-to-br from-sky-400 to-blue-600"><i class="fa-solid fa-circle-check"></i></div></div>
                    <div class="dashboard-stat p-5 flex items-start justify-between gap-3"><div><p class="text-xs font-bold text-slate-500">หน่วยไฟฟ้าที่ใช้</p><div id="dash-elec-units" class="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">0</div><p class="text-xs text-slate-400 mt-1">หน่วย</p></div><div class="dashboard-icon bg-gradient-to-br from-amber-400 to-orange-500"><i class="fa-solid fa-bolt"></i></div></div>
                    <div class="dashboard-stat p-5 flex items-start justify-between gap-3"><div><p class="text-xs font-bold text-slate-500">มิเตอร์ / สถานที่ทั้งหมด</p><div id="dash-meter-count" class="text-2xl sm:text-3xl font-extrabold text-violet-600 mt-2">0</div><p id="dash-water-units" class="text-xs text-slate-400 mt-1">ใช้น้ำ 0 หน่วย</p></div><div class="dashboard-icon bg-gradient-to-br from-violet-400 to-purple-600"><i class="fa-solid fa-gauge"></i></div></div>
                </section>

                <section class="grid grid-cols-1 xl:grid-cols-2 gap-5">
                    <div class="soft-card rounded-3xl p-5 sm:p-6">
                        <h3 class="font-bold text-slate-800 mb-5 flex items-center gap-2"><i class="fa-solid fa-chart-line text-pastelRed"></i> แนวโน้มยอดเรียกเก็บย้อนหลัง 12 เดือน</h3>
                        <div id="dashboard-trend" class="h-56 flex items-end gap-2 border-b border-slate-100 pb-2"></div>
                    </div>
                    <div class="soft-card rounded-3xl p-5 sm:p-6">
                        <h3 class="font-bold text-slate-800 mb-5 flex items-center gap-2"><i class="fa-solid fa-chart-pie text-pastelRed"></i> สถานะการชำระเงิน</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 items-center gap-5">
                            <div id="dashboard-donut" class="dashboard-donut" style="background:conic-gradient(#10b981 0% 0%,#f59e0b 0% 0%,#ff6b81 0% 100%)"><div class="dashboard-donut-center"><div id="dash-status-total" class="text-3xl font-extrabold text-slate-800">0</div><div class="text-xs text-slate-400">รายการทั้งหมด</div></div></div>
                            <div id="dashboard-status-legend" class="space-y-3"></div>
                        </div>
                    </div>
                </section>
                <section class="soft-card rounded-3xl p-5 sm:p-6">
                    <h3 class="font-bold text-slate-800 mb-5 flex items-center gap-2"><i class="fa-solid fa-layer-group text-pastelRed"></i> สรุปแยกตามประเภทมิเตอร์</h3>
                    <div id="dashboard-type-breakdown" class="space-y-4"></div>
                </section>
            </div>

            <!-- TAB 0: SETTINGS -->
            <div id="tab-content-settings" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-blue-400">
                    <h3 class="text-base font-bold mb-3">จัดการรายการและตั้งค่าระบบ</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                        <select id="config-kind" class="px-3 py-2 rounded-xl soft-input text-sm">
                            <option value="studentRoom">เพิ่มห้องนักเรียน</option>
                            <option value="teacherRoom">เพิ่มบ้านพักครู</option>
                            <option value="foreignTeacherRoom">เพิ่มบ้านพักครูต่างชาติ</option>
                            <option value="shopRoom">เพิ่มร้านค้า</option>
                            <option value="location">เพิ่มปีการศึกษา</option>
                        </select>
                        <input id="config-value" class="px-3 py-2 rounded-xl soft-input text-sm" placeholder="ระบุชื่อที่ต้องการเพิ่ม">
                        <button onclick="addConfigItem()" class="rounded-xl bg-blue-600 text-white font-bold text-sm py-2">บันทึกรายการ</button>
                    </div>

                    <div class="mt-6 border border-pink-200 bg-pink-50/60 rounded-xl p-5 mb-4">
                        <h4 class="font-bold text-sm mb-2 text-pink-800"><i class="fa-regular fa-calendar-days"></i> จัดการเดือน / ปี</h4>
                        <div class="flex gap-2 mb-3">
                            <input type="text" id="new-month-input" placeholder="เช่น ต.ค. 2569" class="w-full px-3 py-2 rounded-xl soft-input text-sm">
                            <button onclick="addMonthOption()" class="bg-pink-600 hover:bg-pink-700 text-white px-5 rounded-xl text-sm font-bold whitespace-nowrap">เพิ่มเดือน</button>
                        </div>
                        <ul id="admin-month-list" class="divide-y divide-pink-100 border border-pink-100 rounded-xl bg-white max-h-48 overflow-y-auto"></ul>
                    </div>

                    <div class="mt-6 border border-purple-200 bg-purple-50/60 rounded-xl p-5">
                        <h4 class="font-bold text-sm mb-2 text-purple-800"><i class="fa-solid fa-clipboard-list"></i> จัดการคำชี้แจงหน้าฟอร์ม</h4>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-xs font-bold mb-1">คำชี้แจงสำหรับนักเรียน</label>
                                <textarea id="inst-student" rows="3" class="w-full px-3 py-2 rounded-xl soft-input text-sm"></textarea>
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">คำชี้แจงสำหรับบ้านพักครู/ร้านค้า</label>
                                <textarea id="inst-teacher" rows="3" class="w-full px-3 py-2 rounded-xl soft-input text-sm"></textarea>
                            </div>
                            <button onclick="saveInstructions()" class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl text-sm font-bold">บันทึกคำชี้แจง</button>
                        </div>
                    </div>
                    
                    <div id="config-list" class="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3"></div>

                    <div class="mt-6 space-y-5">
                        <section class="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
                            <h4 class="font-bold text-base text-amber-900 mb-4"><i class="fa-solid fa-file-invoice mr-1"></i> ตั้งค่าใบแจ้งยอดหนี้</h4>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div><label class="block font-bold text-slate-700 mb-1">หัวข้อเอกสาร</label><input id="invoice-config-header" class="w-full px-3 py-2 rounded-xl soft-input"></div>
                                <div><label class="block font-bold text-slate-700 mb-1">ชื่อหน่วยงาน</label><input id="invoice-config-org" class="w-full px-3 py-2 rounded-xl soft-input"></div>
                                <div class="md:col-span-2"><label class="block font-bold text-slate-700 mb-1">หมายเหตุ / ข้อความท้ายใบแจ้งยอด</label><textarea id="invoice-config-footer" rows="2" class="w-full px-3 py-2 rounded-xl soft-input"></textarea></div>
                            </div>
                            <div class="mt-4 flex flex-wrap items-center gap-3">
                                <img id="invoice-logo-preview" class="w-16 h-16 object-contain rounded-xl border border-amber-200 bg-white p-1" alt="โลโก้ใบแจ้งยอด" />
                                <div class="flex-1 min-w-[180px]"><p class="font-bold text-sm text-slate-700">โลโก้ / รูปภาพบนใบแจ้งยอด</p></div>
                                <input id="invoice-logo-input" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="uploadDocumentLogo('invoice', this)">
                                <button type="button" onclick="document.getElementById('invoice-logo-input').click()" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold"><i class="fa-solid fa-image mr-1"></i> เพิ่มโลโก้ / เปลี่ยนรูป</button>
                            </div>
                            <div class="flex justify-end mt-4"><button type="button" onclick="saveDocumentConfig('invoice')" class="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow"><i class="fa-solid fa-floppy-disk mr-1"></i> บันทึกการตั้งค่าใบแจ้งยอด</button></div>
                        </section>

                        <section class="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                            <h4 class="font-bold text-base text-emerald-900 mb-4"><i class="fa-solid fa-receipt mr-1"></i> ตั้งค่าใบเสร็จรับเงิน</h4>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div><label class="block font-bold text-slate-700 mb-1">หัวข้อเอกสาร</label><input id="receipt-config-header" class="w-full px-3 py-2 rounded-xl soft-input"></div>
                                <div><label class="block font-bold text-slate-700 mb-1">ชื่อหน่วยงาน</label><input id="receipt-config-org" class="w-full px-3 py-2 rounded-xl soft-input"></div>
                                <div><label class="block font-bold text-slate-700 mb-1">หมายเหตุ / ข้อความท้ายใบเสร็จ</label><textarea id="receipt-config-footer" rows="2" class="w-full px-3 py-2 rounded-xl soft-input"></textarea></div>
                                <div><label class="block font-bold text-slate-700 mb-1">ข้อความใต้ลายเซ็นผู้รับเงิน</label><input id="receipt-config-signature" class="w-full px-3 py-2 rounded-xl soft-input"></div>
                            </div>
                            <div class="mt-4 flex flex-wrap items-center gap-3">
                                <img id="receipt-logo-preview" class="w-16 h-16 object-contain rounded-xl border border-emerald-200 bg-white p-1" alt="โลโก้ใบเสร็จ" />
                                <div class="flex-1 min-w-[180px]"><p class="font-bold text-sm text-slate-700">โลโก้ / รูปภาพบนใบเสร็จ</p></div>
                                <input id="receipt-logo-input" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="uploadDocumentLogo('receipt', this)">
                                <button type="button" onclick="document.getElementById('receipt-logo-input').click()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"><i class="fa-solid fa-image mr-1"></i> เพิ่มโลโก้ / เปลี่ยนรูป</button>
                            </div>
                            <div class="flex justify-end mt-4"><button type="button" onclick="saveDocumentConfig('receipt')" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow"><i class="fa-solid fa-floppy-disk mr-1"></i> บันทึกการตั้งค่าใบเสร็จ</button></div>
                        </section>
                    </div>
                </div>
            </div>

            <!-- TAB 1: STUDENTS -->
            <div id="tab-content-students" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-pastelRed">
                    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-3">
                        <h3 class="font-bold text-slate-800"><i class="fa-solid fa-users text-pastelRed"></i> ข้อมูลนักเรียน</h3>
                        <div class="flex gap-2 w-full sm:w-auto">
                            <input type="text" id="student-search" oninput="renderAdminTables()" placeholder="ค้นหาห้อง..." class="px-3 py-1.5 rounded-xl soft-input text-xs w-full sm:w-48">
                            <select id="student-month-filter" onchange="renderAdminTables()" class="px-3 py-1.5 rounded-xl soft-input text-xs"><option value="ALL">ทุกเดือน</option></select>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <span class="text-xs font-bold text-slate-500 mr-1"><i class="fa-solid fa-filter text-pastelRed"></i> ระดับชั้น:</span>
                        <button type="button" onclick="setStudentGradeFilter('ALL')" data-grade="ALL" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-pastelRed text-white shadow-sm">ทั้งหมด</button>
                        <button type="button" onclick="setStudentGradeFilter('ม.1')" data-grade="ม.1" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">ม.1</button>
                        <button type="button" onclick="setStudentGradeFilter('ม.2')" data-grade="ม.2" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">ม.2</button>
                        <button type="button" onclick="setStudentGradeFilter('ม.3')" data-grade="ม.3" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">ม.3</button>
                        <button type="button" onclick="setStudentGradeFilter('ม.4')" data-grade="ม.4" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">ม.4</button>
                        <button type="button" onclick="setStudentGradeFilter('ม.5')" data-grade="ม.5" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">ม.5</button>
                        <button type="button" onclick="setStudentGradeFilter('ม.6')" data-grade="ม.6" class="grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">ม.6</button>
                    </div>

                    <div class="overflow-x-auto rounded-2xl border border-slate-100">
                        <table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-700 font-bold border-b"><tr><th class="p-3">ห้อง</th><th class="p-3">เดือน/ปี</th><th class="p-3 text-right">เลขไฟ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยไฟ</th><th class="p-3 text-right">ค่าไฟ(บาท)</th><th class="p-3 text-right">ยอดรวม(บาท)</th><th class="p-3 text-center">หลักฐาน</th><th class="p-3 text-center">สถานะชำระเงิน</th><th class="p-3 text-center">จัดการ</th></tr></thead><tbody id="student-tbody" class="divide-y divide-slate-100 bg-white"></tbody></table>
                    </div>
                </div>
            </div>

            <!-- TAB 2: TEACHERS -->
            <div id="tab-content-teachers" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-blue-400">
                    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                        <h3 class="font-bold text-slate-800"><i class="fa-solid fa-house-user text-blue-500"></i> ข้อมูลบ้านพักครู</h3>
                        <div class="flex gap-2 w-full sm:w-auto">
                            <select id="teacher-month-filter" onchange="renderAdminTables()" class="px-3 py-1.5 rounded-xl soft-input text-xs"><option value="ALL">ทุกเดือน</option></select>
                        </div>
                    </div>
                    <div class="overflow-x-auto rounded-2xl border border-slate-100">
                        <table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-700 font-bold border-b"><tr><th class="p-3">สถานที่</th><th class="p-3">ประเภท</th><th class="p-3">เดือน/ปี</th><th class="p-3 text-right">เลขไฟ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยไฟ</th><th class="p-3 text-right">ค่าไฟ(บาท)</th><th class="p-3 text-right">เลขน้ำ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยน้ำ</th><th class="p-3 text-right">ค่าน้ำ(บาท)</th><th class="p-3 text-right">ยอดรวม(บาท)</th><th class="p-3 text-center">หลักฐาน</th><th class="p-3 text-center">สถานะชำระเงิน</th><th class="p-3 text-center">จัดการ</th></tr></thead><tbody id="teacher-tbody" class="divide-y divide-slate-100 bg-white"></tbody></table>
                    </div>
                </div>
            </div>
            
            <!-- TAB 3: FOREIGN TEACHERS -->
            <div id="tab-content-foreign" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-indigo-400">
                    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                        <h3 class="font-bold text-slate-800"><i class="fa-solid fa-globe text-indigo-500"></i> ข้อมูลบ้านพักครูต่างชาติ</h3>
                        <div class="flex gap-2 w-full sm:w-auto">
                            <select id="foreign-month-filter" onchange="renderAdminTables()" class="px-3 py-1.5 rounded-xl soft-input text-xs"><option value="ALL">ทุกเดือน</option></select>
                        </div>
                    </div>
                    <div class="overflow-x-auto rounded-2xl border border-slate-100">
                        <table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-700 font-bold border-b"><tr><th class="p-3">สถานที่</th><th class="p-3">ประเภท</th><th class="p-3">เดือน/ปี</th><th class="p-3 text-right">เลขไฟ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยไฟ</th><th class="p-3 text-right">ค่าไฟ(บาท)</th><th class="p-3 text-right">เลขน้ำ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยน้ำ</th><th class="p-3 text-right">ค่าน้ำ(บาท)</th><th class="p-3 text-right">ยอดรวม(บาท)</th><th class="p-3 text-center">หลักฐาน</th><th class="p-3 text-center">สถานะชำระเงิน</th><th class="p-3 text-center">จัดการ</th></tr></thead><tbody id="foreign-tbody" class="divide-y divide-slate-100 bg-white"></tbody></table>
                    </div>
                </div>
            </div>

            <!-- TAB 4: SHOPS -->
            <div id="tab-content-shops" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-purple-400">
                    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                        <h3 class="font-bold text-slate-800"><i class="fa-solid fa-store text-purple-500"></i> ข้อมูลร้านค้า / คาเฟ่</h3>
                        <div class="flex gap-2 w-full sm:w-auto">
                            <select id="shop-month-filter" onchange="renderAdminTables()" class="px-3 py-1.5 rounded-xl soft-input text-xs"><option value="ALL">ทุกเดือน</option></select>
                        </div>
                    </div>
                    <div class="overflow-x-auto rounded-2xl border border-slate-100">
                        <table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-700 font-bold border-b"><tr><th class="p-3">สถานที่</th><th class="p-3">ประเภท</th><th class="p-3">เดือน/ปี</th><th class="p-3 text-right">เลขไฟ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยไฟ</th><th class="p-3 text-right">ค่าไฟ(บาท)</th><th class="p-3 text-right">เลขน้ำ(ก่อน-หลัง)</th><th class="p-3 text-right">หน่วยน้ำ</th><th class="p-3 text-right">ค่าน้ำ(บาท)</th><th class="p-3 text-right">ยอดรวม(บาท)</th><th class="p-3 text-center">หลักฐาน</th><th class="p-3 text-center">สถานะชำระเงิน</th><th class="p-3 text-center">จัดการ</th></tr></thead><tbody id="shop-tbody" class="divide-y divide-slate-100 bg-white"></tbody></table>
                    </div>
                </div>
            </div>

            <!-- TAB 5: CALCULATION -->
            <div id="tab-content-calc" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-amber-400">
                    <div class="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
                        <h3 class="font-bold text-slate-800"><i class="fa-solid fa-calculator text-amber-500"></i> บันทึกยอดเงินสุทธิ และเลขที่เอกสาร</h3>
                        <div class="flex items-center gap-2">
                            <label class="text-xs text-slate-600 font-semibold">เลือกเดือน:</label>
                            <select id="calc-month-filter" onchange="renderAdminTables()" class="px-3 py-1.5 rounded-xl soft-input text-xs font-semibold">
                                <option value="ALL">ทุกเดือน</option>
                            </select>
                        </div>
                    </div>
                    <div class="overflow-x-auto rounded-2xl border border-slate-100">
                        <table class="w-full text-left text-xs"><thead class="bg-amber-50 text-slate-700 font-bold border-b"><tr><th class="p-3">สถานที่</th><th class="p-3">เดือน/ปี</th><th class="p-3">เลขที่มุมขวา</th><th class="p-3 text-right">ค่าไฟ(บาท)</th><th class="p-3 text-right">ค่าน้ำ(บาท)</th><th class="p-3 text-right text-pastelRed">รวมสุทธิ</th><th class="p-3 text-center">อัปเดต</th></tr></thead><tbody id="calc-tbody" class="divide-y divide-slate-100 bg-white"></tbody></table>
                    </div>
                </div>
            </div>

            <!-- TAB 6: INVOICES -->
            <div id="tab-content-invoices" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-amber-500 no-print flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <h3 class="font-bold text-slate-800 text-lg">พิมพ์ใบแจ้งหนี้ (1 หน้า A4 มี 3 ใบ)</h3>
                        <p class="text-xs text-slate-500">เลือกพิมพ์ตามเดือน หรือเลือกติ๊กเฉพาะรายการที่ต้องการพิมพ์ได้</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <select id="invoice-month-filter" onchange="renderInvoices()" class="px-3 py-2 rounded-xl soft-input text-xs font-semibold"><option value="ALL">ทุกเดือน</option></select>
                        <select id="invoice-type-filter" onchange="renderInvoices()" class="px-3 py-2 rounded-xl soft-input text-xs font-semibold"><option value="ALL">ทุกประเภท</option><option value="student">นักเรียน</option><option value="teacher">บ้านพักครู</option><option value="foreign_teacher">บ้านพักครูต่างชาติ</option><option value="shop">ร้านค้า</option></select>
                        <input id="invoice-search" oninput="renderInvoices()" class="px-3 py-2 rounded-xl soft-input text-xs w-40" placeholder="ค้นหาชื่อ/สถานที่">
                        <button type="button" onclick="toggleSelectAll('invoice')" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"><i class="fa-solid fa-check-double mr-1"></i> เลือก/ยกเลิกทั้งหมด</button>
                        <button type="button" onclick="exportToWord('invoices-container', 'ใบแจ้งหนี้')" class="px-3 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow"><i class="fa-solid fa-file-word mr-1"></i> Word ที่เลือก</button>
                        <button type="button" onclick="printSelectedDocuments('invoice')" class="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold text-xs shadow"><i class="fa-solid fa-print mr-1"></i> พิมพ์ / PDF ที่เลือก</button>
                    </div>
                    <div id="invoice-selected-count" class="w-full text-xs font-semibold text-amber-700">เลือกพิมพ์ 0 รายการ</div>
                </div>
                <div id="invoices-print-area" class="space-y-4"><div id="invoices-container" class="space-y-4"></div></div>
            </div>

            <!-- TAB 7: RECEIPTS -->
            <div id="tab-content-receipts" class="admin-tab-content space-y-4 hidden">
                <div class="soft-card rounded-3xl p-6 border-t-4 border-emerald-400 no-print flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <h3 class="font-bold text-slate-800 text-lg">พิมพ์ใบเสร็จรับเงิน (1 หน้า A4 มี 3 ใบ)</h3>
                        <p class="text-xs text-slate-500">เลือกพิมพ์ตามเดือน หรือเลือกติ๊กเฉพาะรายการที่ต้องการพิมพ์ได้</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <select id="receipt-month-filter" onchange="renderReceipts()" class="px-3 py-2 rounded-xl soft-input text-xs font-semibold"><option value="ALL">ทุกเดือน</option></select>
                        <select id="receipt-type-filter" onchange="renderReceipts()" class="px-3 py-2 rounded-xl soft-input text-xs font-semibold"><option value="ALL">ทุกประเภท</option><option value="student">นักเรียน</option><option value="teacher">บ้านพักครู</option><option value="foreign_teacher">บ้านพักครูต่างชาติ</option><option value="shop">ร้านค้า</option></select>
                        <input id="receipt-search" oninput="renderReceipts()" class="px-3 py-2 rounded-xl soft-input text-xs w-40" placeholder="ค้นหาชื่อ/สถานที่">
                        <button type="button" onclick="toggleSelectAll('receipt')" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"><i class="fa-solid fa-check-double mr-1"></i> เลือก/ยกเลิกทั้งหมด</button>
                        <button type="button" onclick="exportToWord('receipts-container', 'ใบเสร็จรับเงิน')" class="px-3 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow"><i class="fa-solid fa-file-word mr-1"></i> Word ที่เลือก</button>
                        <button type="button" onclick="printSelectedDocuments('receipt')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow"><i class="fa-solid fa-print mr-1"></i> พิมพ์ / PDF ที่เลือก</button>
                    </div>
                    <div id="receipt-selected-count" class="w-full text-xs font-semibold text-emerald-700">เลือกพิมพ์ 0 รายการ</div>
                </div>
                <div id="print-area" class="space-y-4"><div id="receipts-container" class="space-y-4"></div></div>
            </div>
        </div>
    </main>

    <div id="print-job" class="print-job" aria-hidden="true"></div>

    <!-- LOGIC -->
    <script>
        let appData = [], adminToken = '', currentMode = 'user', currentAdminTab = 'dashboard';
        let selectedStudentGrade = 'ALL';
        let currentPreviewDocument = null;
        let schoolLogoBase64 = '';
        let appConfig = {
            studentRooms:[], teacherRooms:[], foreignTeacherRooms:[], shopRooms:[], locations:[], 
            instStudent: "ชี้แจงข้อปฏิบัติการชำระค่าไฟฟ้าประจำห้องเรียน\nข้อ 1: ให้นักเรียนกรอกหมายเลขมาตรไฟฟ้า ลงในแบบฟอร์มนี้ ภายในช่วงวันที่ 25 ถึง สิ้นเดือน ของทุกเดือน\nข้อ 2: ทุกวันสิ้นเดือนงานการเงินจะแจ้งยอดชำระค่าไฟฟ้าประจำเดือนนั้นๆให้ทราบ โดยแจกใบแจ้งยอดชำระให้แก่นักเรียน\nข้อ 3: ให้นักเรียนชำระเงิน(เงินสด)ที่ห้องการเงินตามยอดที่ระบุ ภายในสัปดาห์แรกของเดือนถัดไป (วันที่ 1-7) พร้อมกรอกข้อมูลการชำระด้วยตัวเองทุกครั้ง\nข้อ 4: นักเรียนสามารถรับใบเสร็จค่าไฟฟ้าของห้องเรียนได้ในเดือนถัดไป",
            instTeacher: "ชี้แจงข้อปฏิบัติการชำระค่าไฟฟ้า สำหรับบ้านพักครู คาเฟ่ และร้านค้าโรงอาหาร\n1. กรอกหมายเลขมาตรไฟฟ้า และน้ำประปา ลงในแบบฟอร์มนี้ ภายในช่วงวันที่ 25 ถึง สิ้นเดือน ของทุกเดือน\n2. ทุกวันสิ้นเดือนงานการเงินจะแจ้งยอดชำระค่าไฟฟ้าประจำเดือนนั้นๆให้ทราบ โดยแจกใบแจ้งยอดชำระ\n3. สามารถชำระเงิน(เงินสด)ที่ห้องการเงินตามยอดที่ระบุ ภายในสัปดาห์แรกของเดือนถัดไป (วันที่ 1-7)\n4. สามารถรับใบเสร็จค่าไฟฟ้าและค่าน้ำประปาได้ในเดือนถัดไป",
            invoiceHeader: 'ใบแจ้งยอดค่าไฟฟ้าและค่าน้ำประปา',
            invoiceOrganization: 'โรงเรียนท่าวังผาพิทยาคม',
            invoiceFooter: 'กรุณาชำระเงินที่งานการเงินภายในสัปดาห์แรกของเดือนถัดไป',
            receiptHeader: 'ใบเสร็จรับเงิน',
            receiptOrganization: 'โรงเรียนท่าวังผาพิทยาคม',
            receiptFooter: 'ขอบคุณที่ชำระเงิน',
            receiptSignature: 'ผู้รับเงิน / งานการเงิน โรงเรียนท่าวังผาพิทยาคม',
            invoiceLogoData: '', receiptLogoData: ''
        };
        let activeMonthOptions = [];

        /* ================= CLOUDFLARE D1 API HELPER ================= */
        async function callApi(action, payload = {}) {
            const response = await fetch('/api', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, payload, token: adminToken })
            });
            const json = await response.json();
            if (!response.ok || !json.ok) {
                throw new Error(json.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
            }
            return json.data;
        }

        /* ================= CLIENT-SIDE IMAGE COMPRESSION ================= */
        function compressImageToBase64(file, maxWidth = 1024, quality = 0.78) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const img = new Image();
                    img.onload = function() {
                        const canvas = document.createElement('canvas');
                        let width = img.width;
                        let height = img.height;
                        if (width > maxWidth) {
                            height = Math.round((height * maxWidth) / width);
                            width = maxWidth;
                        }
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);
                        resolve(canvas.toDataURL('image/jpeg', quality));
                    };
                    img.onerror = reject;
                    img.src = event.target.result;
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        }

        window.onload = async function() {
            showLoadingState(true);
            try {
                const [records, cfg, months] = await Promise.all([
                    callApi('getRecords'),
                    callApi('getAppConfig'),
                    callApi('getActiveMonths')
                ]);

                appData = records || [];
                appConfig = Object.assign(appConfig, cfg || {});
                schoolLogoBase64 = appConfig.invoiceLogoData || appConfig.receiptLogoData || '';

                document.getElementById('inst-student').value = appConfig.instStudent;
                document.getElementById('inst-teacher').value = appConfig.instTeacher;
                document.getElementById('invoice-config-header').value = appConfig.invoiceHeader || 'ใบแจ้งยอดค่าไฟฟ้าและค่าน้ำประปา';
                document.getElementById('invoice-config-org').value = appConfig.invoiceOrganization || 'โรงเรียนท่าวังผาพิทยาคม';
                document.getElementById('invoice-config-footer').value = appConfig.invoiceFooter || '';
                document.getElementById('receipt-config-header').value = appConfig.receiptHeader || 'ใบเสร็จรับเงิน';
                document.getElementById('receipt-config-org').value = appConfig.receiptOrganization || 'โรงเรียนท่าวังผาพิทยาคม';
                document.getElementById('receipt-config-footer').value = appConfig.receiptFooter || '';
                document.getElementById('receipt-config-signature').value = appConfig.receiptSignature || 'ผู้รับเงิน / งานการเงิน';
                setDocumentLogoPreview('invoice', appConfig.invoiceLogoData || schoolLogoBase64);
                setDocumentLogoPreview('receipt', appConfig.receiptLogoData || schoolLogoBase64);

                activeMonthOptions = (months && months.length) ? months : ['ต.ค. 2569'];
                renderMonthOptions(activeMonthOptions);
                populateFormOptions();
                renderConfigList();
                showLoadingState(false);
                autoFetchPreviousMonthData('room');
                renderPublicStatusTable();
                renderAdminTables();
            } catch (e) {
                showLoadingState(false);
                console.error(e);
                document.getElementById('public-status-tbody').innerHTML = `<tr><td colspan="11" class="text-center text-rose-600 p-4">เชื่อมต่อฐานข้อมูล Cloudflare D1 ไม่สำเร็จ: ${escapeHtml(e.message)}</td></tr>`;
            }
        };

        const statusMap = { 
            'ค้างชำระ / รอชำระ': { text: 'ค้างชำระ / รอชำระ', color: 'bg-rose-100 text-rose-700' }, 
            'รอผลักเงิน/ชำระแล้ว': { text: 'รอผลักเงิน/ชำระแล้ว', color: 'bg-amber-100 text-amber-700' }, 
            'นำฝากสำเร็จ': { text: 'นำฝากสำเร็จ', color: 'bg-blue-100 text-blue-700' }, 
            'ออกใบเสร็จ': { text: 'ออกใบเสร็จ', color: 'bg-emerald-100 text-emerald-700' } 
        };
        function getStatusUI(s) { const c = statusMap[s] || statusMap['ค้างชำระ / รอชำระ']; return `<span class="px-2.5 py-1 rounded-full text-xs font-bold ${c.color}">${c.text}</span>`; }
        function showLoadingState(loading) { const el=document.getElementById('public-status-tbody'); if(loading&&el) el.innerHTML='<tr><td colspan="11" class="text-center text-slate-500 p-4">กำลังโหลดข้อมูลจาก Cloudflare D1...</td></tr>'; }
        function escapeHtml(v) { return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

        /* ================= ฟังก์ชันเปิดดูรูปหลักฐาน ================= */
        function hasValidImage(item) {
            const url = String(item?.imgUrl || '').trim();
            return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/');
        }

        function getEvidenceButtonHtml(item) {
            if (!hasValidImage(item)) {
                return `<span class="text-slate-300 text-[11px]">ไม่มีรูป</span>`;
            }
            return `<button type="button" onclick="openImageModal(${Number(item.id)})" class="px-2.5 py-1 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-100 border border-pink-200 font-bold text-[11px] inline-flex items-center gap-1 transition"><i class="fa-solid fa-image"></i> ดูรูป</button>`;
        }

        function openImageModal(id) {
            const item = appData.find(d => Number(d.id) === Number(id));
            if (!item || !hasValidImage(item)) {
                showToast('ไม่พบรูปภาพหลักฐานสำหรับรายการนี้', 'info');
                return;
            }
            const url = String(item.imgUrl).trim();
            document.getElementById('image-viewer-title').textContent = `หลักฐานมิเตอร์: ${item.room}`;
            document.getElementById('image-viewer-subtitle').textContent = `ประจำเดือน ${item.month} | เลขไฟ ${item.elecPrev} → ${item.elecCurr}`;
            document.getElementById('image-viewer-img').src = url;
            const extLink = document.getElementById('image-viewer-external');
            if (url.startsWith('http')) {
                extLink.href = url;
                extLink.classList.remove('hidden');
            } else {
                extLink.classList.add('hidden');
            }
            document.getElementById('image-viewer-modal').classList.remove('hidden');
        }

        function closeImageModal() {
            document.getElementById('image-viewer-modal').classList.add('hidden');
            document.getElementById('image-viewer-img').src = '';
        }

        /* ================= เรียงเดือนปัจจุบัน / เดือนล่าสุดเป็นอันดับแรก ================= */
        function getMonthOrderScore(monthStr) {
            const key = monthSortKey(monthStr);
            if (key !== null) return key;
            const idx = activeMonthOptions.indexOf(String(monthStr || '').trim());
            return idx !== -1 ? idx : -1;
        }

        function sortRecordsLatestMonthFirst(list, statusPriority) {
            return [...list].sort((a, b) => {
                const mDiff = getMonthOrderScore(b.month) - getMonthOrderScore(a.month);
                if (mDiff !== 0) return mDiff;
                const sDiff = (statusPriority[a.status] || 5) - (statusPriority[b.status] || 5);
                if (sDiff !== 0) return sDiff;
                return String(a.room || '').localeCompare(String(b.room || ''), 'th', { numeric: true });
            });
        }

        /* ================= ปุ่มเลือกระดับชั้น ม.1 - ม.6 ================= */
        function setStudentGradeFilter(grade) {
            selectedStudentGrade = grade;
            document.querySelectorAll('.grade-filter-btn').forEach(btn => {
                const isActive = btn.dataset.grade === grade;
                btn.className = isActive
                    ? 'grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-pastelRed text-white shadow-sm'
                    : 'grade-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200';
            });
            renderAdminTables();
        }

        function matchesStudentGrade(roomName, grade) {
            if (!grade || grade === 'ALL') return true;
            const cleanRoom = String(roomName || '').replace(/\s+/g, '');
            const cleanGrade = String(grade).replace(/\s+/g, '');
            return cleanRoom.startsWith(cleanGrade + '/') || cleanRoom === cleanGrade;
        }

        async function refreshAdminData(silent = false) {
            const icon = document.getElementById('refresh-icon');
            if (icon) icon.classList.add('fa-spin');
            if (!silent) showToast('กำลังดึงข้อมูลล่าสุดจาก Cloudflare D1...', 'info');
            try {
                const records = await callApi('getRecords');
                appData = Array.isArray(records) ? records : [];
                renderAdminTables();
                renderPublicStatusTable();
                autoFetchPreviousMonthData('month');
                if (!silent) showToast(`รีเฟรชเรียบร้อย พบข้อมูล ${appData.length} รายการ`, 'success');
            } catch (err) {
                if (!silent) showToast('รีเฟรชข้อมูลไม่สำเร็จ: ' + err.message, 'error');
            } finally {
                if (icon) icon.classList.remove('fa-spin');
            }
        }

        async function syncAllToSheets() {
            if (!adminToken) return;
            if (!confirm('ยืนยันส่งข้อมูลทั้งหมดจาก Cloudflare D1 ไปอัปเดตลง Google Sheets?')) return;
            showToast('กำลังซิงก์ข้อมูลทั้งหมดลง Google Sheets...', 'info');
            try {
                const res = await callApi('adminSyncAllToSheets');
                showToast(`ซิงก์ข้อมูลลง Google Sheets สำเร็จ (${res.count} รายการ)`, 'success');
            } catch (err) {
                showToast('ซิงก์ไม่สำเร็จ: ' + err.message, 'error');
            }
        }

        async function importFromSheets() {
            if (!adminToken) return;
            if (!confirm('ยืนยันดึงข้อมูลเก่าจาก Google Sheets มาเก็บใน Cloudflare D1?')) return;
            showToast('กำลังดึงข้อมูลจาก Google Sheets เข้า D1...', 'info');
            try {
                const res = await callApi('adminImportFromSheets');
                appData = res.records || [];
                appConfig = Object.assign(appConfig, res.config || {});
                activeMonthOptions = res.months || activeMonthOptions;
                renderMonthOptions(activeMonthOptions);
                populateFormOptions();
                renderConfigList();
                renderAdminTables();
                renderPublicStatusTable();
                showToast(`นำเข้าข้อมูลจาก Sheets สำเร็จ ${res.importedCount} รายการ`, 'success');
            } catch (err) {
                showToast('ดึงข้อมูลไม่สำเร็จ: ' + err.message, 'error');
            }
        }

        function arabicToThaiBahtText(number) {
            number = parseFloat(number);
            if (isNaN(number)) return '';
            number = number.toFixed(2);
            let [baht, satang] = number.split('.');
            const numbers = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
            const units = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];
            function convert(str) {
                let text = '';
                let len = str.length;
                for (let i = 0; i < len; i++) {
                    let digit = parseInt(str.charAt(i));
                    let pos = len - i - 1;
                    if (digit !== 0) {
                        if (pos === 1 && digit === 1) text += 'สิบ';
                        else if (pos === 1 && digit === 2) text += 'ยี่สิบ';
                        else if (pos === 0 && digit === 1 && len > 1) text += 'เอ็ด';
                        else text += numbers[digit] + units[pos];
                    }
                }
                return text;
            }
            let result = parseInt(baht) === 0 ? 'ศูนย์บาท' : convert(baht) + 'บาท';
            result += parseInt(satang) === 0 ? 'ถ้วน' : convert(satang) + 'สตางค์';
            return '(' + result + ')';
        }

        function renderMonthOptions(months) {
            const mOpts = `<option value="ALL">ทั้งหมด</option>` + months.map(m => `<option value="${m}">${m}</option>`).join('');
            const publicFilter = document.getElementById('public-month-filter');
            if (publicFilter) { publicFilter.innerHTML = mOpts; publicFilter.value = "ALL"; }

            const formMonthSelect = document.getElementById('form-month');
            if (formMonthSelect) formMonthSelect.innerHTML = months.map(m => `<option value="${m}">${m}</option>`).join('');

            const sFilt = document.getElementById('student-month-filter'); 
            if (sFilt) sFilt.innerHTML = `<option value="ALL">ทุกเดือน</option>` + months.map(m => `<option value="${m}">${m}</option>`).join('');
            
            const aList = document.getElementById('admin-month-list');
            if (aList) aList.innerHTML = months.length ? months.map(m => `<li class="flex justify-between items-center p-2.5 px-4 hover:bg-pink-50 text-sm font-medium text-slate-700"><span>${m}</span><button onclick="removeMonthOption('${m}')" class="text-rose-500 p-1"><i class="fa-solid fa-trash"></i></button></li>`).join('') : '<li class="p-3 text-center text-xs">ไม่มีข้อมูล</li>';

            updatePrintMonthOptions();
        }

        async function addMonthOption() {
            if(!adminToken) return;
            const input = document.getElementById('new-month-input'), val = input.value.trim();
            if(!val) return;
            input.disabled = true;
            showToast('กำลังบันทึก...', 'info');
            try {
                await callApi('addMonthToSheet', { month: val });
                input.value = '';
                const r = await callApi('getActiveMonths');
                activeMonthOptions = r;
                renderMonthOptions(r);
                showToast('เพิ่มสำเร็จ', 'success');
            } catch (e) {
                showToast('เพิ่มไม่สำเร็จ: ' + e.message, 'error');
            } finally {
                input.disabled = false;
            }
        }

        async function removeMonthOption(m) {
            if(!adminToken || !confirm(`ลบเดือน ${m}?`)) return;
            try {
                await callApi('removeMonthFromSheet', { month: m });
                const r = await callApi('getActiveMonths');
                activeMonthOptions = r;
                renderMonthOptions(r);
                showToast('ลบสำเร็จ', 'success');
            } catch (e) {
                showToast('ลบไม่สำเร็จ: ' + e.message, 'error');
            }
        }

        function updateWaterPlaceholders() {
            const isForeign = document.getElementById('category-foreign-teacher').checked;
            document.getElementById('water-prev').placeholder = isForeign ? "เช่น 19-24" : "";
            document.getElementById('water-curr').placeholder = isForeign ? "เช่น 19-24" : "";
        }

        function populateFormOptions() {
            const isStudent = document.getElementById('category-student').checked;
            const isTeacher = document.getElementById('category-teacher').checked;
            const isForeign = document.getElementById('category-foreign-teacher').checked;
            const rSelect = document.getElementById('form-room'), prevR = rSelect.value;

            let rooms = isStudent ? appConfig.studentRooms : (isTeacher ? appConfig.teacherRooms : (isForeign ? appConfig.foreignTeacherRooms : appConfig.shopRooms));
            rSelect.innerHTML = '<option value="">-- เลือก --</option>' + (rooms||[]).map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
            if((rooms||[]).includes(prevR)) rSelect.value = prevR;

            const locSelect = document.getElementById('form-location'), prevL = locSelect.value;
            locSelect.innerHTML = '<option value="">-- เลือกปีการศึกษา --</option>' + (appConfig.locations||[]).map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
            if((appConfig.locations||[]).includes(prevL)) locSelect.value = prevL;

            const needsWater = !isStudent;
            document.getElementById('water-box-container').classList.toggle('hidden', !needsWater);
            document.getElementById('water-prev').required = needsWater; 
            document.getElementById('water-curr').required = needsWater;

            updateWaterPlaceholders();
            document.getElementById('instruction-container').innerText = isStudent ? appConfig.instStudent : appConfig.instTeacher;
            autoFetchPreviousMonthData();
        }

        function handleCategoryChange() {
            const isStudent = document.getElementById('category-student').checked;
            const yearWrap = document.getElementById('year-select-wrap');
            if (!isStudent) { 
                yearWrap.classList.add('hidden'); 
                document.getElementById('form-location').removeAttribute('required'); 
            } else { 
                yearWrap.classList.remove('hidden'); 
                document.getElementById('form-location').setAttribute('required', 'required'); 
            }
            populateFormOptions();
            autoFetchPreviousMonthData('room');
            renderPublicStatusTable();
        }

        function renderConfigList() {
            const b = document.getElementById('config-list'); if(!b) return; b.innerHTML='';
            const gs = [
                ['studentRoom','ห้องนักเรียน',appConfig.studentRooms||[]], 
                ['teacherRoom','บ้านพักครู',appConfig.teacherRooms||[]], 
                ['foreignTeacherRoom','บ้านพักครูต่างชาติ',appConfig.foreignTeacherRooms||[]], 
                ['shopRoom','ร้านค้า',appConfig.shopRooms||[]], 
                ['location','ปีการศึกษา (นักเรียน)',appConfig.locations||[]]
            ];
            gs.forEach(g => {
                const p = document.createElement('div'); p.className='border rounded-xl p-3 bg-white'; p.innerHTML = `<b class="text-sm text-slate-700">${g[1]}</b>`;
                g[2].forEach(v => { const r=document.createElement('div'); r.className='flex justify-between items-center py-1 text-sm border-b border-slate-50'; r.innerHTML=`<span>${escapeHtml(v)}</span><button onclick="deleteConfigItem('${g[0]}','${escapeHtml(v)}')" class="text-rose-500 font-bold text-xs">ลบ</button>`; p.appendChild(r); });
                b.appendChild(p);
            });
        }

        async function addConfigItem() {
            if(!adminToken) return;
            const k = document.getElementById('config-kind').value, v = document.getElementById('config-value').value.trim();
            if(!v) return;
            try {
                const r = await callApi('adminSaveConfigItem', { kind: k, value: v });
                appConfig = Object.assign(appConfig, r.config);
                document.getElementById('config-value').value = '';
                populateFormOptions();
                renderConfigList();
                showToast('เพิ่มสำเร็จ', 'success');
            } catch (e) {
                showToast('เพิ่มไม่สำเร็จ: ' + e.message, 'error');
            }
        }

        async function deleteConfigItem(k, v) {
            if(!adminToken || !confirm(`ลบ ${v}?`)) return;
            try {
                const r = await callApi('adminDeleteConfigItem', { kind: k, value: v });
                appConfig = Object.assign(appConfig, r.config);
                populateFormOptions();
                renderConfigList();
                showToast('ลบสำเร็จ', 'info');
            } catch (e) {
                showToast('ลบไม่สำเร็จ: ' + e.message, 'error');
            }
        }

        async function saveInstructions() {
            if(!adminToken) return;
            try {
                const r = await callApi('adminSaveInstructions', {
                    instStudent: document.getElementById('inst-student').value,
                    instTeacher: document.getElementById('inst-teacher').value
                });
                appConfig = Object.assign(appConfig, r.config);
                populateFormOptions();
                showToast('บันทึกคำชี้แจงสำเร็จ', 'success');
            } catch (e) {
                showToast('บันทึกไม่สำเร็จ: ' + e.message, 'error');
            }
        }

        function monthSortKey(value) {
            const text = String(value || '').replace(/\s+/g, '').replace(/\./g, '');
            const match = text.match(/^([^0-9]+)(\d{4})$/);
            if (!match) return null;
            const monthMap = {'มค':1,'มกราคม':1,'กพ':2,'กุมภาพันธ์':2,'มีค':3,'มีนาคม':3,'เมย':4,'เมษายน':4,'พค':5,'พฤษภาคม':5,'มิย':6,'มิถุนายน':6,'กค':7,'กรกฎาคม':7,'สค':8,'สิงหาคม':8,'กย':9,'กันยายน':9,'ตค':10,'ตุลาคม':10,'พย':11,'พฤศจิกายน':11,'ธค':12,'ธันวาคม':12};
            const month = monthMap[match[1]];
            return month ? Number(match[2]) * 12 + month : null;
        }

        function setFormRecordSummary(record) {
            const elec = record ? Number(record.calcElec || 0) : 0;
            const water = record ? Number(record.calcWater || 0) : 0;
            const total = elec + water;
            const money = value => (Number(value) || 0).toLocaleString('th-TH', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' บาท';
            const put = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
            put('form-elec-amount', money(elec));
            put('form-water-amount', money(water));
            put('form-total-amount', money(total));
            const status = document.getElementById('form-record-status');
            const note = document.getElementById('form-record-note');
            if (record) {
                if (status) { status.textContent = record.status || 'บันทึกแล้ว'; status.className = 'px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700'; }
                if (note) note.textContent = `มีข้อมูลเดือน ${record.month} ที่บันทึกแล้ว · เลขไฟ ${record.elecPrev} → ${record.elecCurr} · เลขน้ำ ${record.waterPrev || '-'} → ${record.waterCurr || '-'}`;
            } else {
                if (status) { status.textContent = 'ยังไม่มีข้อมูลเดือนนี้'; status.className = 'px-3 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600'; }
                if (note) note.textContent = 'ยังไม่มีรายการของสถานที่และเดือนนี้';
            }
        }

        function autoFetchPreviousMonthData(source = 'room') {
            const room = document.getElementById('form-room').value;
            const monthSelect = document.getElementById('form-month');
            const isStudent = document.getElementById('category-student').checked;
            const isTeacher = document.getElementById('category-teacher').checked;
            const isForeign = document.getElementById('category-foreign-teacher').checked;
            const selectedType = isStudent ? 'student' : (isTeacher ? 'teacher' : (isForeign ? 'foreign_teacher' : 'shop'));

            if (!room) {
                document.getElementById('elec-prev').value = 0;
                document.getElementById('elec-curr').value = '';
                document.getElementById('water-prev').value = '';
                document.getElementById('water-curr').value = '';
                setFormRecordSummary(null);
                calculateUnits();
                return;
            }

            const records = appData.filter(d => {
                const sameRoom = String(d.room || '').trim() === String(room).trim();
                const sameType = selectedType === 'shop' ? (d.type === 'shop' || d.type === 'Market') : d.type === selectedType;
                return sameRoom && sameType;
            });

            if (source === 'room' && records.length && activeMonthOptions.length) {
                const dated = records.map(record => ({record, key:monthSortKey(record.month)})).filter(x => x.key !== null).sort((a,b) => a.key-b.key);
                if (dated.length) {
                    const nextKey = dated[dated.length - 1].key + 1;
                    const nextMonth = activeMonthOptions.find(m => monthSortKey(m) === nextKey);
                    if (nextMonth) monthSelect.value = nextMonth;
                }
            }

            const selectedMonth = monthSelect.value;
            const selectedKey = monthSortKey(selectedMonth);
            const currentRecord = records.find(d => String(d.month || '').trim() === String(selectedMonth || '').trim()) || null;
            let previousRecord = null;
            if (selectedKey !== null) {
                const previousKey = selectedKey - 1;
                previousRecord = records.filter(d => monthSortKey(d.month) === previousKey).sort((a,b) => Number(a.id || 0) - Number(b.id || 0)).pop() || null;
            } else if (activeMonthOptions.length) {
                const currentIndex = activeMonthOptions.indexOf(selectedMonth);
                if (currentIndex > 0) previousRecord = records.filter(d => activeMonthOptions.indexOf(d.month) === currentIndex - 1).pop() || null;
            }

            if (currentRecord) {
                document.getElementById('elec-prev').value = currentRecord.elecPrev ?? 0;
                document.getElementById('elec-curr').value = currentRecord.elecCurr ?? '';
                document.getElementById('water-prev').value = currentRecord.waterPrev ?? '';
                document.getElementById('water-curr').value = currentRecord.waterCurr ?? '';
                setFormRecordSummary(currentRecord);
            } else {
                document.getElementById('elec-prev').value = previousRecord ? (previousRecord.elecCurr ?? 0) : 0;
                document.getElementById('elec-curr').value = '';
                document.getElementById('water-prev').value = previousRecord ? (previousRecord.waterCurr ?? '') : '';
                document.getElementById('water-curr').value = '';
                setFormRecordSummary(null);
            }
            calculateUnits();
        }

        function calculateUnits() {
            const ep=parseFloat(document.getElementById('elec-prev').value)||0, ec=parseFloat(document.getElementById('elec-curr').value)||0;
            const wp=document.getElementById('water-prev').value, wc=document.getElementById('water-curr').value;
            document.getElementById('elec-units-display').innerText = `${Math.max(0,ec-ep).toLocaleString()} หน่วย`;
            if(wp !== '' && wc !== '' && !wp.includes('-') && !wc.includes('-') && !isNaN(Number(wp)) && !isNaN(Number(wc))) {
                document.getElementById('water-units-display').innerText = `${Math.max(0, Number(wc) - Number(wp)).toLocaleString()} หน่วย`;
            } else {
                document.getElementById('water-units-display').innerText = `(รอการคำนวณ)`;
            }
        }

        async function handleFormSubmit(e) {
            e.preventDefault();
            const isStudent = document.getElementById('category-student').checked;
            const isTeacher = document.getElementById('category-teacher').checked;
            const isForeign = document.getElementById('category-foreign-teacher').checked;
            const typeVal = isStudent ? 'student' : (isTeacher ? 'teacher' : (isForeign ? 'foreign_teacher' : 'shop'));
            
            const ep = Number(document.getElementById('elec-prev').value), ec = Number(document.getElementById('elec-curr').value);
            const wp = !isStudent ? document.getElementById('water-prev').value : ''; 
            const wc = !isStudent ? document.getElementById('water-curr').value : '';
            
            if (ep<0||ec<ep) { showToast('เลขไฟเดือนนี้ต้องมากกว่าหรือเท่ากับเดือนก่อน', 'error'); return; }
            if (!wp.includes('-') && !wc.includes('-') && !isNaN(Number(wp)) && !isNaN(Number(wc))) {
                if (Number(wp) < 0 || Number(wc) < Number(wp)) { showToast('เลขน้ำเดือนนี้ต้องมากกว่าเดือนก่อน', 'error'); return; }
            }
            
            const fileInput = document.getElementById('form-image');
            const btn = e.target.querySelector('button[type="submit"]');
            btn.disabled = true;

            try {
                let imgBase64 = '';
                if (fileInput.files && fileInput.files[0]) {
                    showToast('กำลังย่อขนาดรูปภาพและบันทึกข้อมูล...', 'info');
                    imgBase64 = await compressImageToBase64(fileInput.files[0]);
                } else {
                    showToast('กำลังบันทึกข้อมูล...', 'info');
                }

                const record = {
                    room: document.getElementById('form-room').value,
                    month: document.getElementById('form-month').value,
                    location: isStudent ? document.getElementById('form-location').value : '',
                    elecPrev: ep, elecCurr: ec, waterPrev: wp, waterCurr: wc,
                    type: typeVal, status: 'ค้างชำระ / รอชำระ', calcElec: 0, calcWater: 0,
                    imgUrl: imgBase64 || ''
                };

                const res = await callApi('saveRecord', { record });
                appData = res.records || [];
                showToast(res.message || 'บันทึกเรียบร้อย (กำลังซิงก์ลง Google Sheets อัตโนมัติ)', 'success');
                renderPublicStatusTable();
                renderAdminTables();
                fileInput.value = '';
                autoFetchPreviousMonthData('room');
            } catch (err) {
                showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
            } finally {
                btn.disabled = false;
            }
        }

        function renderPublicStatusTable() {
            const filterEl = document.getElementById('public-month-filter');
            const filter = filterEl ? filterEl.value : 'ALL';
            const tbody = document.getElementById('public-status-tbody'); 
            if (!tbody) return;
            tbody.innerHTML = '';

            const isStudent = document.getElementById('category-student').checked;
            const isTeacher = document.getElementById('category-teacher').checked;
            const isForeign = document.getElementById('category-foreign-teacher').checked;
            const selectedType = isStudent ? 'student' : (isTeacher ? 'teacher' : (isForeign ? 'foreign_teacher' : 'shop'));

            let filteredData = appData.filter(d => selectedType === 'shop' ? (d.type === 'shop' || d.type === 'Market') : d.type === selectedType);
            if (filter && filter !== 'ALL') filteredData = filteredData.filter(d => d.month === filter);

            if (filteredData.length === 0) {
                tbody.innerHTML = '<tr><td colspan="11" class="text-center text-slate-500 p-4 text-sm">ยังไม่มีข้อมูลการบันทึกในประเภทนี้</td></tr>';
                return;
            }

            const sortedData = sortRecordsLatestMonthFirst(filteredData, {});
            sortedData.forEach(rec => {
                const isStudentRoom = rec.type === 'student';
                const totalAmt = ((Number(rec.calcElec) || 0) + (Number(rec.calcWater) || 0)).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                tbody.innerHTML += `<tr class="hover:bg-slate-50 transition">
                    <td class="p-3.5 font-bold whitespace-nowrap">${escapeHtml(rec.room)}</td>
                    <td class="p-3.5 whitespace-nowrap">${escapeHtml(rec.month)}</td>
                    <td class="p-3.5 text-center whitespace-nowrap"><span class="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">กรอกแล้ว</span></td>
                    <td class="p-3.5 text-center whitespace-nowrap">${getStatusUI(rec.status)}</td>
                    <td class="p-3.5 text-right">${Number(rec.elecPrev || 0).toLocaleString('th-TH')}</td>
                    <td class="p-3.5 text-right font-semibold">${Number(rec.elecCurr || 0).toLocaleString('th-TH')}</td>
                    <td class="p-3.5 text-right font-semibold text-amber-700">${Number(rec.elecUnits || 0).toLocaleString('th-TH')}</td>
                    <td class="p-3.5 text-right">${isStudentRoom ? '—' : escapeHtml(rec.waterPrev || '—')}</td>
                    <td class="p-3.5 text-right font-semibold">${isStudentRoom ? '—' : escapeHtml(rec.waterCurr || '—')}</td>
                    <td class="p-3.5 text-right font-semibold text-cyan-700">${isStudentRoom ? '—' : escapeHtml(rec.waterUnits || '0')}</td>
                    <td class="p-3.5 text-right font-bold text-slate-800">${totalAmt}</td>
                </tr>`;
            });
        }

        function switchMode(m) {
            currentMode = m; if (m !== 'admin') adminToken = '';
            document.getElementById('public-view').classList.toggle('hidden', m==='admin'); document.getElementById('admin-view').classList.toggle('hidden', m!=='admin');
            document.getElementById('current-mode-badge').innerHTML = m==='admin' ? `<span class="w-2 h-2 rounded-full bg-pastelRed animate-pulse"></span><span>โหมดแอดมิน</span>` : `<span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span><span>โหมดทั่วไป</span>`;
            document.getElementById('auth-btn-text').innerText = m==='admin' ? "ออกระบบแอดมิน" : "เข้าสู่ระบบแอดมิน";
            if(m==='admin') { switchAdminTab(currentAdminTab || 'dashboard'); } else { renderPublicStatusTable(); autoFetchPreviousMonthData('month'); }
        }
        function openLoginModal() { if(currentMode==='admin'){switchMode('user');showToast('ออกระบบแอดมินแล้ว','info');} else document.getElementById('login-modal').classList.remove('hidden'); }
        function closeLoginModal() { document.getElementById('login-modal').classList.add('hidden'); }
        function closeEditModal() { document.getElementById('edit-modal').classList.add('hidden'); }
        
        async function handleLogin(e) {
            e.preventDefault();
            const btn = e.target.querySelector('button');
            btn.disabled = true;
            try {
                const res = await callApi('adminLogin', {
                    username: document.getElementById('login-id').value,
                    password: document.getElementById('login-pass').value
                });
                if (res && res.ok) {
                    adminToken = res.token;
                    closeLoginModal();
                    switchMode('admin');
                    showToast('เข้าสู่ระบบสำเร็จ', 'success');
                } else {
                    showToast('รหัสไม่ถูกต้อง', 'error');
                }
            } catch (err) {
                showToast('เข้าสู่ระบบไม่สำเร็จ: ' + err.message, 'error');
            } finally {
                btn.disabled = false;
            }
        }

        function switchAdminTab(t) { 
            currentAdminTab = t;
            document.querySelectorAll('.admin-tab-btn').forEach(b => b.className="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"); 
            document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden')); 
            const btn = document.getElementById(`tab-btn-${t}`);
            if(btn) btn.className="admin-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-pastelRed text-white whitespace-nowrap"; 
            const content = document.getElementById(`tab-content-${t}`);
            if(content) content.classList.remove('hidden'); 
            renderAdminTables();
            refreshAdminData(true);
        }

        function openEditModal(id) {
            const item = appData.find(d => d.id === id);
            if (!item) return;
            document.getElementById('edit-id').value = item.id;
            document.getElementById('edit-room').value = item.room || '';
            document.getElementById('edit-type').value = item.type || 'student';
            document.getElementById('edit-month').value = item.month || '';
            document.getElementById('edit-elec-prev').value = item.elecPrev !== undefined ? item.elecPrev : 0;
            document.getElementById('edit-elec-curr').value = item.elecCurr !== undefined ? item.elecCurr : 0;
            document.getElementById('edit-water-prev').value = item.waterPrev || '';
            document.getElementById('edit-water-curr').value = item.waterCurr || '';
            document.getElementById('edit-elec-units').value = item.elecUnits !== undefined ? item.elecUnits : '';
            document.getElementById('edit-water-units').value = item.waterUnits !== undefined ? item.waterUnits : '';
            document.getElementById('edit-calc-elec').value = item.calcElec || 0;
            document.getElementById('edit-calc-water').value = item.calcWater || 0;
            document.getElementById('edit-status').value = item.status || 'ค้างชำระ / รอชำระ';
            document.getElementById('edit-receipt-no').value = item.receiptNo || '';

            const imgWrap = document.getElementById('edit-image-preview-wrap');
            const imgBtn = document.getElementById('edit-view-image-btn');
            if (hasValidImage(item)) {
                imgWrap.classList.remove('hidden');
                imgBtn.onclick = () => openImageModal(item.id);
            } else {
                imgWrap.classList.add('hidden');
            }

            document.getElementById('edit-modal').classList.remove('hidden');
        }

        async function handleEditSubmit(e) {
            e.preventDefault();
            if(!adminToken) return;
            const id = Number(document.getElementById('edit-id').value);
            const item = appData.find(d => d.id === id);
            if(!item) return;

            item.room = document.getElementById('edit-room').value;
            item.type = document.getElementById('edit-type').value;
            item.month = document.getElementById('edit-month').value;
            item.elecPrev = Number(document.getElementById('edit-elec-prev').value);
            item.elecCurr = Number(document.getElementById('edit-elec-curr').value);
            item.waterPrev = document.getElementById('edit-water-prev').value;
            item.waterCurr = document.getElementById('edit-water-curr').value;
            item.elecUnits = document.getElementById('edit-elec-units').value;
            item.waterUnits = document.getElementById('edit-water-units').value;
            item.calcElec = Number(document.getElementById('edit-calc-elec').value);
            item.calcWater = Number(document.getElementById('edit-calc-water').value);
            item.status = document.getElementById('edit-status').value;
            item.receiptNo = document.getElementById('edit-receipt-no').value;

            try {
                const r = await callApi('adminUpdateRecord', { record: item });
                appData = r.records;
                closeEditModal();
                showToast('แก้ไขข้อมูลเรียบร้อยแล้ว (ซิงก์ไป Sheets อัตโนมัติ)', 'success');
                renderAdminTables();
                renderPublicStatusTable();
            } catch (err) {
                showToast('แก้ไขไม่สำเร็จ: ' + err.message, 'error');
            }
        }

        function renderAdminTables() {
            const statusPriority = {
                'ค้างชำระ / รอชำระ': 1,
                'รอผลักเงิน/ชำระแล้ว': 2,
                'นำฝากสำเร็จ': 3,
                'ออกใบเสร็จ': 4
            };
            const getStatusSelect = (i) => `<select onchange="updateStatus(${i.id}, this.value)" class="px-2 py-1 rounded text-xs font-bold border outline-none ${statusMap[i.status]?.color||statusMap['ค้างชำระ / รอชำระ'].color}">
                <option value="ค้างชำระ / รอชำระ" ${i.status==='ค้างชำระ / รอชำระ'?'selected':''}>ค้างชำระ / รอชำระ</option>
                <option value="รอผลักเงิน/ชำระแล้ว" ${i.status==='รอผลักเงิน/ชำระแล้ว'?'selected':''}>รอผลักเงิน/ชำระแล้ว</option>
                <option value="นำฝากสำเร็จ" ${i.status==='นำฝากสำเร็จ'?'selected':''}>นำฝากสำเร็จ</option>
                <option value="ออกใบเสร็จ" ${i.status==='ออกใบเสร็จ'?'selected':''}>ออกใบเสร็จ</option>
            </select>`;
            
            // 1. ตารางนักเรียน
            const stSearch=(document.getElementById('student-search')?.value||'').toLowerCase(), stMonth=document.getElementById('student-month-filter')?.value||'ALL';
            const stTbody=document.getElementById('student-tbody'); 
            if(stTbody){ 
                stTbody.innerHTML=''; 
                let studentData = appData.filter(d =>
                    d.type === 'student' &&
                    (stMonth === 'ALL' || d.month === stMonth) &&
                    matchesStudentGrade(d.room, selectedStudentGrade) &&
                    (d.room.toLowerCase().includes(stSearch))
                );
                studentData = sortRecordsLatestMonthFirst(studentData, statusPriority);
                if (!studentData.length) {
                    stTbody.innerHTML = '<tr><td colspan="9" class="text-center text-slate-400 p-4">ไม่พบข้อมูลนักเรียนตามเงื่อนไขที่เลือก</td></tr>';
                }
                studentData.forEach(i=>{  
                    const elecAmt = (Number(i.calcElec)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const totalAmt = ((Number(i.calcElec)||0) + (Number(i.calcWater)||0)).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    stTbody.innerHTML+=`<tr class="hover:bg-slate-50"><td class="p-3 font-bold">${escapeHtml(i.room)}</td><td class="p-3">${escapeHtml(i.month)}</td><td class="p-3 text-right text-xs text-slate-500">${i.elecPrev} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.elecCurr}</td><td class="p-3 text-right font-bold text-amber-600">${i.elecUnits}</td><td class="p-3 text-right font-medium text-amber-700">${elecAmt}</td><td class="p-3 text-right font-bold text-pastelRed">${totalAmt}</td><td class="p-3 text-center">${getEvidenceButtonHtml(i)}</td><td class="p-3 text-center">${getStatusSelect(i)}</td><td class="p-3 text-center flex justify-center gap-2"><button onclick="openEditModal(${i.id})" class="text-blue-500 hover:text-blue-700 p-1" title="แก้ไขข้อมูล"><i class="fa-solid fa-pen-to-square"></i></button><button onclick="deleteRecord(${i.id})" class="text-rose-400 hover:text-rose-600 p-1" title="ลบ"><i class="fa-solid fa-trash"></i></button></td></tr>`; 
                }); 
            }
            
            // 2. ตารางครูบ้านพัก
            const thMonth = document.getElementById('teacher-month-filter')?.value || 'ALL';
            const thTbody = document.getElementById('teacher-tbody'); 
            if(thTbody){ 
                thTbody.innerHTML=''; 
                let teacherData = sortRecordsLatestMonthFirst(appData.filter(d=>d.type==='teacher' && (thMonth==='ALL'||d.month===thMonth)), statusPriority);
                teacherData.forEach(i=>{  
                    const elecAmt = (Number(i.calcElec)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const waterAmt = (Number(i.calcWater)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const totalAmt = ((Number(i.calcElec)||0) + (Number(i.calcWater)||0)).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    thTbody.innerHTML+=`<tr class="hover:bg-slate-50"><td class="p-3 font-bold">${escapeHtml(i.room)}</td><td class="p-3 text-xs">ครู</td><td class="p-3">${escapeHtml(i.month)}</td><td class="p-3 text-right text-xs text-slate-500">${i.elecPrev} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.elecCurr}</td><td class="p-3 text-right font-bold text-amber-600">${i.elecUnits}</td><td class="p-3 text-right font-medium text-amber-700">${elecAmt}</td><td class="p-3 text-right text-xs text-slate-500">${i.waterPrev||0} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.waterCurr||0}</td><td class="p-3 text-right font-bold text-cyan-600">${i.waterUnits}</td><td class="p-3 text-right font-medium text-cyan-700">${waterAmt}</td><td class="p-3 text-right font-bold text-pastelRed">${totalAmt}</td><td class="p-3 text-center">${getEvidenceButtonHtml(i)}</td><td class="p-3 text-center">${getStatusSelect(i)}</td><td class="p-3 text-center flex justify-center gap-2"><button onclick="openEditModal(${i.id})" class="text-blue-500 hover:text-blue-700 p-1" title="แก้ไขข้อมูล"><i class="fa-solid fa-pen-to-square"></i></button><button onclick="deleteRecord(${i.id})" class="text-rose-400 hover:text-rose-600 p-1" title="ลบ"><i class="fa-solid fa-trash"></i></button></td></tr>`; 
                }); 
            }

            // 3. ตารางครูต่างชาติ
            const frMonth = document.getElementById('foreign-month-filter')?.value || 'ALL';
            const frTbody = document.getElementById('foreign-tbody'); 
            if(frTbody){ 
                frTbody.innerHTML=''; 
                let foreignData = sortRecordsLatestMonthFirst(appData.filter(d=>d.type==='foreign_teacher' && (frMonth==='ALL'||d.month===frMonth)), statusPriority);
                foreignData.forEach(i=>{  
                    const elecAmt = (Number(i.calcElec)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const waterAmt = (Number(i.calcWater)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const totalAmt = ((Number(i.calcElec)||0) + (Number(i.calcWater)||0)).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    frTbody.innerHTML+=`<tr class="hover:bg-slate-50"><td class="p-3 font-bold">${escapeHtml(i.room)}</td><td class="p-3 text-xs">ครูต่างชาติ</td><td class="p-3">${escapeHtml(i.month)}</td><td class="p-3 text-right text-xs text-slate-500">${i.elecPrev} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.elecCurr}</td><td class="p-3 text-right font-bold text-amber-600">${i.elecUnits}</td><td class="p-3 text-right font-medium text-amber-700">${elecAmt}</td><td class="p-3 text-right text-xs text-slate-500">${i.waterPrev||'-'} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.waterCurr||'-'}</td><td class="p-3 text-right font-bold text-cyan-600">${i.waterUnits||'-'}</td><td class="p-3 text-right font-medium text-cyan-700">${waterAmt}</td><td class="p-3 text-right font-bold text-pastelRed">${totalAmt}</td><td class="p-3 text-center">${getEvidenceButtonHtml(i)}</td><td class="p-3 text-center">${getStatusSelect(i)}</td><td class="p-3 text-center flex justify-center gap-2"><button onclick="openEditModal(${i.id})" class="text-blue-500 hover:text-blue-700 p-1" title="แก้ไขข้อมูล"><i class="fa-solid fa-pen-to-square"></i></button><button onclick="deleteRecord(${i.id})" class="text-rose-400 hover:text-rose-600 p-1" title="ลบ"><i class="fa-solid fa-trash"></i></button></td></tr>`; 
                }); 
            }

            // 4. ตารางร้านค้า
            const shMonth = document.getElementById('shop-month-filter')?.value || 'ALL';
            const shTbody = document.getElementById('shop-tbody'); 
            if(shTbody){ 
                shTbody.innerHTML=''; 
                let shopData = sortRecordsLatestMonthFirst(appData.filter(d=>(d.type==='shop' || d.type==='Market') && (shMonth==='ALL'||d.month===shMonth)), statusPriority);
                shopData.forEach(i=>{  
                    const elecAmt = (Number(i.calcElec)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const waterAmt = (Number(i.calcWater)||0).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    const totalAmt = ((Number(i.calcElec)||0) + (Number(i.calcWater)||0)).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2});
                    shTbody.innerHTML+=`<tr class="hover:bg-slate-50"><td class="p-3 font-bold">${escapeHtml(i.room)}</td><td class="p-3 text-xs">ร้านค้า</td><td class="p-3">${escapeHtml(i.month)}</td><td class="p-3 text-right text-xs text-slate-500">${i.elecPrev} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.elecCurr}</td><td class="p-3 text-right font-bold text-amber-600">${i.elecUnits}</td><td class="p-3 text-right font-medium text-amber-700">${elecAmt}</td><td class="p-3 text-right text-xs text-slate-500">${i.waterPrev||0} <i class="fa-solid fa-arrow-right text-[10px] mx-1"></i> ${i.waterCurr||0}</td><td class="p-3 text-right font-bold text-cyan-600">${i.waterUnits}</td><td class="p-3 text-right font-medium text-cyan-700">${waterAmt}</td><td class="p-3 text-right font-bold text-pastelRed">${totalAmt}</td><td class="p-3 text-center">${getEvidenceButtonHtml(i)}</td><td class="p-3 text-center">${getStatusSelect(i)}</td><td class="p-3 text-center flex justify-center gap-2"><button onclick="openEditModal(${i.id})" class="text-blue-500 hover:text-blue-700 p-1" title="แก้ไขข้อมูล"><i class="fa-solid fa-pen-to-square"></i></button><button onclick="deleteRecord(${i.id})" class="text-rose-400 hover:text-rose-600 p-1" title="ลบ"><i class="fa-solid fa-trash"></i></button></td></tr>`; 
                }); 
            }
            
            // 5. ตารางบันทึกยอดเงิน
            const cTbody=document.getElementById('calc-tbody'); 
            const calcMonth = document.getElementById('calc-month-filter')?.value || 'ALL';
            if(cTbody){
                cTbody.innerHTML=''; 
                let calcFilteredData = calcMonth !== 'ALL' ? appData.filter(i => i.month === calcMonth) : appData;
                calcFilteredData = sortRecordsLatestMonthFirst(calcFilteredData, statusPriority);

                if (calcFilteredData.length === 0) {
                    cTbody.innerHTML = '<tr><td colspan="7" class="text-center text-slate-500 p-4">ไม่มีข้อมูลในเดือนที่เลือก</td></tr>';
                } else {
                    calcFilteredData.forEach(i=>{
                        const recNo = i.receiptNo || ('69-' + String(i.id).slice(-3));
                        cTbody.innerHTML+=`<tr class="hover:bg-slate-50"><td class="p-3 font-bold">${escapeHtml(i.room)}</td><td class="p-3 text-slate-500">${escapeHtml(i.month)}</td><td class="p-3"><input type="text" id="calc-recno-${i.id}" value="${recNo}" class="w-24 px-2 py-1 border rounded text-xs font-semibold"></td><td class="p-3"><input type="number" id="calc-elec-${i.id}" value="${i.calcElec||0}" oninput="updateTotalUI(${i.id})" class="w-20 px-2 py-1 border rounded text-right text-xs" step="any"></td><td class="p-3"><input type="number" id="calc-water-${i.id}" value="${i.calcWater||0}" oninput="updateTotalUI(${i.id})" class="w-20 px-2 py-1 border rounded text-right text-xs ${i.type==='student'?'bg-gray-100':''}" step="any" ${i.type==='student'?'disabled':''}></td><td class="p-3 text-right font-bold text-pastelRed" id="calc-total-${i.id}">${(Number(i.calcElec||0)+Number(i.calcWater||0)).toFixed(2)} ฿</td><td class="p-3 text-center"><button onclick="saveManualCalc(${i.id}, this)" class="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded font-bold text-xs shadow">บันทึก</button></td></tr>`;
                    });
                }
            }

            renderInvoices(); 
            renderReceipts();
            renderDashboard();
        }

        function updateTotalUI(id) { const e = Number(document.getElementById(`calc-elec-${id}`).value||0), w = Number(document.getElementById(`calc-water-${id}`).value||0); document.getElementById(`calc-total-${id}`).innerText = (e+w).toFixed(2) + ' ฿'; }
        
        async function updateStatus(id, st) {
            if(!adminToken) return;
            const item = appData.find(d => d.id === id);
            if(!item) return;
            item.status = st;
            try {
                const r = await callApi('adminUpdateRecord', { record: item });
                appData = r.records;
                showToast('อัปเดตสถานะสำเร็จ (ซิงก์ไป Sheets อัตโนมัติ)', 'success');
                renderAdminTables();
                renderPublicStatusTable();
            } catch (err) {
                showToast('อัปเดตสถานะไม่สำเร็จ: ' + err.message, 'error');
            }
        }

        async function saveManualCalc(id, btn) {
            if(!adminToken) return;
            const item = appData.find(d => d.id === id);
            if(!item) return;
            item.calcElec = Number(document.getElementById(`calc-elec-${id}`).value);
            item.calcWater = Number(document.getElementById(`calc-water-${id}`).value);
            item.receiptNo = document.getElementById(`calc-recno-${id}`).value;
            btn.innerText = '...';
            btn.disabled = true;
            try {
                const r = await callApi('adminUpdateRecord', { record: item });
                appData = r.records;
                showToast('บันทึกสำเร็จ (ซิงก์ไป Sheets อัตโนมัติ)', 'success');
                renderAdminTables();
            } catch (err) {
                showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
            } finally {
                btn.innerText = 'บันทึก';
                btn.disabled = false;
            }
        }

        async function deleteRecord(id) {
            if(!adminToken || !confirm('ยืนยันลบรายการนี้? (จะลบออกจาก Google Sheets ด้วย)')) return;
            try {
                const r = await callApi('adminDeleteRecord', { id });
                appData = r.records;
                showToast('ลบสำเร็จ', 'info');
                renderAdminTables();
                renderPublicStatusTable();
            } catch (err) {
                showToast('ลบไม่สำเร็จ: ' + err.message, 'error');
            }
        }

        function updatePrintMonthOptions() {
            const mOpts = `<option value="ALL">ทุกเดือน</option>` + activeMonthOptions.map(m => `<option value="${m}">${m}</option>`).join('');
            ['invoice-month-filter','receipt-month-filter','calc-month-filter','teacher-month-filter','foreign-month-filter','shop-month-filter','dashboard-month-filter'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.innerHTML = mOpts;
            });
        }

        function getDocumentTypeLabel(type) {
            return ({student:'นักเรียน / ห้องเรียน', teacher:'บ้านพักครู', foreign_teacher:'บ้านพักครูต่างชาติ', shop:'ร้านค้า / คาเฟ่', Market:'ร้านค้า / คาเฟ่'})[type] || type || '-';
        }
        function formatMoney(value) { return (Number(value) || 0).toLocaleString('th-TH', {minimumFractionDigits:2, maximumFractionDigits:2}); }
        function getRecordTotal(item) { return (Number(item.calcElec) || 0) + (Number(item.calcWater) || 0); }

        function documentCardHtml(item, documentType, extraClass) {
            const isReceipt = documentType === 'receipt';
            const total = getRecordTotal(item);
            const room = escapeHtml(item.room || '-');
            const month = escapeHtml(item.month || '-');
            const typeLabel = escapeHtml(getDocumentTypeLabel(item.type));
            const recNo = escapeHtml(item.receiptNo || ('69-' + String(item.id).slice(-4)));
            const logoData = isReceipt ? (appConfig.receiptLogoData || schoolLogoBase64) : (appConfig.invoiceLogoData || schoolLogoBase64);
            const logo = logoData ? `<img src="${logoData}" alt="ตราโรงเรียน" class="doc-logo">` : '';
            const header = escapeHtml(isReceipt ? (appConfig.receiptHeader || 'ใบเสร็จรับเงิน') : (appConfig.invoiceHeader || 'ใบแจ้งยอดค่าไฟฟ้าและค่าน้ำประปา'));
            const organization = escapeHtml(isReceipt ? (appConfig.receiptOrganization || 'โรงเรียนท่าวังผาพิทยาคม') : (appConfig.invoiceOrganization || 'โรงเรียนท่าวังผาพิทยาคม'));
            const footer = escapeHtml(isReceipt ? (appConfig.receiptFooter || 'ขอบคุณที่ชำระเงิน') : (appConfig.invoiceFooter || 'กรุณาติดต่อชำระเงินที่งานการเงิน'));
            const signature = escapeHtml(appConfig.receiptSignature || 'ผู้รับเงิน / งานการเงิน');
            const meterRows = `
                <tr><td>ค่าไฟฟ้า ประจำเดือน ${month}</td><td class="text-center">${escapeHtml(item.elecPrev ?? '-')} → ${escapeHtml(item.elecCurr ?? '-')}</td><td class="text-center font-bold">${escapeHtml(item.elecUnits ?? '-')}</td><td class="text-right font-bold">${formatMoney(item.calcElec)}</td></tr>
                ${item.type !== 'student' ? `<tr><td>ค่าน้ำประปา ประจำเดือน ${month}</td><td class="text-center">${escapeHtml(item.waterPrev || '-')} → ${escapeHtml(item.waterCurr || '-')}</td><td class="text-center font-bold">${escapeHtml(item.waterUnits || '-')}</td><td class="text-right font-bold">${formatMoney(item.calcWater)}</td></tr>` : ''}
            `;
            const receiptNoBlock = isReceipt ? `<div class="doc-number"><b>เลขที่ใบเสร็จ:</b> ${recNo}</div>` : '';
            const signatureBlock = isReceipt ? `<div class="doc-signature"><div>ลงชื่อ .................................................</div><div>(${signature})</div></div>` : '';
            const amountWordsRow = isReceipt ? `<tr class="doc-amount-words-row"><td colspan="4" class="doc-amount-words">จำนวนเงินเป็นตัวอักษร: ${escapeHtml(arabicToThaiBahtText(total))}</td></tr>` : '';
            return `<div class="document-card print-card ${extraClass || ''}">
                <div class="doc-head flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">${logo}<div class="min-w-0"><div class="font-bold doc-head-title leading-tight">${header}</div><div class="doc-org text-slate-600">${organization}</div></div></div>
                    ${receiptNoBlock}
                </div>
                <div class="doc-meta grid grid-cols-2 gap-x-4 gap-y-1 mb-2">
                    <div><b>${isReceipt ? 'ได้รับเงินจาก' : 'ผู้ชำระ'}:</b> ${room}</div>
                    <div><b>ประเภท:</b> ${typeLabel}</div>
                    <div class="doc-month">ประจำเดือน: ${month}</div>
                </div>
                <table class="doc-table mb-2">
                    <thead><tr class="bg-slate-100"><th>รายการ</th><th class="text-center">เลขมิเตอร์ก่อน-หลัง</th><th class="text-center">หน่วยที่ใช้</th><th class="text-right">จำนวนเงิน (บาท)</th></tr></thead>
                    <tbody>${meterRows}<tr><td colspan="3" class="text-right font-bold">รวมทั้งสิ้น</td><td class="text-right doc-total">${formatMoney(total)}</td></tr>${amountWordsRow}</tbody>
                </table>
                ${footer ? `<div class="doc-footer">${footer}</div>` : ''}
                ${signatureBlock}
            </div>`;
        }

        function filterDocuments(documentType) {
            const isReceipt = documentType === 'receipt';
            const month = document.getElementById(isReceipt ? 'receipt-month-filter' : 'invoice-month-filter')?.value || 'ALL';
            const type = document.getElementById(isReceipt ? 'receipt-type-filter' : 'invoice-type-filter')?.value || 'ALL';
            const search = (document.getElementById(isReceipt ? 'receipt-search' : 'invoice-search')?.value || '').trim().toLowerCase();
            let items = appData.filter(item => isReceipt ? ['นำฝากสำเร็จ','ออกใบเสร็จ'].includes(item.status) : ['ค้างชำระ / รอชำระ','รอผลักเงิน/ชำระแล้ว'].includes(item.status));
            if (month !== 'ALL') items = items.filter(item => item.month === month);
            if (type !== 'ALL') items = items.filter(item => item.type === type || (type === 'shop' && item.type === 'Market'));
            if (search) items = items.filter(item => `${item.room || ''} ${item.month || ''} ${item.receiptNo || ''}`.toLowerCase().includes(search));
            return sortRecordsLatestMonthFirst(items, {});
        }

        function updateDocumentSelectedCount(type) {
            const checkClass = type === 'receipt' ? 'receipt-print-checkbox' : 'invoice-print-checkbox';
            const countId = type === 'receipt' ? 'receipt-selected-count' : 'invoice-selected-count';
            const checkboxes = Array.from(document.querySelectorAll('.' + checkClass));
            const selected = checkboxes.filter(cb => cb.checked).length;
            const el = document.getElementById(countId);
            if (el) el.textContent = `เลือกพิมพ์ ${selected.toLocaleString('th-TH')} จาก ${checkboxes.length.toLocaleString('th-TH')} รายการ`;
        }

        function toggleSelectAll(type) {
            const checkClass = type === 'receipt' ? 'receipt-print-checkbox' : 'invoice-print-checkbox';
            const checkboxes = Array.from(document.querySelectorAll('.' + checkClass));
            if (!checkboxes.length) return;
            const shouldCheck = !checkboxes.every(cb => cb.checked);
            checkboxes.forEach(cb => { cb.checked = shouldCheck; togglePrintCardVisibility(cb); });
            updateDocumentSelectedCount(type);
        }

        function togglePrintCardVisibility(checkbox) {
            const card = checkbox.closest('.print-card-wrapper');
            if (!card) return;
            card.classList.toggle('is-unselected', !checkbox.checked);
            updateDocumentSelectedCount(checkbox.classList.contains('receipt-print-checkbox') ? 'receipt' : 'invoice');
        }

        function renderInvoices() {
            const c = document.getElementById('invoices-container'); if (!c) return;
            const filtered = filterDocuments('invoice');
            if (!filtered.length) { c.innerHTML = '<div class="p-8 text-center text-slate-500 font-bold bg-white rounded-2xl">ไม่มีข้อมูลใบแจ้งหนี้ตามเงื่อนไขที่เลือก</div>'; updateDocumentSelectedCount('invoice'); return; }
            c.innerHTML = filtered.map(item => `<div class="print-card-wrapper mb-3" data-record-id="${Number(item.id)}"><div class="no-print bg-amber-50 p-2 rounded-t-xl border-x border-t border-amber-200 flex flex-wrap items-center gap-2 text-xs font-bold text-amber-900"><input type="checkbox" checked class="invoice-print-checkbox w-4 h-4 cursor-pointer" onchange="togglePrintCardVisibility(this)"><span class="flex-1">เลือกพิมพ์: ${escapeHtml(item.room)} · ${escapeHtml(item.month)} · ${escapeHtml(getDocumentTypeLabel(item.type))}</span><button type="button" onclick="openDocumentPreview('invoice',${Number(item.id)})" class="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-amber-800 hover:bg-amber-100"><i class="fa-solid fa-eye mr-1"></i> ดูตัวอย่าง</button></div>${documentCardHtml(item, 'invoice')}</div>`).join('');
            updateDocumentSelectedCount('invoice');
        }

        function renderReceipts() {
            const c = document.getElementById('receipts-container'); if (!c) return;
            const filtered = filterDocuments('receipt');
            if (!filtered.length) { c.innerHTML = '<div class="p-8 text-center text-slate-500 font-bold bg-white rounded-2xl">ไม่มีข้อมูลใบเสร็จรับเงินตามเงื่อนไขที่เลือก</div>'; updateDocumentSelectedCount('receipt'); return; }
            c.innerHTML = filtered.map(item => `<div class="print-card-wrapper mb-3" data-record-id="${Number(item.id)}"><div class="no-print bg-emerald-50 p-2 rounded-t-xl border-x border-t border-emerald-200 flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-900"><input type="checkbox" checked class="receipt-print-checkbox w-4 h-4 cursor-pointer" onchange="togglePrintCardVisibility(this)"><span class="flex-1">เลือกพิมพ์: ${escapeHtml(item.room)} · ${escapeHtml(item.month)} · ${escapeHtml(getDocumentTypeLabel(item.type))}</span><button type="button" onclick="openDocumentPreview('receipt',${Number(item.id)})" class="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100"><i class="fa-solid fa-eye mr-1"></i> ดูตัวอย่าง</button></div>${documentCardHtml(item, 'receipt')}</div>`).join('');
            updateDocumentSelectedCount('receipt');
        }

        function openDocumentPreview(type, id) {
            const item = appData.find(row => Number(row.id) === Number(id)); if (!item) return;
            currentPreviewDocument = {type:type, id:Number(id)};
            document.getElementById('document-preview-title').textContent = type === 'receipt' ? 'พรีวิวใบเสร็จรับเงิน' : 'พรีวิวใบแจ้งหนี้';
            document.getElementById('document-preview-subtitle').textContent = `${item.room} · ${item.month} · ${getDocumentTypeLabel(item.type)}`;
            document.getElementById('document-preview-content').innerHTML = documentCardHtml(item, type, '');
            const modal = document.getElementById('document-preview-modal'); modal.classList.remove('hidden'); modal.classList.add('flex');
        }
        function closeDocumentPreview() { const modal = document.getElementById('document-preview-modal'); modal.classList.add('hidden'); modal.classList.remove('flex'); }
        function buildPrintPages(type, items) {
            const host = document.getElementById('print-job'), pages = [];
            for (let i = 0; i < items.length; i += 3) pages.push(`<section class="print-a4-sheet">${items.slice(i, i + 3).map(item => documentCardHtml(item, type)).join('')}</section>`);
            host.innerHTML = pages.join(''); return host;
        }
        function printSelectedDocuments(type) {
            const checkClass = type === 'receipt' ? 'receipt-print-checkbox' : 'invoice-print-checkbox';
            const selectedIds = Array.from(document.querySelectorAll('.' + checkClass + ':checked')).map(cb => Number(cb.closest('.print-card-wrapper')?.dataset.recordId));
            const items = appData.filter(item => selectedIds.includes(Number(item.id)));
            if (!items.length) { showToast('กรุณาเลือกรายการที่ต้องการพิมพ์อย่างน้อย 1 รายการ', 'error'); return; }
            buildPrintPages(type, items); window.print();
        }
        function printPreviewDocument() { if (!currentPreviewDocument) return; const item = appData.find(row => Number(row.id) === currentPreviewDocument.id); if (!item) return; buildPrintPages(currentPreviewDocument.type, [item]); window.print(); }

        function setDocumentLogoPreview(type, dataUrl) {
            const image = document.getElementById(type + '-logo-preview'); if (!image) return;
            if (dataUrl) { image.src = dataUrl; image.classList.remove('hidden'); } else { image.removeAttribute('src'); image.classList.add('hidden'); }
        }

        async function uploadDocumentLogo(type, input) {
            const file = input && input.files && input.files[0]; if (!file) return;
            if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { showToast('รองรับเฉพาะไฟล์ PNG, JPG หรือ WEBP', 'error'); input.value = ''; return; }
            if (file.size > 2 * 1024 * 1024) { showToast('ไฟล์รูปภาพต้องมีขนาดไม่เกิน 2 MB', 'error'); input.value = ''; return; }
            if (!adminToken) { showToast('กรุณาเข้าสู่ระบบแอดมินก่อนอัปโหลด', 'error'); input.value = ''; return; }

            try {
                showToast('กำลังอัปโหลดโลโก้…', 'info');
                const dataUrl = await compressImageToBase64(file, 400, 0.9);
                setDocumentLogoPreview(type, dataUrl);
                const result = await callApi('adminUploadDocumentLogo', { documentType: type, dataUrl, fileName: file.name });
                appConfig = Object.assign(appConfig, result.config || {});
                const imageData = result.imageData || '';
                if (type === 'receipt') appConfig.receiptLogoData = imageData; else appConfig.invoiceLogoData = imageData;
                if (!schoolLogoBase64) schoolLogoBase64 = imageData;
                setDocumentLogoPreview(type, imageData);
                renderInvoices();
                renderReceipts();
                showToast('อัปโหลดโลโก้เรียบร้อยแล้ว', 'success');
            } catch (err) {
                showToast('อัปโหลดโลโก้ไม่สำเร็จ: ' + err.message, 'error');
            } finally {
                input.value = '';
            }
        }

        async function saveDocumentConfig(documentType) {
            if (!adminToken) { showToast('กรุณาเข้าสู่ระบบแอดมินก่อน', 'error'); return; }
            const data = {};
            if (!documentType || documentType === 'invoice') {
                data.invoiceHeader = document.getElementById('invoice-config-header').value.trim();
                data.invoiceOrganization = document.getElementById('invoice-config-org').value.trim();
                data.invoiceFooter = document.getElementById('invoice-config-footer').value.trim();
            }
            if (!documentType || documentType === 'receipt') {
                data.receiptHeader = document.getElementById('receipt-config-header').value.trim();
                data.receiptOrganization = document.getElementById('receipt-config-org').value.trim();
                data.receiptFooter = document.getElementById('receipt-config-footer').value.trim();
                data.receiptSignature = document.getElementById('receipt-config-signature').value.trim();
            }
            try {
                const result = await callApi('adminSaveDocumentConfig', { data });
                appConfig = Object.assign(appConfig, result.config || data);
                renderInvoices();
                renderReceipts();
                showToast('บันทึกการตั้งค่าเอกสารเรียบร้อยแล้ว', 'success');
            } catch (err) {
                showToast('บันทึกการตั้งค่าไม่สำเร็จ: ' + err.message, 'error');
            }
        }

        function renderDashboard() {
            const month = document.getElementById('dashboard-month-filter')?.value || 'ALL';
            const rows = month === 'ALL' ? appData : appData.filter(item => item.month === month);
            const sum = (arr, fn) => arr.reduce((total, item) => total + (Number(fn(item)) || 0), 0);
            const PAID = ['รอผลักเงิน/ชำระแล้ว','นำฝากสำเร็จ','ออกใบเสร็จ'], RECEIPT = ['นำฝากสำเร็จ','ออกใบเสร็จ'];
            const paidRows = rows.filter(item => PAID.includes(item.status)), pendingRows = rows.filter(item => !PAID.includes(item.status));
            const put = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
            put('dash-total', formatMoney(sum(rows, getRecordTotal))); put('dash-total-count', `${rows.length.toLocaleString('th-TH')} รายการ`);
            put('dash-paid', formatMoney(sum(paidRows, getRecordTotal))); put('dash-paid-count', `${paidRows.length.toLocaleString('th-TH')} รายการ`);
            put('dash-pending', formatMoney(sum(pendingRows, getRecordTotal))); put('dash-pending-count', `${pendingRows.length.toLocaleString('th-TH')} รายการ`);
            put('dash-complete', rows.filter(item => RECEIPT.includes(item.status)).length.toLocaleString('th-TH'));
            put('dash-elec-units', sum(rows, item => item.elecUnits).toLocaleString('th-TH'));
            put('dash-meter-count', new Set(rows.map(item => `${item.type}|${item.room}`)).size.toLocaleString('th-TH'));
            put('dash-water-units', `ใช้น้ำ ${sum(rows, item => (String(item.waterUnits || '').match(/^\d+(?:\.\d+)?$/) || [0])[0]).toLocaleString('th-TH')} หน่วย`);

            const transferCount = rows.filter(item => item.status === 'รอผลักเงิน/ชำระแล้ว').length;
            const receiptCount = rows.filter(item => RECEIPT.includes(item.status)).length;
            const pendingCount = pendingRows.length, allCount = rows.length || 1;
            const transferPct = transferCount / allCount * 100, receiptPct = receiptCount / allCount * 100;
            const donut = document.getElementById('dashboard-donut');
            if (donut) donut.style.background = rows.length ? `conic-gradient(#10b981 0% ${transferPct}%, #3b82f6 ${transferPct}% ${Math.min(100, transferPct + receiptPct)}%, #ff6b81 ${Math.min(100, transferPct + receiptPct)}% 100%)` : 'conic-gradient(#e2e8f0 0% 100%)';
            put('dash-status-total', rows.length.toLocaleString('th-TH'));
            const legend = document.getElementById('dashboard-status-legend');
            if (legend) legend.innerHTML = [['รอผลักเงิน/ชำระแล้ว', transferCount, '#10b981'], ['นำฝากสำเร็จ / ออกใบเสร็จ', receiptCount, '#3b82f6'], ['ค้างชำระ', pendingCount, '#ff6b81']].map(([label,count,color]) => `<div class="flex items-center justify-between gap-3 text-sm"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-sm" style="background:${color}"></span><span class="text-slate-600">${label}</span></div><b class="text-slate-800">${Number(count).toLocaleString('th-TH')} <span class="text-slate-400 font-normal">(${(Number(count)/allCount*100).toFixed(0)}%)</span></b></div>`).join('');

            const trend = document.getElementById('dashboard-trend');
            if (trend) {
                const monthSet = [...new Set([...(activeMonthOptions || []), ...appData.map(item => item.month).filter(Boolean)])];
                let months = monthSet.sort((a,b) => getMonthOrderScore(a) - getMonthOrderScore(b)).slice(-12);
                if (month !== 'ALL') months = [month];
                const trendValues = months.map(m => ({month:m, amount:sum(appData.filter(item => item.month === m), getRecordTotal)}));
                const maxValue = Math.max(1, ...trendValues.map(x => x.amount));
                trend.innerHTML = trendValues.length ? trendValues.map(x => `<div class="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2"><div class="text-[10px] text-slate-500 truncate max-w-full">${x.amount ? (x.amount/1000).toFixed(1)+'k' : '0'}</div><div class="dashboard-bar w-full" style="height:${Math.max(3, x.amount/maxValue*72)}%"></div><div class="text-[9px] sm:text-[10px] text-slate-400 whitespace-nowrap -rotate-45 sm:rotate-0 origin-top">${escapeHtml(x.month)}</div></div>`).join('') : '<div class="w-full text-center text-slate-400 text-sm self-center">ยังไม่มีข้อมูลย้อนหลัง</div>';
            }

            const typeRows = [['student','นักเรียน / ห้องเรียน'], ['teacher','บ้านพักครู'], ['foreign_teacher','บ้านพักครูต่างชาติ'], ['shop','ร้านค้า / คาเฟ่']].map(([type,label]) => ({label, rows:rows.filter(item => item.type === type || (type === 'shop' && item.type === 'Market'))})).filter(group => group.rows.length);
            const typeHost = document.getElementById('dashboard-type-breakdown');
            if (typeHost) {
                const maxType = Math.max(1, ...typeRows.map(group => sum(group.rows, getRecordTotal)));
                typeHost.innerHTML = typeRows.length ? typeRows.map(group => {
                    const amount = sum(group.rows, getRecordTotal), units = sum(group.rows, item => item.elecUnits);
                    return `<div><div class="flex flex-wrap justify-between gap-2 text-xs sm:text-sm mb-2"><b class="text-slate-800">${group.label}</b><span class="text-slate-500">${formatMoney(amount)} บาท · ${units.toLocaleString('th-TH')} หน่วยไฟ · ${group.rows.length} รายการ</span></div><div class="h-3 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500" style="width:${amount/maxType*100}%"></div></div></div>`;
                }).join('') : '<p class="text-sm text-slate-400 text-center">ยังไม่มีข้อมูลสำหรับสรุปประเภท</p>';
            }
        }

        function exportToWord(elementId, filename) {
            const type = elementId === 'receipts-container' ? 'receipt' : 'invoice';
            const checkClass = type === 'receipt' ? 'receipt-print-checkbox' : 'invoice-print-checkbox';
            const selectedIds = Array.from(document.querySelectorAll('.' + checkClass + ':checked')).map(cb => Number(cb.closest('.print-card-wrapper')?.dataset.recordId));
            const items = appData.filter(item => selectedIds.includes(Number(item.id)));
            if (!items.length) { showToast('กรุณาเลือกรายการที่ต้องการส่งออก', 'error'); return; }
            const pages = [];
            for (let i = 0; i < items.length; i += 3) pages.push(`<section class="word-page">${items.slice(i, i + 3).map(item => documentCardHtml(item, type)).join('')}</section>`);
            const styles = `@page{size:A4 portrait;margin:5mm 6mm}body{font-family:'THSarabunPK','TH Sarabun New','TH SarabunPSK','Sarabun',sans-serif;font-size:16pt;color:#111;margin:0}.word-page{height:287mm;width:198mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;page-break-after:always;padding:0 2mm}.word-page:last-child{page-break-after:auto}.document-card{height:92mm;box-sizing:border-box;border:1px dashed #333;padding:4mm 7mm;overflow:hidden;display:flex;flex-direction:column;font-size:16px;line-height:1.08;page-break-inside:avoid}.doc-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #000;padding-bottom:3px;margin-bottom:4px;flex:0 0 auto}.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.gap-3{gap:12px}.min-w-0{min-width:0}.text-right{text-align:right}.text-center{text-align:center}.font-bold{font-weight:bold}.doc-meta{font-size:16px;margin-bottom:4px;flex:0 0 auto}.doc-month,.doc-head-title{font-size:20px}.doc-org,.doc-number,.doc-footer{font-size:16px}table{border-collapse:collapse;width:100%;margin-bottom:3px;flex:0 0 auto}td,th{border:1px solid #333;padding:1px 4px;text-align:left;font-size:16px;line-height:1.05}img{max-width:38px;max-height:38px}.doc-total{font-weight:bold;font-size:18px}.doc-amount-words{font-size:16px}.doc-footer{margin-top:2px;flex:0 0 auto}.doc-signature{display:block;width:210px;margin:auto 0 0 auto;padding-top:2px;text-align:center;font-size:16px;flex:0 0 auto;page-break-inside:avoid}`;
            const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(`<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>${escapeHtml(filename)}</title><style>${styles}</style></head><body>` + pages.join('') + '</body></html>');
            const a = document.createElement('a'); document.body.appendChild(a); a.href = source; a.download = `${filename}_รายการที่เลือก_${Date.now()}.doc`; a.click(); a.remove();
            showToast('ส่งออก Word เฉพาะรายการที่เลือกแล้ว', 'success');
        }

        function exportToExcel() {
            const exp = appData.map(i => ({ 'ห้อง': i.room, 'เดือน': i.month, 'หน่วยไฟ': i.elecUnits, 'หน่วยน้ำ': i.waterUnits, 'ค่าไฟ(บาท)': i.calcElec, 'ค่าน้ำ(บาท)': i.calcWater, 'รวมสุทธิ': Number(i.calcElec)+Number(i.calcWater), 'เลขที่ใบเสร็จ': i.receiptNo, 'สถานะ': statusMap[i.status]?.text||i.status }));
            const ws = XLSX.utils.json_to_sheet(exp), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Sheet1"); XLSX.writeFile(wb, `ค่าไฟ_${Date.now()}.xlsx`); showToast('ส่งออก Excel สำเร็จ','success');
        }

        function showToast(msg, type='info') {
            const container = document.getElementById('toast-container'), toast = document.createElement('div');
            const bg = { success:'bg-emerald-500 text-white', error:'bg-rose-500 text-white', info:'bg-blue-600 text-white' }[type];
            const icon = { success:'fa-circle-check', error:'fa-circle-exclamation', info:'fa-circle-info' }[type];
            toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold transition transform duration-300 animate-fade-in ${bg}`;
            toast.innerHTML = `<i class="fa-solid ${icon} text-base"></i> <span>${msg}</span>`; container.appendChild(toast);
            setTimeout(() => { toast.style.opacity='0'; toast.style.transform='translateY(-10px)'; setTimeout(()=>toast.remove(),300); }, 3500);
        }
    </script>
</body>
</html>