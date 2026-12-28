// Xử lý lệnh borrow <mã sách> <mã bạn đọc>.
const { readData, writeData } = require('../store');
const { today, addDays, formatDate } = require('../dates');
const {
  normalizeCode,
  countAvailableCopies,
  getActiveLoansByReader,
  hasOverdueLoan,
} = require('../helpers');

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const num = Number(String(loan.code || '').replace(/^PM/i, ''));
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function handleBorrow(args) {
  const rawBook = String(args[0] || '').trim();
  const rawReader = String(args[1] || '').trim();
  if (!rawBook || !rawReader) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'],
    };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();
  if (hasOverdueLoan(loans, reader.code, borrowDate)) {
    return {
      code: 1,
      errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`],
    };
  }

  if (getActiveLoansByReader(loans, reader.code).length >= 3) {
    return {
      code: 1,
      errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`],
    };
  }

  if (countAvailableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(borrowDate, 14);
  const code = nextLoanCode(loans);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: borrowDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { nextLoanCode, handleBorrow };
