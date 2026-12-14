import type {Metadata} from 'next';
import pages from './content.json';
import {base} from './config';
export type Route=keyof typeof pages;
export function seo(path:Route):Metadata{
 const {title,description,pic}=pages[path];
 const url=base+'/'+path;
 const images=[{url:base+pic,alt:title}];
 return {title,description,alternates:{canonical:url},openGraph:{type:'website',siteName:'RelevAInt',title,description,url,images},twitter:{card:'summary_large_image',title,description,images}};
}
export function Page({path}:{path:Route}){
 const {title,description,html,cls,service}=pages[path];
 const org={'@type':'Organization','@id':base+'/#org',name:'RelevAInt',url:base,logo:base+'/media/logo.png',email:'clay@relevaint.io'};
 const page={'@type':service?'Service':path==='about'?'AboutPage':path==='contact'?'ContactPage':'WebPage',url:base+'/'+path,name:title,description,[service?'provider':'publisher']:{'@id':org['@id']}};
 const json=JSON.stringify({'@context':'https://schema.org','@graph':[org,page]}).replace(/</g,'\\u003c');
 // Only versioned first-party HTML is compiled into the template. No form/query input here.
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:json}}/>
 <div id="studio" className={cls} data-service={service} data-route={path} suppressHydrationWarning dangerouslySetInnerHTML={{__html:html}}/></>;
}
