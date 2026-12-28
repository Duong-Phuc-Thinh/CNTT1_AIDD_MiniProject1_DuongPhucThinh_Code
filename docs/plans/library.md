# Plan triển khai: Thư viện câu lạc bộ Đọc sách (`library`)

**Spec:** `docs/specs/library.md`

### Task 1: Chuẩn hóa dữ liệu dùng chung và lệnh `books`

**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`, `USAGE` từ `src/app.js`
- Produces: `normalizeCode`, `unaccent`, `countAvailableCopies`, `formatBookLine` từ `src/helpers.js`; lệnh `books` trong `run` của `src/app.js`

**Các bước:**
1. Tạo `src/helpers.js` chứa bốn hàm thuần:
   - `normalizeCode(value)`: bỏ khoảng trắng hai đầu và chuyển chữ hoa (`String(value || '').trim().toUpperCase()`).
   - `unaccent(value)`: chuẩn hóa chuỗi tiếng Việt không dấu, thay `đ`/`Đ` thành `d`, viết thường và bỏ khoảng trắng hai đầu.
   - `countAvailableCopies(book, loans)`: lấy `book.copies` trừ số phiếu trong `loans` có `loan.book === book.code && loan.return_date === null`.
   - `formatBookLine(book, loans)`: trả về chuỗi `<code > | <name> | <author> | còn <còn>/<copies>`.
2. Sửa `src/app.js`: đọc `books` và `loans` qua `readData('books')`, `readData('loans')` khi `params[0] === 'books'` và trả `{ code: 0, lines }` theo đúng thứ tự trong `books.json`; lệnh trống hoặc lệnh lạ tiếp tục trả `{ code: 1, errors: USAGE }`.
3. Chạy lệnh kiểm và đối chiếu kết quả:
   - Run: `node scripts/try.js books`
   - Expected: in 8 dòng sách, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng hai `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`
   - Run: `node scripts/try.js delete-all`
   - Expected: dòng đầu `Cách dùng:`, `mã thoát 1`
4. Dừng lại để người làm đọc `git diff` và kiểm tra kết quả.

### Task 2: Tạo phiếu mượn cơ bản và kiểm tra mã hợp lệ cho lệnh `borrow`

**Files:**
- Create: `src/commands/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode` từ `src/helpers.js`), `readData`, `writeData` từ `src/store.js`, `today`, `addDays`, `formatDate` từ `src/dates.js`
- Produces: `nextLoanCode`, `handleBorrow` từ `src/commands/borrow.js`

**Các bước:**
1. Tạo `src/commands/borrow.js`:
   - `nextLoanCode(loans)`: tìm số lớn nhất ở phần số sau tiền tố `PM` trong `loans` (0 nếu rỗng), cộng 1, định dạng đủ 3 chữ số `PM` + `padStart(3, '0')` (`PM009` thành `PM010`).
   - `handleBorrow(args)`:
     - Kiểm lỗi 1: thiếu `args[0]` hoặc `args[1]` (hoặc rỗng sau `trim()`) → trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
     - Giữ nguyên chuỗi đã `trim()` (`rawBook`, `rawReader`) để in câu lỗi; chuẩn hóa bằng `normalizeCode` để tra cứu trong `readData('books')` và `readData('readers')`.
     - Kiểm lỗi 2: không thấy sách → `{ code: 1, errors: ['Không có sách ' + rawBook] }`.
     - Kiểm lỗi 3: không thấy bạn đọc → `{ code: 1, errors: ['Không có bạn đọc ' + rawReader] }`.
     - Hợp lệ: tính `borrowDate = today()`, `dueDate = addDays(borrowDate, 14)`, tạo phiếu mới với `return_date: null`, ghi bằng `writeData('loans', loans)`, trả `{ code: 0, lines: ['Đã tạo phiếu <code >: <book> cho <reader>, hạn trả ' + formatDate(dueDate)] }`.
2. Sửa `src/app.js`: nối nhánh `borrow` gọi `handleBorrow(params.slice(1))`.
3. Chạy lệnh kiểm và đối chiếu kết quả:
   - Run: `node scripts/try.js borrow S03 BD05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `mã thoát 0`
   - Run: `node scripts/try.js borrow s03 bd05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `mã thoát 0`
   - Run: `node scripts/try.js borrow S03 BD05 + books`
   - Expected: có dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
   - Run: `node scripts/try.js borrow S01`
   - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`
   - Run: `node scripts/try.js borrow s99 BD01`
   - Expected: `Không có sách s99`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S01 bd09`
   - Expected: `Không có bạn đọc bd09`, `mã thoát 1`
4. Dừng lại để người làm đọc `git diff` và kiểm tra kết quả.

### Task 3: Bổ sung ba quy định ràng buộc khi mượn sách trong lệnh `borrow`

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/commands/borrow.js`

