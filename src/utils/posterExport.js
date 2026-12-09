import { toBlob } from 'html-to-image';

/** Render một phần tử poster ra PNG. Đợi phông tải xong trước khi chụp. */
export async function renderPosterPng(el) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const blob = await toBlob(el, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: '#f8ece6',
    width: el.offsetWidth,
    height: el.offsetHeight,
  });
  if (!blob) throw new Error('Không tạo được ảnh poster.');
  return blob;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copyBlobToClipboard(blob) {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') throw new Error('Trình duyệt không hỗ trợ sao chép ảnh.');
  await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
}
