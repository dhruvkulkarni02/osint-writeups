// Decodes the zero-width message hidden in goodbye.txt.
// ZWNJ (U+200C) = 0, ZWJ (U+200D) = 1, read 8 bits per ASCII character.
// Usage: bun decode.ts evidence/goodbye.txt
const text = await Bun.file(process.argv[2] ?? 'evidence/goodbye.txt').text();

const bits = (text.match(/[‌‍]/g) ?? [])
  .map((c) => (c === '‌' ? '0' : '1'))
  .join('');

let message = '';
for (let i = 0; i + 8 <= bits.length; i += 8) {
  message += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2));
}

console.log(`${bits.length} hidden bits`);
console.log(message.replace(/[^\x20-\x7e]/g, '').trim());