**Interfaces:**
- Consumes: Task 1 (`countAvailableCopies` từ `src/helpers.js`), Task 2 (`handleBorrow` từ `src/commands/borrow.js`), `today` từ `src/dates.js`
- Produces: `isOverdueLoan`, `getActiveLoansByReader`, `hasOverdueLoan` từ `src/helpers.js`

**Các bước:**
1. Sửa `src/helpers.js`, thêm ba hàm:
   - `isOverdueLoan(loan, currentDate)`: trả `true` khi `loan.return_date === null && loan.due_date < currentDate` (đến hạn đúng hôm nay không tính quá hạn).
   - `getActiveLoansByReader(loans, readerCode)`: lọc các phiếu có `loan.reader === readerCode && loan.return_date === null`.
   - `hasOverdueLoan(loans, readerCode, currentDate)`: trả `true` nếu bạn đọc có ít nhất một phiếu thỏa `isOverdueLoan`.
2. Sửa `src/commands/borrow.js`, chèn kiểm tra theo đúng thứ tự ưu tiên 4 → 5 → 6 trước khi ghi `loans.json`:
   - Lỗi 4: `hasOverdueLoan(loans, reader.code, borrowDate)` → `{ code: 1, errors: [reader.code + ' có sách quá hạn, cần trả trước khi mượn'] }`.
   - Lỗi 5: `getActiveLoansByReader(loans, reader.code).length >= 3` → `{ code: 1, errors: [reader.code + ' đang mượn 3 cuốn, không mượn thêm được'] }`.
   - Lỗi 6: `countAvailableCopies(book, loans) <= 0` → `{ code: 1, errors: ['Sách ' + book.code + ' đã hết bản'] }`.
3. Chạy lệnh kiểm và đối chiếu kết quả:
   - Run: `node scripts/try.js borrow S05 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S03 BD03`
   - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05`
   - Expected: `Sách S02 đã hết bản`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD03`
   - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05 + books`
   - Expected: `Sách S02 đã hết bản` và dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `mã thoát 0`
4. Dừng lại để người làm đọc `git diff` và kiểm tra kết quả.

### Task 4: Cài đặt lệnh trả sách `return`

**Files:**
- Create: `src/commands/return.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode` từ `src/helpers.js`), `readData`, `writeData` từ `src/store.js`, `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleReturn` từ `src/commands/return.js`

**Các bước:**
1. Tạo `src/commands/return.js` xuất `handleReturn(args)`:
   - Lỗi 1: thiếu mã phiếu (hoặc rỗng sau `trim()`) → `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Tìm phiếu trong `readData('loans')` theo `normalizeCode(rawCode)`.
   - Lỗi 2: không có phiếu → `{ code: 1, errors: ['Không có phiếu ' + rawCode] }`.
   - Lỗi 3: `loan.return_date !== null` → `{ code: 1, errors: ['Phiếu ' + loan.code + ' đã trả ngày ' + formatDate(loan.return_date)] }`.
   - Hợp lệ: gán `loan.return_date = today()`, lưu bằng `writeData('loans', loans)`. Tính `lateDays = daysBetween(loan.due_date, loan.return_date)`. Nếu `lateDays > 0` thêm hậu tố ` (trễ <lateDays> ngày)`, ngược lại không thêm. Trả `{ code: 0, lines: ['Đã trả phiếu <code >: <book> của <reader>[ (trễ <n> ngày)]'] }`.
2. Sửa `src/app.js`: nối nhánh `return` gọi `handleReturn(params.slice(1))`.
3. Chạy lệnh kiểm và đối chiếu kết quả:
   - Run: `node scripts/try.js return PM004`
   - Expected: `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`
   - Run: `node scripts/try.js return PM008`
   - Expected: `Đã trả phiếu PM008: S01 của BD05`, `mã thoát 0`
   - Run: `node scripts/try.js return PM003`
   - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`
   - Run: `node scripts/try.js return pm003 + borrow S05 BD04`
   - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027`, `mã thoát 0`
   - Run: `node scripts/try.js return`
   - Expected: `Cách dùng: node src/app.js return <mã phiếu>`, `mã thoát 1`
   - Run: `node scripts/try.js return PM999`
   - Expected: `Không có phiếu PM999`, `mã thoát 1`
   - Run: `node scripts/try.js return PM001`
   - Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`
4. Dừng lại để người làm đọc `git diff` và kiểm tra kết quả.

### Task 5: Cài đặt lệnh tra cứu phiếu quá hạn `overdue`

**Files:**
- Create: `src/commands/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 3 (`isOverdueLoan` từ `src/helpers.js`), `readData` từ `src/store.js`, `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleOverdue` từ `src/commands/overdue.js`

