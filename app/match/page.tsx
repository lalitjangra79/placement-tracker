import type { Metadata } from "next";
import Matcher from "@/components/Matcher";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Match a job" };

export default function MatchPage() {
  return <><Navbar /><main id="main" className="site-wrap match-page"><Matcher /></main><SiteFooter /></>;
}
