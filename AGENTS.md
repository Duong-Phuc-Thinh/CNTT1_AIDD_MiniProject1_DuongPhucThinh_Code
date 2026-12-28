# Quy ước làm việc: repo `library`

## Lệnh

- Chạy bộ test hợp đồng: `npm test`
- Chạy thử danh sách sách (trên bản sao dữ liệu, hôm nay 18/12/2026): `node scripts/try.js books`
- Chạy thử mượn sách: `node scripts/try.js borrow S03 BD05`
- Chạy thử trả sách: `node scripts/try.js return PM004`
- Chạy thử phiếu quá hạn: `node scripts/try.js overdue`
- Chạy thử tìm kiếm sách: `node scripts/try.js search mang`
- Cú pháp chạy trực tiếp ứng dụng: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và khối `USAGE`.
- `src/store.js`: `readData(name)` và `writeData(name, data)` đọc ghi JSON qua biến môi trường `APP_DATA` (mặc định `data/`).
- `src/dates.js`: `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()` theo chuẩn UTC và biến `TODAY`.
- `data/`: dữ liệu thật của thư viện gồm `data/books.json`, `data/readers.json`, `data/loans.json`.
- `docs/contract.md`: hợp đồng cố định cho 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js`: chạy thử lệnh trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ 18 ca test hợp đồng gốc.

## Quy ước code

- Dùng Node thuần (Node 18+, CommonJS `require`/`module.exports`), không dùng thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu bắt buộc đi qua `readData` và `writeData` trong `src/store.js`; không tự đọc ghi đường dẫn `data/`.
- Mọi phép tính ngày và ngày hôm nay bắt buộc dùng `today()`, `addDays()`, `daysBetween()`, `formatDate()` trong `src/dates.js`.
- Thành công in kết quả qua `console.log` (mã thoát `0`); lỗi người dùng in đúng 1 dòng qua `console.error` (mã thoát `1`), không in `stdout`, không đổi dữ liệu.
- Câu in ra, câu lỗi và thứ tự kiểm lỗi phải khớp từng chữ với `docs/contract.md`.
- Mã sách, mã bạn đọc, mã phiếu đầu vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu; câu in kết quả dùng mã viết hoa trong dữ liệu, câu lỗi "Không có ..." in lại đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu.

## Không được làm

- Không sửa tay các tệp trong `data/`; luôn dùng `node scripts/try.js` khi chạy thử lệnh có ghi dữ liệu.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` và `package.json`.
- Không cài đặt gói npm (`npm install`) hay thêm phụ thuộc ngoài.
- Không tự chạy `git add` hay `git commit`; dừng sau khi hoàn thành từng bước để người làm đọc diff và tự commit.
- Không sửa tệp spec đã duyệt trong quá trình lập trình các task.
