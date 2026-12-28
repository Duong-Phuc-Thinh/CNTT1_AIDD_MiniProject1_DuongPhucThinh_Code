# Spec: Quản lý thư viện câu lạc bộ Đọc sách (`library`)

Người duyệt: Dương Phúc Thịnh · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn có chương trình dòng lệnh để xem sách, ghi nhận mượn trả theo đúng quy định câu lạc bộ, tra cứu phiếu quá hạn và tìm nhanh sách theo từ khóa tên sách hoặc tác giả không phân biệt dấu, để trả lời ngay cho các bạn câu lạc bộ còn hay hết bản mà không cần dò sổ tay từng dòng.

## Các cách đã cân nhắc

- Cách 1 (đã chọn): Thêm lệnh `search <từ khóa>` riêng biệt, tìm chuỗi con không phân biệt hoa thường và dấu tiếng Việt trên cả tên sách (`name`) và tác giả (`author`), giữ đúng thứ tự gốc trong `books.json`, in mỗi kết quả một dòng cùng số bản còn và nhãn `(còn)` hoặc `(hết)`.
- Cách 2 (không chọn): Gộp cờ `--query` vào lệnh `books`. Không chọn vì chị Ngọc cần gõ ngắn gọn một lệnh tách biệt để hỏi nhanh và giữ nguyên hành vi sạch của lệnh hợp đồng `books`.
- Cách 3 (không chọn): Tách riêng hai lệnh tìm theo chủ đề và tìm theo tác giả. Không chọn vì chị Ngọc muốn gõ một chữ là ra cả sách theo chủ đề lẫn theo tên tác giả.

## Tiêu chí chấp nhận

### Hợp đồng 4 lệnh cố định

1. Xem toàn bộ danh sách sách theo đúng thứ tự dữ liệu kèm số bản còn: `node scripts/try.js books` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ khi bạn đọc có phiếu đến hạn đúng hôm nay không bị tính quá hạn, tạo mã phiếu tăng thêm 1 và hạn trả sau 14 ngày: `node scripts/try.js borrow S03 BD05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách thành công ghi nhận vào dữ liệu và giảm số bản còn của sách đi 1: `node scripts/try.js borrow S03 BD05 + books` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách không phân biệt chữ hoa chữ thường ở mã đầu vào nhưng in mã viết hoa theo dữ liệu: `node scripts/try.js borrow s03 bd05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
5. Lỗi mượn sách do thiếu tham số bạn đọc: `node scripts/try.js borrow S01` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. Lỗi mượn sách do không có mã sách, in lại đúng chữ người dùng gõ: `node scripts/try.js borrow s99 BD01` → in `Không có sách s99` → mã thoát 1.
7. Lỗi mượn sách do không có mã bạn đọc, in lại đúng chữ người dùng gõ: `node scripts/try.js borrow S01 bd09` → in `Không có bạn đọc bd09` → mã thoát 1.
8. Lỗi mượn sách khi bạn đọc đang có phiếu quá hạn: `node scripts/try.js borrow S05 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. Lỗi mượn sách khi bạn đọc đang giữ đủ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. Lỗi mượn sách khi sách đã hết bản: `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
11. Thứ tự ưu tiên lỗi khi mượn: kiểm tra bạn đọc quá hạn trước khi kiểm tra sách hết bản: `node scripts/try.js borrow S02 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
12. Thứ tự ưu tiên lỗi khi mượn: kiểm tra bạn đọc giữ đủ 3 cuốn trước khi kiểm tra sách hết bản: `node scripts/try.js borrow S02 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
13. Mượn sách báo lỗi không làm thay đổi dữ liệu: `node scripts/try.js borrow S02 BD05 + books` → in `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
14. Trả sách đúng hạn trước ngày hạn trả: `node scripts/try.js return PM004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
15. Trả sách đúng ngày hạn trả vẫn tính đúng hạn không trễ: `node scripts/try.js return PM008` → in `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
16. Trả sách sau ngày hạn trả có ghi số ngày trễ: `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
17. Trả phiếu bằng mã chữ thường và sau khi trả xong phiếu quá hạn thì bạn đọc mượn lại được: `node scripts/try.js return pm003 + borrow S05 BD04` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027` → mã thoát 0.
18. Lỗi trả sách do thiếu mã phiếu: `node scripts/try.js return` → in `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
19. Lỗi trả sách do không tồn tại mã phiếu: `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
20. Lỗi trả sách khi phiếu đã được trả trước đó: `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
21. Xem danh sách phiếu quá hạn sắp xếp hạn sớm trước và không tính phiếu đến hạn hôm nay: `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
22. Xem phiếu quá hạn khi đã trả hết mọi phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
23. Lệnh không tồn tại in khối hướng dẫn cách dùng: `node scripts/try.js delete-all` → in `Cách dùng:` → mã thoát 1.

### Lệnh mở: `search <từ khóa>`

24. Tìm sách theo chủ đề không dấu viết thường: `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn)` → mã thoát 0.
25. Tìm sách theo tên tác giả không dấu viết thường: `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn)` → mã thoát 0.
26. Tìm sách bằng cụm nhiều từ khớp nhiều cuốn, giữ nguyên thứ tự gốc và hiển thị rõ trạng thái còn hoặc hết: `node scripts/try.js search "du lieu"` → in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 (còn)` → mã thoát 0.
27. Tìm sách không có kết quả khớp với từ khóa: `node scripts/try.js search python` → in `Không tìm thấy sách với từ khóa "python"` → mã thoát 0.
28. Lỗi tìm sách khi không truyền từ khóa: `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa đầu sách và bạn đọc (chị Ngọc tự chỉnh trực tiếp tệp dữ liệu khi cần bổ sung sách).
- Không phân trang, sắp xếp tùy biến hoặc lọc nâng cao theo nhiều tiêu chí cho lệnh `books` và `search`.
- Không tính tiền phạt quá hạn, không hỗ trợ gia hạn phiếu mượn hay đặt trước sách đang hết bản.
- Không hỗ trợ tìm kiếm gần đúng sai chính tả (fuzzy search) hay biểu thức chính quy; chỉ khớp chuỗi con không phân biệt hoa thường và dấu tiếng Việt trên tên sách và tác giả.
- Không xây dựng giao diện web, cơ sở dữ liệu ngoài hoặc tính năng gửi tin nhắn nhắc hạn tự động.
