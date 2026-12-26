import Image from "next/image"

// Preenche o elemento pai (que precisa ser "relative"). Com dois sabores, mostra metade de cada foto
export default function FotoPizza({ fotos, alt, sizes }: { fotos: string[]; alt: string; sizes: string }) {
  if (fotos.length < 2) return fotos[0] ? <Image src={fotos[0]} alt={alt} fill sizes={sizes} className="object-cover" /> : null
  return (
    <>
      <Image src={fotos[0]} alt={alt} fill sizes={sizes} className="object-cover [clip-path:inset(0_50%_0_0)]" />
      <Image src={fotos[1]} alt="" fill sizes={sizes} className="object-cover [clip-path:inset(0_0_0_50%)]" />
      <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-back" />
    </>
  )
}
