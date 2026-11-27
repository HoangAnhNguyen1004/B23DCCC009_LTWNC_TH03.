const BUILD_TAG = "mk-8315";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: "PTIT Found",
    template: "%s | PTIT Found",
  },
  description: "Tìm đồ thất lạc trong trường PTIT",
};

// Không gọi auth() ở đây: đọc cookie sẽ biến mọi trang thành dynamic, mất SSG.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" data-build={BUILD_TAG}>
      <body>
        <Providers>
          <Header />
          <main className="container">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
