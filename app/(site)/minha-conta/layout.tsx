import MenuConta from "@/components/conta/menu-conta"

// O login é conferido em cada página: o layout não roda de novo ao trocar de seção
export default function MinhaContaLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 w-full bg-back font-secondary">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-6 px-5 pt-8 pb-20 sm:px-10 sm:pt-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
        <MenuConta />
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
      </div>
    </main>
  )
}
