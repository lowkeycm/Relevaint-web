import {preinit} from 'react-dom';
import {notFound} from 'next/navigation';
import {seo,Page,type Route} from '@/studio/render';
import pages from '@/studio/pages.mjs';
export const dynamicParams=false;
export const generateStaticParams=()=>Object.keys(pages).filter(p=>p.startsWith('services/')).map(p=>({slug:p.slice(9)}));
type Props={params:Promise<{slug:string}>};
async function route({params}:Props){
 const path='services/'+(await params).slug;
 if(!Object.hasOwn(pages,path))notFound();
 return path as Route;
}
export async function generateMetadata(props:Props){return seo(await route(props))}
export default async function Service(props:Props){
 const path=await route(props)
 if(path==='services/automation'||path==='services/consulting')preinit('/operations.css',{as:'style',precedence:'operations'})
 if(path==='services/creative')preinit('/video-production.css',{as:'style',precedence:'production'})
 if(path==='services/sales-process-lead-management')preinit('/sales-follow-up.css',{as:'style',precedence:'sales'})
 return <Page path={path}/>
}
