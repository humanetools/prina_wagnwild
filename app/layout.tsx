import type {Metadata} from "next";
import {listHtml} from "../lib/prina";
import PrinaHtml from "../components/PrinaHtml";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"WAG & WILD",description:"Thoughtful essentials for life with dogs."};
export default async function Layout({children}:{children:React.ReactNode}){const [gnb,footer]=await Promise.all([listHtml("global_gnb"),listHtml("global_footer")]);return <html lang="en"><head><link rel="stylesheet" href="/delivery/global_style/tokens_css.css"/><link rel="stylesheet" href="/delivery/global_style/site_css.css"/></head><body><PrinaHtml data={gnb}/>{children}<PrinaHtml data={footer}/><script src="/delivery/site.js" async/></body></html>;}
