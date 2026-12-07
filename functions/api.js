/**
 * Cloudflare Pages Functions API
 * เชื่อมต่อฐานข้อมูล Cloudflare D1 และซิงก์ข้อมูลไปยัง Google Sheets อัตโนมัติ
 */

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function getWebhookUrl(env) {
  return String(env.GAS_WEBHOOK_URL || env.GSHEET_WEBHOOK_URL || '').trim();
}

function getWebhookSecret(env) {
  return String(env.GAS_WEBHOOK_SECRET || env.WEBHOOK_SECRET || env.GSHEET_WEBHOOK_SECRET || 'tp_meter_sync_2026').trim();
}

async function runBatchSafe(db, itemsWithSize, maxBytes = 350000, maxCount = 25) {
  let chunk = [];
  let currentBytes = 0;

  for (const item of itemsWithSize) {
    if (chunk.length > 0 && (chunk.length >= maxCount || currentBytes + item.size > maxBytes)) {
      await db.batch(chunk);
      chunk = [];
      currentBytes = 0;
    }
    chunk.push(item.stmt);
    currentBytes += item.size;
  }
  if (chunk.length > 0) {
    await db.batch(chunk);
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!env.DB) {
      throw new Error('ยังไม่ได้เชื่อมต่อฐานข้อมูล D1 (กรุณาตั้งค่า Binding ชื่อ DB ใน Cloudflare Pages)');
    }

    const body = await request.json();
    const { action, payload = {}, token = '' } = body;

    switch (action) {
      case 'getRecords': {
        const records = await fetchAllRecords(env.DB);
        return jsonResponse({ ok: true, data: records });
      }

      case 'getRecordImage': {
        const id = Number(payload.id);
        if (!id) throw new Error('ไม่พบรหัสรายการ');
        const row = await env.DB.prepare('SELECT imgUrl FROM records WHERE id = ?').bind(id).first();
        return jsonResponse({ ok: true, data: { imgUrl: row ? String(row.imgUrl || '') : '' } });
      }

      case 'getAppConfig': {
        const config = await fetchAppConfig(env.DB);
        return jsonResponse({ ok: true, data: config });
      }

      case 'getActiveMonths': {
        const months = await fetchActiveMonths(env.DB);
        return jsonResponse({ ok: true, data: months });
      }

      case 'addMonthToSheet': {
        await requireAdmin(token, env);
        const month = String(payload.month || '').trim();
        if (!month) throw new Error('กรุณาระบุเดือน/ปี');
        await env.DB.prepare('INSERT OR IGNORE INTO active_months (month_name) VALUES (?)').bind(month).run();
        return jsonResponse({ ok: true });
      }

      case 'removeMonthFromSheet': {
        await requireAdmin(token, env);
        const month = String(payload.month || '').trim();
        await env.DB.prepare('DELETE FROM active_months WHERE month_name = ?').bind(month).run();
        return jsonResponse({ ok: true });
      }

      case 'saveRecord': {
        const d = normalizeRecordInput(payload.record || {});
        if (!d.room || !d.month) throw new Error('กรุณาเลือกสถานที่และเดือน');

        const existing = await env.DB.prepare(
          'SELECT * FROM records WHERE room = ? AND month = ? AND type = ? LIMIT 1'
        ).bind(d.room, d.month, d.type).first();

        if (existing) {
          d.id = Number(existing.id);
          d.status = existing.status || 'ค้างชำระ / รอชำระ';
          d.calcElec = Number(existing.calcElec) || d.calcElec;
          d.calcWater = Number(existing.calcWater) || d.calcWater;
          d.receiptNo = existing.receiptNo || d.receiptNo || ('69-' + String(d.id).slice(-3));
          if ((!d.imgUrl || d.imgUrl === 'DB_IMAGE') && existing.imgUrl) {
            d.imgUrl = String(existing.imgUrl);
          }
          d.totalAmount = d.calcElec + d.calcWater;

          await env.DB.prepare(`
            UPDATE records SET
              recorder = ?, elecPrev = ?, elecCurr = ?, elecUnits = ?,
              waterPrev = ?, waterCurr = ?, waterUnits = ?,
              status = ?, updatedAt = ?, calcElec = ?, calcWater = ?,
              location = ?, receiptNo = ?, imgUrl = ?, totalAmount = ?
            WHERE id = ?
          `).bind(
            d.recorder, d.elecPrev, d.elecCurr, d.elecUnits,
            d.waterPrev, d.waterCurr, d.waterUnits,
            d.status, d.updatedAt, d.calcElec, d.calcWater,
            d.location, d.receiptNo, d.imgUrl, d.totalAmount,
            d.id
          ).run();
        } else {
          d.id = Number(d.id) || Date.now();
          d.status = 'ค้างชำระ / รอชำระ';
          d.receiptNo = d.receiptNo || ('69-' + String(d.id).slice(-3));
          d.totalAmount = d.calcElec + d.calcWater;

          await env.DB.prepare(`
            INSERT INTO records (
              id, room, month, recorder,
              elecPrev, elecCurr, elecUnits,
              waterPrev, waterCurr, waterUnits,
              status, type, updatedAt,
              calcElec, calcWater, location, receiptNo, imgUrl, totalAmount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
            d.id, d.room, d.month, d.recorder,
            d.elecPrev, d.elecCurr, d.elecUnits,
            d.waterPrev, d.waterCurr, d.waterUnits,
            d.status, d.type, d.updatedAt,
            d.calcElec, d.calcWater, d.location, d.receiptNo, d.imgUrl, d.totalAmount
          ).run();
        }

        context.waitUntil(syncRecordToGoogleSheets(env, 'upsert', d));

        const records = await fetchAllRecords(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, records, message: 'บันทึกข้อมูลเรียบร้อยแล้ว' } });
      }

      case 'adminLogin': {
        const expectedUser = String(env.ADMIN_USER || env.ADMIN_USERNAME || 'tp').trim();
        const expectedPass = String(env.ADMIN_PASS || env.ADMIN_PASSWORD || '123456').trim();
        if (String(payload.username || '').trim() !== expectedUser || String(payload.password || '').trim() !== expectedPass) {
          return jsonResponse({ ok: true, data: { ok: false, message: 'รหัสผ่านไม่ถูกต้อง' } });
        }
        const newToken = await createAdminToken(expectedUser, env);
        return jsonResponse({ ok: true, data: { ok: true, token: newToken } });
      }

      case 'adminUpdateRecord': {
        await requireAdmin(token, env);
        const d = normalizeRecordInput(payload.record || {});
        if (!d.id) throw new Error('ไม่พบรหัสรายการ');

        const oldRow = await env.DB.prepare('SELECT * FROM records WHERE id = ?').bind(d.id).first();
        if (d.imgUrl === 'DB_IMAGE') {
          d.imgUrl = oldRow ? String(oldRow.imgUrl || '') : '';
        }

        await env.DB.prepare(`
          UPDATE records SET
            room = ?, month = ?, recorder = ?,
            elecPrev = ?, elecCurr = ?, elecUnits = ?,
            waterPrev = ?, waterCurr = ?, waterUnits = ?,
            status = ?, type = ?, updatedAt = ?,
            calcElec = ?, calcWater = ?, location = ?,
            receiptNo = ?, imgUrl = ?, totalAmount = ?
          WHERE id = ?
        `).bind(
          d.room, d.month, d.recorder,
          d.elecPrev, d.elecCurr, d.elecUnits,
          d.waterPrev, d.waterCurr, d.waterUnits,
          d.status, d.type, d.updatedAt,
          d.calcElec, d.calcWater, d.location,
          d.receiptNo, d.imgUrl, d.totalAmount,
          d.id
        ).run();

        // ส่งข้อมูลเดิม (oldRecord) แนบไปด้วย เผื่อมีการแก้ชื่อห้อง เดือน หรือประเภท จะได้ลบแถวเก่าในชีทแยกออกให้ด้วย
        const oldRecord = oldRow ? {
          id: Number(oldRow.id),
          room: String(oldRow.room || ''),
          month: String(oldRow.month || ''),
          type: String(oldRow.type || '')
        } : null;

        context.waitUntil(syncRecordToGoogleSheets(env, 'upsert', d, oldRecord));

        const records = await fetchAllRecords(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, records } });
      }

      case 'adminDeleteRecord': {
        await requireAdmin(token, env);
        const id = Number(payload.id);
        const existing = await env.DB.prepare('SELECT id, room, month, type FROM records WHERE id = ?').bind(id).first();
        await env.DB.prepare('DELETE FROM records WHERE id = ?').bind(id).run();

        context.waitUntil(syncDeleteToGoogleSheets(env, id, existing || null));

        const records = await fetchAllRecords(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, records } });
      }

      case 'adminSaveConfigItem': {
        await requireAdmin(token, env);
        const kind = String(payload.kind || '').trim();
        const value = String(payload.value || '').trim();
        if (!value) throw new Error('กรุณากรอกรายการ');

        const exists = await env.DB.prepare(
          'SELECT id FROM app_config WHERE kind = ? AND value = ? AND active = 1'
        ).bind(kind, value).first();

        if (!exists) {
          await env.DB.prepare('INSERT INTO app_config (kind, value, active) VALUES (?, ?, 1)').bind(kind, value).run();
        }
        const config = await fetchAppConfig(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, config } });
      }

      case 'adminDeleteConfigItem': {
        await requireAdmin(token, env);
        const kind = String(payload.kind || '').trim();
        const value = String(payload.value || '').trim();
        await env.DB.prepare('DELETE FROM app_config WHERE kind = ? AND value = ?').bind(kind, value).run();
        const config = await fetchAppConfig(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, config } });
      }

      case 'adminSaveInstructions': {
        await requireAdmin(token, env);
        await env.DB.prepare("DELETE FROM app_config WHERE kind IN ('instStudent', 'instTeacher')").run();
        if (payload.instStudent) {
          await env.DB.prepare("INSERT INTO app_config (kind, value, active) VALUES ('instStudent', ?, 1)").bind(String(payload.instStudent)).run();
        }
        if (payload.instTeacher) {
          await env.DB.prepare("INSERT INTO app_config (kind, value, active) VALUES ('instTeacher', ?, 1)").bind(String(payload.instTeacher)).run();
        }
        const config = await fetchAppConfig(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, config } });
      }

      case 'adminSaveDocumentConfig': {
        await requireAdmin(token, env);
        const data = payload.data || {};
        const allowedKeys = [
          'invoiceHeader', 'invoiceOrganization', 'invoiceFooter',
          'receiptHeader', 'receiptOrganization', 'receiptFooter', 'receiptSignature'
        ];
        for (const key of allowedKeys) {
          if (Object.prototype.hasOwnProperty.call(data, key)) {
            await upsertConfig(env.DB, key, String(data[key] ?? '').trim());
          }
        }
        const config = await fetchAppConfig(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, config } });
      }

      case 'adminUploadDocumentLogo': {
        await requireAdmin(token, env);
        const key = payload.documentType === 'receipt' ? 'receiptLogoData' : 'invoiceLogoData';
        const dataUrl = String(payload.dataUrl || '');
        if (!dataUrl.startsWith('data:image/')) throw new Error('ไฟล์รูปภาพไม่ถูกต้อง');
        await upsertConfig(env.DB, key, dataUrl);
        const config = await fetchAppConfig(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, imageData: dataUrl, config } });
      }

      case 'adminSyncAllToSheets': {
        await requireAdmin(token, env);
        const webhookUrl = getWebhookUrl(env);
        if (!webhookUrl) throw new Error('ยังไม่ได้ตั้งค่า GAS_WEBHOOK_URL ใน Cloudflare');
        const secret = getWebhookSecret(env);

        const countRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM records').first();
        const totalCount = Number(countRow?.cnt || 0);
        const pageSize = 20;

        for (let offset = 0; offset < totalCount; offset += pageSize) {
          const { results } = await env.DB.prepare(
            'SELECT * FROM records ORDER BY id DESC LIMIT ? OFFSET ?'
          ).bind(pageSize, offset).all();

          if (!results || !results.length) break;

          const res = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ secret, action: 'bulk_upsert', records: results })
          });
          const result = await res.json();
          if (!result.ok) throw new Error(result.error || 'ซิงก์ไม่สำเร็จ');

          if (result.updatedImages && typeof result.updatedImages === 'object') {
            for (const [recId, driveUrl] of Object.entries(result.updatedImages)) {
              if (driveUrl && String(driveUrl).startsWith('http')) {
                await env.DB.prepare('UPDATE records SET imgUrl = ? WHERE id = ?')
                  .bind(String(driveUrl), Number(recId))
                  .run();
              }
            }
          }
        }

        return jsonResponse({ ok: true, data: { ok: true, count: totalCount } });
      }

      case 'adminImportFromSheets': {
        await requireAdmin(token, env);
        const webhookUrl = getWebhookUrl(env);
        if (!webhookUrl) throw new Error('ยังไม่ได้ตั้งค่า GAS_WEBHOOK_URL ใน Cloudflare');
        const secret = getWebhookSecret(env);
        const url = `${webhookUrl}?action=export_all&secret=${encodeURIComponent(secret)}`;

        const res = await fetch(url);
        const sheetData = await res.json();
        if (!sheetData.ok) throw new Error(sheetData.error || 'ดึงข้อมูลจาก Sheets ไม่สำเร็จ');

        const batchItems = [];

        // ล้างรายการเดือนเก่าใน D1 แล้วนำเข้าใหม่ตามลำดับใน Sheets เป๊ะๆ
        if (Array.isArray(sheetData.months) && sheetData.months.length) {
          batchItems.push({
            stmt: env.DB.prepare('DELETE FROM active_months'),
            size: 60
          });
          for (const m of sheetData.months) {
            if (m) {
              const val = String(m).trim();
              batchItems.push({
                stmt: env.DB.prepare('INSERT OR IGNORE INTO active_months (month_name) VALUES (?)').bind(val),
                size: val.length + 60
              });
            }
          }
        }

        if (sheetData.config) {
          const cfg = sheetData.config;
          const mapList = [
            ['studentRoom', cfg.studentRooms],
            ['teacherRoom', cfg.teacherRooms],
            ['foreignTeacherRoom', cfg.foreignTeacherRooms],
            ['shopRoom', cfg.shopRooms],
            ['location', cfg.locations]
          ];
          for (const [kind, list] of mapList) {
            if (Array.isArray(list) && list.length) {
              batchItems.push({
                stmt: env.DB.prepare('DELETE FROM app_config WHERE kind = ?').bind(kind),
                size: 80
              });
              for (const val of list) {
                if (val) {
                  const cleanVal = String(val).trim();
                  batchItems.push({
                    stmt: env.DB.prepare('INSERT INTO app_config (kind, value, active) VALUES (?, ?, 1)').bind(kind, cleanVal),
                    size: cleanVal.length + 80
                  });
                }
              }
            }
          }
          const singleKeys = [
            'instStudent', 'instTeacher', 'invoiceHeader', 'invoiceOrganization',
            'invoiceFooter', 'receiptHeader', 'receiptOrganization', 'receiptFooter',
            'receiptSignature', 'invoiceLogoData', 'receiptLogoData'
          ];
          for (const k of singleKeys) {
            if (cfg[k]) {
              const strVal = String(cfg[k]);
              batchItems.push({
                stmt: env.DB.prepare('DELETE FROM app_config WHERE kind = ?').bind(k),
                size: 80
              });
              batchItems.push({
                stmt: env.DB.prepare('INSERT INTO app_config (kind, value, active) VALUES (?, ?, 1)').bind(k, strVal),
                size: strVal.length + 80
              });
            }
          }
        }

        let importedCount = 0;
        const baseId = Date.now();
        if (Array.isArray(sheetData.records)) {
          sheetData.records.forEach((r, idx) => {
            const d = normalizeRecordInput(r);
            if (!d.room) return;
            const safeId = (Number.isFinite(d.id) && d.id > 0) ? d.id : (baseId + idx);
            const rowSize = d.room.length + d.month.length + d.imgUrl.length + 300;
            batchItems.push({
              stmt: env.DB.prepare(`
                INSERT OR REPLACE INTO records (
                  id, room, month, recorder,
                  elecPrev, elecCurr, elecUnits,
                  waterPrev, waterCurr, waterUnits,
                  status, type, updatedAt,
                  calcElec, calcWater, location, receiptNo, imgUrl, totalAmount
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `).bind(
                safeId, d.room, d.month, d.recorder,
                d.elecPrev, d.elecCurr, d.elecUnits,
                d.waterPrev, d.waterCurr, d.waterUnits,
                d.status, d.type, d.updatedAt,
                d.calcElec, d.calcWater, d.location, d.receiptNo, d.imgUrl, d.totalAmount
              ),
              size: rowSize
            });
            importedCount++;
          });
        }

        if (batchItems.length) {
          await runBatchSafe(env.DB, batchItems, 350000, 25);
        }

        const records = await fetchAllRecords(env.DB);
        const config = await fetchAppConfig(env.DB);
        const months = await fetchActiveMonths(env.DB);
        return jsonResponse({ ok: true, data: { ok: true, importedCount, records, config, months } });
      }

      default:
        return jsonResponse({ ok: false, error: `ไม่รู้จักคำสั่ง: ${action}` }, 400);
    }
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์' }, 500);
  }
}

/* ================= HELPER FUNCTIONS ================= */

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });
}

function getThaiNowString() {
  return new Date().toLocaleString('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function normalizeRecordInput(raw) {
  const elecPrev = Number(raw.elecPrev) || 0;
  const elecCurr = Number(raw.elecCurr) || 0;
  const elecUnits = raw.elecUnits !== undefined && raw.elecUnits !== ''
    ? Number(raw.elecUnits)
    : Math.max(0, elecCurr - elecPrev);

  const wPrev = String(raw.waterPrev ?? '').trim();
  const wCurr = String(raw.waterCurr ?? '').trim();
  let wUnits = raw.waterUnits !== undefined && raw.waterUnits !== null && String(raw.waterUnits).trim() !== ''
    ? String(raw.waterUnits).trim()
    : '0';

  if (/^\d+(?:\.\d+)?$/.test(wPrev) && /^\d+(?:\.\d+)?$/.test(wCurr)) {
    wUnits = String(Math.max(0, Number(wCurr) - Number(wPrev)));
  } else if ((wPrev.includes('-') || wCurr.includes('-')) && (wUnits === '0' || wUnits === '')) {
    wUnits = '-';
  }

  const calcElec = Number(raw.calcElec) || 0;
  const calcWater = Number(raw.calcWater) || 0;

  return {
    id: raw.id ? Number(raw.id) : 0,
    room: String(raw.room || '').trim(),
    month: String(raw.month || '').trim(),
    recorder: String(raw.recorder || '').trim(),
    elecPrev,
    elecCurr,
    elecUnits,
    waterPrev: wPrev,
    waterCurr: wCurr,
    waterUnits: wUnits,
    status: String(raw.status || 'ค้างชำระ / รอชำระ').trim(),
    type: String(raw.type || 'student').trim(),
    updatedAt: getThaiNowString(),
    calcElec,
    calcWater,
    location: String(raw.location || '').trim(),
    receiptNo: String(raw.receiptNo || '').trim(),
    imgUrl: String(raw.imgUrl || '').trim(),
    totalAmount: calcElec + calcWater
  };
}

async function fetchAllRecords(db) {
  const { results } = await db.prepare(`
    SELECT
      id, room, month, recorder,
      elecPrev, elecCurr, elecUnits,
      waterPrev, waterCurr, waterUnits,
      status, type, updatedAt,
      calcElec, calcWater, location, receiptNo,
      CASE
        WHEN LENGTH(imgUrl) > 1000 THEN 'DB_IMAGE'
        ELSE imgUrl
      END AS imgUrl,
      totalAmount
    FROM records
    ORDER BY id DESC
  `).all();

  return (results || []).map(r => ({
    id: Number(r.id),
    room: String(r.room || ''),
    month: String(r.month || ''),
    recorder: String(r.recorder || ''),
    elecPrev: Number(r.elecPrev) || 0,
    elecCurr: Number(r.elecCurr) || 0,
    elecUnits: Number(r.elecUnits) || 0,
    waterPrev: String(r.waterPrev || ''),
    waterCurr: String(r.waterCurr || ''),
    waterUnits: String(r.waterUnits || '0'),
    status: String(r.status || 'ค้างชำระ / รอชำระ'),
    type: String(r.type || 'student'),
    calcElec: Number(r.calcElec) || 0,
    calcWater: Number(r.calcWater) || 0,
    location: String(r.location || ''),
    receiptNo: String(r.receiptNo || ''),
    imgUrl: String(r.imgUrl || ''),
    totalAmount: Number(r.totalAmount) || ((Number(r.calcElec) || 0) + (Number(r.calcWater) || 0))
  }));
}

async function fetchActiveMonths(db) {
  const { results } = await db.prepare('SELECT month_name FROM active_months ORDER BY id ASC').all();
  const months = (results || []).map(r => String(r.month_name).trim()).filter(Boolean);
  return months.length ? months : ['พ.ค. 2569'];
}

async function fetchAppConfig(db) {
  const { results } = await db.prepare('SELECT kind, value FROM app_config WHERE active = 1').all();
  const result = {
    studentRooms: [],
    teacherRooms: [],
    foreignTeacherRooms: [],
    shopRooms: [],
    locations: [],
    instStudent: '',
    instTeacher: '',
    invoiceHeader: 'ใบแจ้งยอดค่าไฟฟ้าและค่าน้ำประปา',
    invoiceOrganization: 'โรงเรียนท่าวังผาพิทยาคม',
    invoiceFooter: 'กรุณาชำระเงินที่งานการเงินภายในสัปดาห์แรกของเดือนถัดไป',
    receiptHeader: 'ใบเสร็จรับเงิน',
    receiptOrganization: 'โรงเรียนท่าวังผาพิทยาคม',
    receiptFooter: 'ขอบคุณที่ชำระเงิน',
    receiptSignature: 'ผู้รับเงิน / งานการเงิน โรงเรียนท่าวังผาพิทยาคม',
    invoiceLogoData: '',
    receiptLogoData: ''
  };

  for (const row of (results || [])) {
    const kind = String(row.kind || '').trim();
    const val = String(row.value || '').trim();
    if (!val) continue;

    if (kind === 'studentRoom') result.studentRooms.push(val);
    else if (kind === 'teacherRoom') result.teacherRooms.push(val);
    else if (kind === 'foreignTeacherRoom') result.foreignTeacherRooms.push(val);
    else if (kind === 'shopRoom') result.shopRooms.push(val);
    else if (kind === 'location') result.locations.push(val);
    else if (Object.prototype.hasOwnProperty.call(result, kind)) {
      result[kind] = val;
    }
  }
  return result;
}

async function upsertConfig(db, kind, value) {
  await db.prepare('DELETE FROM app_config WHERE kind = ?').bind(kind).run();
  await db.prepare('INSERT INTO app_config (kind, value, active) VALUES (?, ?, 1)').bind(kind, value).run();
}

/* ================= GOOGLE SHEETS AUTO-SYNC ================= */

async function syncRecordToGoogleSheets(env, action, record, oldRecord = null) {
  const webhookUrl = getWebhookUrl(env);
  if (!webhookUrl) return;
  try {
    const secret = getWebhookSecret(env);
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, action, record, oldRecord })
    });

    const resJson = await response.json();
    if (resJson && resJson.ok && resJson.imgUrl && resJson.imgUrl.startsWith('http') && record.id) {
      await env.DB.prepare('UPDATE records SET imgUrl = ? WHERE id = ?')
        .bind(resJson.imgUrl, Number(record.id))
        .run();
    }
  } catch (err) {
    console.error('Sync to Google Sheets failed:', err);
  }
}

async function syncDeleteToGoogleSheets(env, id, record = null) {
  const webhookUrl = getWebhookUrl(env);
  if (!webhookUrl) return;
  try {
    const secret = getWebhookSecret(env);
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, action: 'delete', id, record })
    });
  } catch (err) {
    console.error('Delete sync to Google Sheets failed:', err);
  }
}

/* ================= STATELESS HMAC AUTH TOKEN ================= */

async function getSigningKey(env) {
  const secretText = getWebhookSecret(env);
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    enc.encode(secretText),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function createAdminToken(username, env) {
  const exp = Date.now() + 6 * 60 * 60 * 1000;
  const payload = btoa(JSON.stringify({ u: username, exp }));
  const key = await getSigningKey(env);
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sig = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));
  return `${payload}.${sig}`;
}

async function requireAdmin(token, env) {
  if (!token || !token.includes('.')) throw new Error('กรุณาเข้าสู่ระบบแอดมินใหม่');
  const [payloadB64, sigB64] = token.split('.');
  const key = await getSigningKey(env);
  const sigBytes = Uint8Array.from(atob(sigB64), c => c.charCodeAt(0));
  const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payloadB64));
  if (!valid) throw new Error('โทเค็นแอดมินไม่ถูกต้อง');

  const parsed = JSON.parse(atob(payloadB64));
  if (!parsed.exp || Date.now() > parsed.exp) throw new Error('เซสชันผู้ดูแลหมดอายุ กรุณาเข้าสู่ระบบใหม่');
}
