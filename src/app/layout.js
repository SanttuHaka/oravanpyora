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
  title: "Työ ei olekkaan enää stressaavaa | Oravanpyörä",
  description:
    "To-do-sovellus onnenpyörällä. Ei enää oman aivokapasiteetin käyttöä tehtäväpäätöksiin.",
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
