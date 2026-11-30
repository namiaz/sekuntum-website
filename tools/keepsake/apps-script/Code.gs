/**
 * Sekuntum keepsake trigger. Lives in the Google Sheet (Extensions > Apps Script).
 * When "Customer approved" is ticked on a row of the Keepsakes tab, it checks the row,
 * collects the photo links from the Tally tab and asks GitHub to build and publish the book.
 * The GitHub token is NOT in this file: set it under Project Settings > Script properties as GH_TOKEN.
 */
const OWNER = 'namiaz';
const REPO = 'sekuntum-website';
const TALLY_TAB = '50 Stories with Sekuntum 2027';
const TAB = 'Keepsakes';
const C = {id:1, names:2, label:3, date:4, title:5, p1:6, p2:7, p3:8, quote:9, note:10, type:11, shelf:12, token:13, ok:14, status:15, link:16};
const NOTE_BASE = {
  wedding: 'Thank you for letting us be part of your day. We kept your story just as you told it.',
  corporate: 'Thank you for letting us be part of your event. We kept your story just as you told it.',
  school: 'Thank you for letting us be part of your school day. We kept your story just as you told it.',
  birthday: 'Thank you for letting us be part of the celebration. We kept your story just as you told it.',
  'family event': 'Thank you for letting us be part of your gathering. We kept your story just as you told it.'
};

// Install as a trigger: Triggers > Add trigger > onKeepsakeEdit > From spreadsheet > On edit.
function onKeepsakeEdit(e) {
  const range = e.range;
  const sh = range.getSheet();
  if (sh.getName() !== TAB || range.getColumn() !== C.ok || range.getRow() < 2) return;
  if (range.getValue() !== true) return;
  const row = range.getRow();
  const fail = (msg) => { range.setValue(false); sh.getRange(row, C.status).setValue('Not built: ' + msg); };
  const v = sh.getRange(row, 1, 1, 16).getDisplayValues()[0];
  const get = (k) => String(v[C[k] - 1] || '').trim();

  const need = ['id', 'names', 'label', 'date', 'title', 'p1', 'quote', 'type', 'shelf'];
  const missing = need.filter((k) => !get(k));
  if (missing.length) return fail('fill in: ' + missing.join(', '));
  const type = get('type').toLowerCase();

  let token = get('token');
  if (!token) {
    const a = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const u = Utilities.getUuid().replace(/-/g, '');
    token = '';
    for (let i = 0; i < 10; i++) token += a[parseInt(u.substr(i * 2, 2), 16) % 36];
    sh.getRange(row, C.token).setValue(token);
  }

  const photos = tallyPhotos_(get('id'));
  if (!photos.length) return fail('no photos found for this submission ID');

  const personal = get('note');
  const note = ((NOTE_BASE[type] || 'Thank you for sharing your story with us. We kept it just as you told it.') + ' ' + personal).trim();
  const story = {
    token: token,
    slug: (get('shelf').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50)) || 'story',
    type: type, label: get('label'), names: get('names'), date_label: get('date'),
    title: get('title'), paras: [get('p1'), get('p2'), get('p3')].filter(String),
    pull_quote: get('quote'), note: note, shelf_name: get('shelf'), photos: photos
  };

  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + OWNER + '/' + REPO + '/dispatches', {
    method: 'post', muteHttpExceptions: true, contentType: 'application/json',
    headers: {Authorization: 'Bearer ' + PropertiesService.getScriptProperties().getProperty('GH_TOKEN'),
              Accept: 'application/vnd.github+json'},
    payload: JSON.stringify({event_type: 'build-keepsake', client_payload: {story: JSON.stringify(story)}})
  });
  if (res.getResponseCode() !== 204) return fail('GitHub said ' + res.getResponseCode());
  sh.getRange(row, C.status).setValue('Building. Live in about 3 minutes (' + new Date().toLocaleString() + ')');
  sh.getRange(row, C.link).setValue('https://sekuntum.my/k/' + token + '/');
}

function tallyPhotos_(id) {
  const t = SpreadsheetApp.getActive().getSheetByName(TALLY_TAB);
  if (!t) return [];
  const data = t.getDataRange().getDisplayValues();
  const head = data[0];
  const r = data.find((x, i) => i > 0 && x[0] === id);
  if (!r) return [];
  const urls = [];
  head.forEach((h, i) => {
    if (String(h).toLowerCase().indexOf('upload') === 0) {
      (r[i].match(/https?:\/\/[^\s,]+/g) || []).forEach((u) => urls.push(u));
    }
  });
  return urls.slice(0, 6);
}
