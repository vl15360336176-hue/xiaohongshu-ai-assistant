import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "REDLAB · 小红书内容运营 AI 助手",
  description: "本地运行的小红书内容运营 AI 工作台 Demo"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
