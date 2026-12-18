/**
 * Chuẩn hóa chuỗi để so khớp không phân biệt hoa thường và dấu tiếng Việt.
 * Trả về chuỗi chữ thường, đã bỏ hết dấu kết hợp (NFD) và chuyển đ/Đ thành d.
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove combining diacritics
    .toLowerCase()
    .replace(/đ/g, 'd') // 'Đ'/'đ' do not decompose in NFD
}
