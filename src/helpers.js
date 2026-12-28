// Các hàm chuẩn hóa dữ liệu và tính toán dùng chung cho ứng dụng thư viện.

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function unaccent(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function countAvailableCopies(book, loans) {
  const activeCount = loans.filter(
    loan => loan.book === book.code && loan.return_date === null
  ).length;
  return book.copies - activeCount;
}

function formatBookLine(book, loans) {
  const remaining = countAvailableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
}

module.exports = {
  normalizeCode,
  unaccent,
  countAvailableCopies,
  formatBookLine,
};
