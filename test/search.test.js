// Bộ test cho lệnh mở search <từ khóa> (chạy trên bản sao dữ liệu, không đổi data/).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function lines(text) {
  const result = String(text || '').replace(/\r\n/g, '\n').split('\n').map(x => x.trimEnd());
  while (result.length && result[result.length - 1] === '') result.pop();
  return result;
}

function runChain(commandList, today) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'search-test-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: today || '2026-12-18' };
  try {
    let r;
    for (const command of commandList) {
      r = spawnSync(process.execPath, [APP, ...command], { encoding: 'utf8', env, timeout: 20000 });
    }
    return { code: r.status, output: lines(r.stdout), errors: lines(r.stderr) };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: tìm theo chủ đề không dấu viết thường', () => {
  const r = runChain([['search', 'mang']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn)']);
});

test('search: tìm theo tên tác giả không dấu', () => {
  const r = runChain([['search', 'hung']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn)']);
});

test('search: nhiều từ khớp nhiều sách, giữ thứ tự gốc và ghi (hết) / (còn)', () => {
  const r = runChain([['search', 'du', 'lieu']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, [
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết)',
    'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 (còn)',
  ]);
});

test('search: hỗ trợ chữ hoa và có dấu tiếng Việt (kể cả chữ Đ)', () => {
  const r = runChain([['search', 'Đỗ Hoàng']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn)']);
});

test('search: không tìm thấy sách khớp vẫn trả mã thoát 0', () => {
  const r = runChain([['search', 'python']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['Không tìm thấy sách với từ khóa "python"']);
});

test('search: thiếu từ khóa báo lỗi cách dùng, mã thoát 1', () => {
  const r = runChain([['search']]);
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(r.output, []);
  assert.deepStrictEqual(r.errors, ['Cách dùng: node src/app.js search <từ khóa>']);
});

test('search: từ khóa chỉ gồm khoảng trắng báo lỗi cách dùng, mã thoát 1', () => {
  const r = runChain([['search', '   ']]);
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(r.output, []);
  assert.deepStrictEqual(r.errors, ['Cách dùng: node src/app.js search <từ khóa>']);
});

test('search: phản ánh số bản còn sau khi mượn sách hết bản cuối cùng', () => {
  const r = runChain([['borrow', 'S05', 'BD05'], ['search', 'thuyet trinh']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 0/1 (hết)']);
});
