import {notFound} from 'next/navigation';
import {seo,Page,type Route} from '@/studio/render';
import pages from '@/studio/content.json';
export const dynamicParams=false;
export const generateStaticParams=()=>Object.keys(pages).filter(p=>p.startsWith('services/')).map(p=>({slug:p.slice(9)}));
type Props={params:Promise<{slug:string}>};
async function route({params}:Props){
 const path='services/'+(await params).slug;
 if(!Object.hasOwn(pages,path))notFound();
 return path as Route;
}
export async function generateMetadata(props:Props){return seo(await route(props))}
export default async function Service(props:Props){return <Page path={await route(props)}/>}
