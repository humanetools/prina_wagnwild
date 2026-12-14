import "server-only";
const base=(process.env.PRINA_URL??"https://wag-and-wild.prina.app").replace(/\/+$/,"");
const ws=process.env.PRINA_WORKSPACE||"default";
export type Drawn={html:string;css:string};
export function deliveryUrl(path:string,query=""){const u=new URL(base+"/delivery/"+path);u.search=query;u.searchParams.set("ws",ws);return u;}
async function read<T>(path:string,query:string,tags:string[]):Promise<T|null>{const r=await fetch(deliveryUrl(path,query),{next:{tags:["prina",...tags],revalidate:60}});if(r.status===404)return null;if(!r.ok)throw Error("Prina "+r.status+" "+path);return r.json() as Promise<T>;}
export const entryHtml=(type:string,id:string)=>read<Drawn>(type+"/"+encodeURIComponent(id),"format=html&embed=1&populate=1",["prina:"+type,"prina:product","prina:category"]);
export const listHtml=(type:string)=>read<Drawn>(type,"format=html&embed=1&populate=1",["prina:"+type]);
export const entryAt=(path:string)=>read<{type:string;id:string}>("resolve","path="+encodeURIComponent(path),["prina:paths"]);
export async function fillSlots(page:Drawn):Promise<Drawn>{let html=page.html,css=page.css;const slots=[...html.matchAll(/<div data-prina-slot="product" data-entry="([a-f0-9-]+)"><\/div>/g)];for(const slot of slots){const p=await entryHtml("product",slot[1]);if(p){html=html.replace(slot[0],p.html);css+="\n"+p.css;}}return {html,css};}
