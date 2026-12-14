import {entryAt,entryHtml} from "../lib/prina";import PrinaHtml from "../components/PrinaHtml";import {notFound} from "next/navigation";
export default async function Home(){const hit=await entryAt("/");if(!hit||hit.type!=="page_home")notFound();const data=await entryHtml(hit.type,hit.id);if(!data)notFound();return <PrinaHtml data={data}/>;}
