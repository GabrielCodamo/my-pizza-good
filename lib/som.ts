export type Nota = { atraso: number; frequencia: number }

export const somPedidoNovo: Nota[] = [{ atraso: 0, frequencia: 880 }, { atraso: 0.18, frequencia: 1175 }]
export const somNovaEtapa: Nota[] = [{ atraso: 0, frequencia: 659 }, { atraso: 0.16, frequencia: 784 }, { atraso: 0.32, frequencia: 1047 }]

// Toca um aviso curto sem precisar de arquivo de áudio
export function tocar(contexto: AudioContext, notas: Nota[]) {
  for (const { atraso, frequencia } of notas) {
    const som = contexto.createOscillator()
    const volume = contexto.createGain()
    const inicio = contexto.currentTime + atraso
    som.frequency.value = frequencia
    volume.gain.setValueAtTime(0.2, inicio)
    volume.gain.exponentialRampToValueAtTime(0.001, inicio + 0.35)
    som.connect(volume).connect(contexto.destination)
    som.start(inicio)
    som.stop(inicio + 0.35)
  }
}

export const mudarTitulo = (titulo: string) => { document.title = titulo }
