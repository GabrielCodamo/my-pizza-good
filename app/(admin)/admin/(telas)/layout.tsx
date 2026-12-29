import MenuAdmin from "@/components/admin/menu-admin"
import { exigirAcesso } from "@/lib/sessao"

// O login é conferido de novo em cada página: o layout não roda ao trocar de seção
export default async function TelasLayout({ children }: { children: React.ReactNode }) {
  await exigirAcesso("admin")
  return (
    <div className="grid min-h-dvh w-full flex-1 grid-cols-1 grid-rows-[auto_1fr] bg-back font-secondary lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-1">
      <MenuAdmin />
      <main className="min-w-0 px-4 pt-6 pb-16 sm:px-8 sm:pt-8 xl:px-10">
        <div className="mx-auto w-full max-w-[1400px]">{children}</div>
      </main>
    </div>
  )
}
