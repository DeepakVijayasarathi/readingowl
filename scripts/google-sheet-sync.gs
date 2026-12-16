// Google Sheet setup:
// 1. Open a new Google Sheet > Extensions > Apps Script, and paste this file.
// 2. Project Settings > Script properties: add SECRET with a long random value.
// 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
// 4. Put the web app URL in GOOGLE_SHEET_WEBHOOK_URL and the same SECRET in GOOGLE_SHEET_SECRET.
const COLS = ['id', 'createdAt', 'name', 'phone', 'email', 'childAge', 'country', 'city', 'intent', 'message', 'src', 'score', 'tier', 'status', 'followUp', 'notes']

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(30000)
  try {
    const body = JSON.parse(e.postData.contents)
    if (body.secret !== PropertiesService.getScriptProperties().getProperty('SECRET')) return reply({ ok: false, error: 'Wrong secret' })
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    if (!sheet.getLastRow()) sheet.appendRow(COLS)
    const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().map(r => r[0])
    body.leads.forEach(l => {
      // A leading apostrophe stops visitor text from running as a spreadsheet formula.
      const row = COLS.map(c => { const v = String(l[c] === undefined ? '' : l[c]); return /^[=+\-@]/.test(v) ? "'" + v : v })
      const at = ids.indexOf(l.id)
      if (at > 0) sheet.getRange(at + 1, 1, 1, COLS.length).setValues([row])
      else { sheet.appendRow(row); ids.push(l.id) }
    })
    return reply({ ok: true })
  } finally { lock.releaseLock() }
}
const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)
