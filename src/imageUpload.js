// Reads an image chosen from the computer, shrinks it in the browser and
// returns a small data URL that can be saved in MongoDB like a normal link.
export function fileToDataUrl(file, { max = 320, crop = false, keepAlpha = false } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('Please choose an image file'));
    if (file.size > 15 * 1024 * 1024) return reject(new Error('Image is too big (max 15 MB)'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('This image could not be opened'));
      img.onload = () => {
        let sx = 0, sy = 0, sw = img.width, sh = img.height
        if (crop) { // centre square crop
          const side = Math.min(sw, sh); sx = (sw - side) / 2; sy = (sh - side) / 2; sw = sh = side
        }
        const scale = Math.min(1, max / Math.max(sw, sh))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(sw * scale)); canvas.height = Math.max(1, Math.round(sh * scale))
        const ctx = canvas.getContext('2d')
        if (!keepAlpha) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
        resolve(keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