**Các bước:**
1. Tạo `src/commands/overdue.js` xuất `handleOverdue()`:
   - Đọc `loans = readData('loans')` và `currentDate = today()`.
   - Lọc các phiếu thỏa `isOverdueLoan(loan, currentDate)`.
   - Nếu rỗng → trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Sắp xếp theo `due_date` tăng dần (`a.due_date.localeCompare(b.due_date)`), cùng hạn sắp theo `code` tăng dần (`a.code.localeCompare(b.code)`).
   - Định dạng mỗi dòng: `<code > | <book> | <reader> | hạn <formatDate(due_date)> | trễ <daysBetween(due_date, currentDate)> ngày`, trả `{ code: 0, lines }`.
2. Sửa `src/app.js`: nối nhánh `overdue` gọi `handleOverdue()`.
3. Chạy lệnh kiểm và bộ test hợp đồng:
   - Run: `node scripts/try.js overdue`
   - Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
   - Expected: `Không có phiếu quá hạn`, `mã thoát 0`
   - Run: `npm test`
   - Expected: `18/18` ca pass (`# pass 18`, `# fail 0`)
4. Dừng lại để người làm đọc `git diff` và kiểm tra kết quả.

### Task 6: Cài đặt lệnh mở `search`, bổ sung unit test và cập nhật `AGENTS.md`

**Files:**
- Create: `src/commands/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Test: `test/search.test.js`

**Interfaces:**
- Consumes: Task 1 (`unaccent`, `countAvailableCopies`, `formatBookLine` từ `src/helpers.js`), `readData` từ `src/store.js`
- Produces: `handleSearch` từ `src/commands/search.js`, lệnh `search` trong `run` và `USAGE` của `src/app.js`, bộ test `test/search.test.js`

**Các bước:**
1. Tạo `src/commands/search.js` xuất `handleSearch(args)`:
   - Ghép từ khóa `rawQuery = args.join(' ').trim()`. Nếu rỗng → trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Chuẩn hóa `keyword = unaccent(rawQuery)`. Đọc `books = readData('books')`, `loans = readData('loans')`.
   - Giữ đúng thứ tự gốc trong `books.json`, lọc các sách mà `unaccent(book.name).includes(keyword) || unaccent(book.author).includes(keyword)`.
   - Nếu không có sách khớp → trả `{ code: 0, lines: ['Không tìm thấy sách với từ khóa "' + rawQuery + '"'] }`.
   - Với mỗi sách khớp, tính `remaining = countAvailableCopies(book, loans)`, ghép nhãn `remaining > 0 ? '(còn)' : '(hết)'` sau `formatBookLine(book, loans)`, trả `{ code: 0, lines }`.
2. Sửa `src/app.js`: thêm dòng mô tả `search <từ khóa>` vào `USAGE` và nối nhánh `search` gọi `handleSearch(params.slice(1))`.
3. Tạo `test/search.test.js` kiểm tra 8 trường hợp của lệnh `search` (tìm theo tên không dấu, tìm theo tác giả, tìm nhiều từ khớp nhiều sách có `(còn)` và `(hết)`, chữ hoa có dấu, không tìm thấy, thiếu từ khóa, từ khóa chỉ gồm khoảng trắng, và cập nhật số bản sau `borrow` + `search`).
4. Cập nhật `AGENTS.md`: thêm một dòng chạy thử `node scripts/try.js search mang` vào mục `## Lệnh` (giữ tổng số dòng có chữ dưới 60).
5. Chạy lệnh kiểm và toàn bộ test:
   - Run: `node scripts/try.js search mang`
   - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn)`, `mã thoát 0`
   - Run: `node scripts/try.js search hung`
   - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn)`, `mã thoát 0`
   - Run: `node scripts/try.js search "du lieu"`
   - Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 (còn)`, `mã thoát 0`
   - Run: `node scripts/try.js search python`
   - Expected: `Không tìm thấy sách với từ khóa "python"`, `mã thoát 0`
   - Run: `node scripts/try.js search`
   - Expected: `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`
   - Run: `npm test`
   - Expected: `26/26` ca pass (`# pass 26`, `# fail 0`)
6. Dừng lại để người làm đọc `git diff` và kiểm tra kết quả.
