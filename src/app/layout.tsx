import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inter, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { ThemeSync } from "@/components/theme-sync";
import { Toaster } from "@/components/toaster";
import { currentMember } from "@/lib/auth";
import { SIDEBAR_COOKIE } from "@/lib/sidebar-cookie";
import { roleLabel } from "@/lib/admin";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Musing",
  description: "SR 대응 자동화 콘솔",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  /// 로그인 화면도 이 레이아웃을 타므로 requireMember를 쓰면 리다이렉트가 돈다.
  const member = await currentMember();
  /// 접힘 상태를 서버가 알아야 첫 렌더부터 접힌 채로 그려져 새로고침 때 펼쳐졌다 접히지 않는다.
  const sidebarCollapsed =
    (await cookies()).get(SIDEBAR_COOKIE)?.value === "1";

  return (
    <html
      lang="ko"
      className={`${inter.variable} ${notoSansKr.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full">
        <ThemeSync />
        <Toaster />
        <AppShell
          sidebarCollapsed={sidebarCollapsed}
          name={member?.name ?? ""}
          role={member ? roleLabel(member.role) : ""}
          isAdmin={member?.role === "admin"}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
