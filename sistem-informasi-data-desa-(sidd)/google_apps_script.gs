
/**
 * GOOGLE APPS SCRIPT FOR SIDD (Sistem Informasi Data Desa)
 * Database: Google Sheets
 */

const SHEET_NAME = "DataDesa";

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = [
      "Timestamp", "Nama Desa", "Penduduk", "Rumah Tangga", 
      "Remaja Putri", "Anak 0-17", "Lembaga PAUD", "Guru PAUD", "Pemanfaatan Pekarangan"
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#e2e8f0");
    sheet.setFrozenRows(1);
  }
}

function doPost(e) {
  setup();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  try {
    const data = JSON.parse(e.postData.contents);
    const row = [
      new Date(),
      data.namaDesa,
      data.jumlahPenduduk,
      data.jumlahRumahTangga,
      data.jumlahRemajaPutri,
      data.jumlahAnak017,
      data.jumlahLembagaPaud,
      data.jumlahGuruPaud,
      data.jumlahPemanfaatanPekarangan
    ];
    
    sheet.appendRow(row);
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Data berhasil disimpan" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  setup();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data.shift(); // Remove headers
  
  const result = data.map(row => {
    const obj = {};
    headers.forEach((header, i) => {
      // Map back to our JS interface keys
      const keyMap = {
        "Nama Desa": "namaDesa",
        "Penduduk": "jumlahPenduduk",
        "Rumah Tangga": "jumlahRumahTangga",
        "Remaja Putri": "jumlahRemajaPutri",
        "Anak 0-17": "jumlahAnak017",
        "Lembaga PAUD": "jumlahLembagaPaud",
        "Guru PAUD": "jumlahGuruPaud",
        "Pemanfaatan Pekarangan": "jumlahPemanfaatanPekarangan",
        "Timestamp": "timestamp"
      };
      const mappedKey = keyMap[header] || header;
      obj[mappedKey] = row[i];
    });
    return obj;
  }).reverse(); // Latest data first
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
