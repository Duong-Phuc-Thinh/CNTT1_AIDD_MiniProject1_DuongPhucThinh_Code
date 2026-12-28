// Xử lý lệnh mở search <từ khóa>: tìm sách theo tên hoặc tác giả, không phân biệt dấu và hoa thường.
const { readData } = require('../store');
const { unaccent, countAvailableCopies, formatBookLine } = require('../helpers');

function handleSearch(args) {
  const rawQuery = args.join(' ').trim();
  if (!rawQuery) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js search <từ khóa>'],
    };
  }

  const keyword = unaccent(rawQuery);
  const books = readData('books');
  const loans = readData('loans');

  const matches = books.filter(
    book => unaccent(book.name).includes(keyword) || unaccent(book.author).includes(keyword)
  );

  if (!matches.length) {
    return {
      code: 0,
      lines: [`Không tìm thấy sách với từ khóa "${rawQuery}"`],
    };
  }

  const lines = matches.map(book => {
    const status = countAvailableCopies(book, loans) > 0 ? 'còn' : 'hết';
    return `${formatBookLine(book, loans)} (${status})`;
  });
  return { code: 0, lines };
}

module.exports = { handleSearch };
