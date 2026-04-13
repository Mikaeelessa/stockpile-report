<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Stockpile Report Generator</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --green-deep: #0d2418;
  --green-mid: #1a3a2a;
  --green-accent: #2d6a4f;
  --green-light: #52b788;
  --red-soft: #c0392b;
  --gray-100: #f8f9fa;
  --gray-200: #e9ecef;
  --gray-400: #adb5bd;
  --gray-600: #6c757d;
  --gray-800: #343a40;
  --white: #ffffff;
}
body { font-family: 'IBM Plex Sans', sans-serif; background: var(--green-deep); color: var(--white); min-height: 100vh; padding: 2rem 1rem; }

.app-header { text-align: center; margin-bottom: 2rem; }
.app-header h1 { font-family: 'IBM Plex Mono', monospace; font-size: 1rem; font-weight: 500; letter-spacing: 0.15em; text-transform: uppercase; color: var(--green-light); margin-bottom: 0.3rem; }
.app-header p { font-size: 0.78rem; color: rgba(255,255,255,0.35); letter-spacing: 0.04em; }

.upload-zone { max-width: 540px; margin: 0 auto 1.2rem; border: 1.5px dashed rgba(82,183,136,0.35); border-radius: 12px; padding: 2rem; text-align: center; cursor: pointer; transition: all 0.2s; background: rgba(45,106,79,0.07); position: relative; }
.upload-zone:hover, .upload-zone.drag-over { border-color: var(--green-light); background: rgba(45,106,79,0.16); }
.upload-zone input[type="file"] { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
.upload-icon { width: 44px; height: 44px; margin: 0 auto 0.8rem; background: rgba(82,183,136,0.12); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.upload-icon svg { width: 20px; height: 20px; stroke: var(--green-light); fill: none; stroke-width: 1.5; }
.upload-zone h2 { font-size: 0.9rem; font-weight: 500; color: rgba(255,255,255,0.8); margin-bottom: 0.25rem; }
.upload-zone p { font-size: 0.75rem; color: rgba(255,255,255,0.3); }
#preview-img { max-width: 100%; max-height: 140px; border-radius: 6px; margin-top: 0.8rem; display: none; object-fit: contain; }

.generate-btn { display: block; max-width: 540px; width: 100%; margin: 0 auto 1rem; padding: 0.8rem; background: var(--green-accent); color: var(--white); border: none; border-radius: 8px; font-family: 'IBM Plex Mono', monospace; font-size: 0.82rem; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: background 0.2s; }
.generate-btn:hover:not(:disabled) { background: var(--green-light); color: var(--green-deep); }
.generate-btn:disabled { opacity: 0.35; cursor: not-allowed; }

.status-bar { max-width: 540px; margin: 0 auto 1rem; font-family: 'IBM Plex Mono', monospace; font-size: 0.72rem; color: var(--green-light); text-align: center; min-height: 1rem; letter-spacing: 0.05em; }
.error-box { max-width: 540px; margin: 0 auto 1rem; padding: 0.8rem 1rem; background: rgba(230,57,70,0.1); border: 1px solid rgba(230,57,70,0.3); border-radius: 8px; font-size: 0.78rem; color: #ff8a8a; display: none; font-family: 'IBM Plex Mono', monospace; line-height: 1.5; }

/* ── REPORT CARD ── */
#report-card { max-width: 640px; margin: 0 auto; background: var(--white); border-radius: 14px; overflow: hidden; display: none; color: var(--gray-800); }

.rc-header { background: var(--green-mid); color: var(--white); padding: 18px 24px 14px; }
.rc-header-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 3px; }
.rc-header h1 { font-family: 'IBM Plex Mono', monospace; font-size: 0.95rem; font-weight: 500; letter-spacing: 0.06em; }
.rc-date { font-size: 0.7rem; opacity: 0.55; font-family: 'IBM Plex Mono', monospace; margin-top: 3px; }
.rc-badge { font-size: 0.62rem; background: rgba(255,255,255,0.13); padding: 3px 9px; border-radius: 20px; letter-spacing: 0.06em; font-family: 'IBM Plex Mono', monospace; white-space: nowrap; margin-top: 2px; }

.rc-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--gray-200); border-bottom: 1px solid var(--gray-200); }
.rc-kpi { background: var(--white); padding: 13px 15px; text-align: center; }
.rc-kpi.featured { background: #f0faf4; }
.rc-kpi-label { font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--gray-400); margin-bottom: 4px; font-family: 'IBM Plex Mono', monospace; }
.rc-kpi-val { font-size: 1.35rem; font-weight: 600; color: var(--green-mid); font-family: 'IBM Plex Mono', monospace; line-height: 1; }

