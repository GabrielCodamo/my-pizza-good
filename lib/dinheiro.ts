// "70", "70,5" e "1.234,50" viram centavos; null quando não é um valor
export function lerPreco(texto: string) {
  const limpo = texto.replace(/R\$|\s/g, "")
  if (!/^(\d{1,3}(\.\d{3})+|\d{1,7})(,\d{1,2})?$/.test(limpo)) return null
  return Math.round(Number(limpo.replaceAll(".", "").replace(",", ".")) * 100)
}

// Para preencher campos: 7000 vira "70,00"
export const precoParaCampo = (centavos: number) => (centavos / 100).toFixed(2).replace(".", ",")
