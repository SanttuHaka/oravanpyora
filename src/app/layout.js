import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TodosProvider } from "@/context/TodosContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Oravanpyörä – To-do ja onnenpyörä",
  description:
    "To-do -sovellus onnenpyörällä. Pyöräytä ja valitse seuraava tehtävä.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fi">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <TodosProvider>{children}</TodosProvider>
      </body>
    </html>
  );
}
