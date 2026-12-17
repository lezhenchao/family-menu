import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "家庭私房菜点餐",
  description: "家庭内部实时同步点餐系统",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
