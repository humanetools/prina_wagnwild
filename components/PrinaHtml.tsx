import type {Drawn} from "../lib/prina";
export default function PrinaHtml({data}:{data:Drawn|null}){if(!data)return null;return <><style>{data.css}</style><div style={{display:"contents"}} dangerouslySetInnerHTML={{__html:data.html}}/></>;}
