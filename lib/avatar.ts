export const TIPOS_FOTO = "image/jpeg,image/png,image/webp"
export const ERRO_FOTO = "Não deu para abrir essa imagem. Use JPG, PNG ou WebP."

// A foto é reduzida no navegador antes do envio, então chega sempre como um JPEG pequeno
export const LADO_AVATAR = 256
export const LIMITE_AVATAR = 200 * 1024
export const LADO_PIZZA = 800
export const LIMITE_PIZZA = 600 * 1024

export function jpegValido(bytes: Uint8Array, limite = LIMITE_AVATAR) {
  return bytes.length > 3 && bytes.length <= limite && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
}

// Só no navegador. Corta a foto em quadrado, pelo centro, e reduz
export async function reduzirFoto(arquivo: File, ladoFinal = LADO_AVATAR) {
  const foto = await createImageBitmap(arquivo)
  const lado = Math.min(foto.width, foto.height)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = ladoFinal
  const contexto = canvas.getContext("2d")!
  contexto.fillStyle = "#1A1A1A" // fundo de imagens transparentes
  contexto.fillRect(0, 0, ladoFinal, ladoFinal)
  contexto.imageSmoothingQuality = "high"
  contexto.drawImage(foto, (foto.width - lado) / 2, (foto.height - lado) / 2, lado, lado, 0, 0, ladoFinal, ladoFinal)
  foto.close()
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar a imagem"))), "image/jpeg", 0.85),
  )
}
