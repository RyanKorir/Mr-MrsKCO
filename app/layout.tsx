import "./globals.css";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { Cinzel, Cormorant_Garamond, Montserrat } from "next/font/google";
const display = Cinzel({ subsets: ["latin"], variable: "--font-display" });
const tag = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["italic"], variable: "--font-tagline" });
const body = Montserrat({ subsets: ["latin"], variable: "--font-body" });
export const metadata = { title: "Mr & Miss Kericho 2027", description: "Celebrating beauty, talent and cultural heritage. Register to take part in Mr & Miss Kericho 2027 and Kericho Fashion Week 2027." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={`${display.variable} ${body.variable} ${tag.variable} font-body`}><SiteNav />{children}<Footer /></body></html>;
}