.rc-section { padding: 14px 24px; border-bottom: 1px solid var(--gray-200); }
.rc-section:last-child { border-bottom: none; }
.rc-section-title { font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--gray-400); margin-bottom: 10px; font-family: 'IBM Plex Mono', monospace; }

.spec-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.spec-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: var(--gray-100); border-radius: 5px; font-size: 0.76rem; }
.spec-name { color: var(--gray-600); }
.spec-right { display: flex; align-items: center; gap: 6px; }
.spec-val { font-weight: 500; font-family: 'IBM Plex Mono', monospace; font-size: 0.78rem; }
.dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dot-ok { background: #2d6a4f; }
.dot-watch { background: #f4a261; }
.dot-fail { background: #e63946; }

.trains-tbl { width: 100%; border-collapse: collapse; font-size: 0.72rem; table-layout: fixed; }
.trains-tbl th { text-align: left; padding: 3px 5px 7px; font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--gray-400); border-bottom: 1px solid var(--gray-200); font-family: 'IBM Plex Mono', monospace; font-weight: 500; }
.trains-tbl td { padding: 5px 5px; border-bottom: 0.5px solid var(--gray-200); color: var(--gray-800); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.trains-tbl tr:last-child td { border-bottom: none; }
.actual-id { color: var(--red-soft) !important; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }
.normal-id { font-family: 'IBM Plex Mono', monospace; }
.coa { color: var(--gray-400); font-style: italic; font-size: 0.65rem; }
.num { text-align: right; font-family: 'IBM Plex Mono', monospace; }
.neg { color: var(--red-soft); text-align: right; font-family: 'IBM Plex Mono', monospace; }
.vessel-row td { background: #fafafa; color: var(--gray-500); font-size: 0.68rem; }

.rc-footer { background: var(--gray-100); padding: 10px 24px; display: flex; justify-content: space-between; align-items: center; font-size: 0.62rem; color: var(--gray-400); font-family: 'IBM Plex Mono', monospace; flex-wrap: wrap; gap: 6px; }
.leg-item { display: flex; align-items: center; gap: 4px; }
.leg-dot-red { width: 6px; height: 6px; background: var(--red-soft); border-radius: 50%; }

.action-row { max-width: 640px; margin: 1rem auto 2rem; display: flex; gap: 8px; }
.action-btn { flex: 1; padding: 0.7rem; border: 1px solid rgba(82,183,136,0.3); border-radius: 8px; background: rgba(45,106,79,0.1); color: var(--green-light); font-family: 'IBM Plex Mono', monospace; font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; }
.action-btn:hover { background: rgba(45,106,79,0.25); border-color: var(--green-light); }

.spinner { display: inline-block; width: 10px; height: 10px; border: 2px solid rgba(82,183,136,0.3); border-top-color: var(--green-light); border-radius: 50%; animation: spin 0.7s linear infinite; margin-right: 6px; vertical-align: middle; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
</head>
<body>

<div class="app-header">
  <h1>Stockpile Report Generator</h1>
  <p>Upload your daily composite screenshot → shareable PNG / PDF</p>
</div>

<div class="upload-zone" id="upload-zone">
  <input type="file" id="file-input" accept="image/*">
  <div class="upload-icon">
    <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
  </div>
  <h2>Drop your screenshot here</h2>
  <p>or click to browse · PNG, JPG, JPEG</p>
  <img id="preview-img" alt="Preview">
</div>

<div class="error-box" id="error-box"></div>
<div class="status-bar" id="status-bar"></div>
<button class="generate-btn" id="generate-btn" disabled>Generate Report</button>

<div id="report-card">
  <div class="rc-header">
    <div class="rc-header-top">
      <div>
        <h1>STOCKPILE COMPOSITE REPORT</h1>
        <div class="rc-date" id="rc-date">—</div>
      </div>
      <div class="rc-badge">AS RECEIVED (ar)</div>
    </div>
  </div>
  <div class="rc-kpis" id="rc-kpis"></div>
  <div class="rc-section">
    <div class="rc-section-title">Spec compliance</div>
    <div class="spec-grid" id="rc-specs"></div>
  </div>
  <div class="rc-section">
    <div class="rc-section-title">All trains</div>
    <table class="trains-tbl">
      <thead>
        <tr>
          <th style="width:20%">Train ID</th>
          <th style="width:16%">Siding</th>
          <th style="width:10%">Date</th>
          <th style="width:15%">VSL</th>
          <th style="width:9%;text-align:right">mt</th>
          <th style="width:7%;text-align:right">NCV</th>
          <th style="width:8%;text-align:right">Kcal</th>
          <th style="width:7%;text-align:right">Ash%</th>
          <th style="width:8%;text-align:right">VM%</th>
        </tr>
      </thead>
      <tbody id="rc-trains"></tbody>
    </table>
  </div>
  <div class="rc-footer">
    <div style="display:flex;gap:14px;flex-wrap:wrap">
      <div class="leg-item"><div class="leg-dot-red"></div>&nbsp;Actuals</div>
      <div style="font-style:italic">COA pending = awaiting allocation</div>
    </div>
    <div id="rc-gen-date">—</div>
  </div>
</div>

<div class="action-row" id="action-row" style="display:none">
  <button class="action-btn" onclick="downloadPNG()">↓ Download PNG</button>
  <button class="action-btn" onclick="downloadPDF()">↓ Download PDF</button>
</div>

<script>
let imgB64 = null, imgMime = null;

const uploadZone = document.getElementById('upload-zone');
const fileInput  = document.getElementById('file-input');
const previewImg = document.getElementById('preview-img');
const genBtn     = document.getElementById('generate-btn');
const statusBar  = document.getElementById('status-bar');
const errorBox   = document.getElementById('error-box');
const reportCard = document.getElementById('report-card');
const actionRow  = document.getElementById('action-row');

uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
uploadZone.addEventListener('drop', e => { e.preventDefault(); uploadZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

function handleFile(file) {
  if (!file.type.startsWith('image/')) { showErr('Please upload an image file (PNG, JPG, JPEG).'); return; }
  hideErr();
  const r = new FileReader();
  r.onload = e => {
    imgB64  = e.target.result.split(',')[1];
    imgMime = file.type;
    previewImg.src = e.target.result;
    previewImg.style.display = 'block';
    genBtn.disabled = false;
    setSt('Image ready — click Generate Report');
  };
  r.readAsDataURL(file);
}

genBtn.addEventListener('click', async () => {
  if (!imgB64) return;
  genBtn.disabled = true;
  reportCard.style.display = 'none';
  actionRow.style.display  = 'none';
  hideErr();
  setSt('<span class="spinner"></span>Analysing screenshot with AI...');

  try {
    const resp = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: imgB64, mediaType: imgMime })
    });

    const json = await resp.json();
    if (!resp.ok) throw new Error(json.error || `HTTP ${resp.status}`);

    setSt('Rendering report...');
    render(json);
    setSt('');
    reportCard.style.display = 'block';
    actionRow.style.display  = 'flex';
    reportCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch(err) {
    showErr('Error: ' + err.message);
    setSt('');
  } finally {
    genBtn.disabled = false;
  }
});

function render(d) {
  const today = new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
  document.getElementById('rc-date').textContent     = 'As at ' + (d.date || today) + ' · As received (ar)';
  document.getElementById('rc-gen-date').textContent = 'Generated ' + today;

  const c = d.composite || {};
  document.getElementById('rc-kpis').innerHTML = [
    { label:'NCV (MJ/kg)', val:c.ncv,             featured:true  },
    { label:'Kcal/kg',     val:c.kcal,            featured:true  },
    { label:'Moisture',    val:c.moisture ? c.moisture+'%' : '—', featured:true  },
    { label:'Ash',         val:c.ash      ? c.ash+'%'      : '—', featured:false },
    { label:'Vol. Matter', val:c.volatile_matter ? c.volatile_matter+'%' : '—', featured:false },
    { label:'Sulphur',     val:c.sulphur  ? c.sulphur+'%'  : '—', featured:false },
  ].map(k => `<div class="rc-kpi${k.featured?' featured':''}">
    <div class="rc-kpi-label">${k.label}</div>
    <div class="rc-kpi-val">${k.val||'—'}</div>
  </div>`).join('');

  const t = d.targets || {};
  document.getElementById('rc-specs').innerHTML = [
    { name:'Moisture',        val:c.moisture,        tgt:t.moisture },
    { name:'Ash',             val:c.ash,             tgt:t.ash },
    { name:'Volatile Matter', val:c.volatile_matter, tgt:t.volatile_matter },
    { name:'Sulphur',         val:c.sulphur,         tgt:t.sulphur },
    { name:'NCV (MJ/kg)',     val:c.ncv,             tgt:t.ncv },
  ].map(s => {
    let st = 'ok';
    if (s.tgt && s.val) {
      const v = parseFloat(s.val), tv = parseFloat(s.tgt.value);
      if (s.tgt.direction === 'max') { if (v > tv) st='fail'; else if (tv-v < 0.3) st='watch'; }
      else { if (v < tv) st = (tv-v < 0.5 ? 'watch' : 'fail'); }
    }
    const arrow = s.tgt ? (s.tgt.direction==='max'?'≤':'≥') : '';
    return `<div class="spec-item">
      <span class="spec-name">${s.name}</span>
      <span class="spec-right">
        <span class="spec-val">${s.val||'—'}</span>
        <span style="font-size:0.62rem;color:#adb5bd">${arrow}${s.tgt?.value||''}</span>
        <div class="dot dot-${st}"></div>
      </span>
    </div>`;
  }).join('');

  document.getElementById('rc-trains').innerHTML = (d.trains||[]).map(tr => {
    if (tr.vessel_departure) return `<tr class="vessel-row">
      <td colspan="2" class="normal-id">🚢 ${tr.id||tr.vsl||'—'}</td>
      <td>${tr.date||'—'}</td><td>Vessel departed</td>
      <td class="neg">${Number(tr.mt||0).toLocaleString()}</td>
      <td class="num">${tr.ncv||'—'}</td><td class="num">${tr.kcal||'—'}</td>
      <td class="num">${tr.ash||'—'}</td><td class="num">${tr.vm||'—'}</td>
    </tr>`;
    const dateCell = tr.date ? tr.date : '<span class="coa">COA pending</span>';
    const vslCell  = tr.vsl  ? tr.vsl  : '<span class="coa">COA pending</span>';
    return `<tr>
      <td class="${tr.actual?'actual-id':'normal-id'}">${tr.id||'—'}</td>
      <td>${tr.siding||'—'}</td>
      <td>${dateCell}</td><td>${vslCell}</td>
      <td class="num">${tr.mt ? Number(tr.mt).toLocaleString() : '—'}</td>
      <td class="num">${tr.ncv||'—'}</td><td class="num">${tr.kcal||'—'}</td>
      <td class="num">${tr.ash||'—'}</td><td class="num">${tr.vm||'—'}</td>
    </tr>`;
  }).join('');
}

async function downloadPNG() {
  setSt('Rendering PNG...');
  const canvas = await html2canvas(reportCard, { scale:2, backgroundColor:'#ffffff', useCORS:true });
  const a = document.createElement('a');
  a.download = 'stockpile-' + new Date().toISOString().slice(0,10) + '.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
  setSt('');
}

async function downloadPDF() {
  setSt('Rendering PDF...');
  const canvas = await html2canvas(reportCard, { scale:2, backgroundColor:'#ffffff', useCORS:true });
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  const raw = atob(imgData.split(',')[1]);
  const len = raw.length;
  const pw  = (canvas.width  / 2 * 0.75).toFixed(2);
  const ph  = (canvas.height / 2 * 0.75).toFixed(2);

  let pdf = '%PDF-1.4\n';
  const off = [];
  const stream = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Img Do\nQ`;

  const objs = [
    `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`,
    `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`,
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents 4 0 R /Resources << /XObject << /Img 5 0 R >> >> >>\nendobj\n`,
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];
  objs.forEach(o => { off.push(pdf.length); pdf += o; });

  off.push(pdf.length);
  pdf += `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${len} >>\nstream\n`;
  for (let i = 0; i < len; i++) pdf += raw[i];
  pdf += '\nendstream\nendobj\n';

  const xref = pdf.length;
  pdf += 'xref\n0 6\n0000000000 65535 f \n';
  off.forEach(o => { pdf += o.toString().padStart(10,'0') + ' 00000 n \n'; });
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const blob = new Blob([pdf], {type:'application/pdf'});
  const a = document.createElement('a');
  a.download = 'stockpile-' + new Date().toISOString().slice(0,10) + '.pdf';
  a.href = URL.createObjectURL(blob);
  a.click();
  setSt('');
}

function setSt(html) { statusBar.innerHTML = html; }
function showErr(m)  { errorBox.textContent = m; errorBox.style.display = 'block'; }
function hideErr()   { errorBox.style.display = 'none'; }
</script>
</body>
</html>
