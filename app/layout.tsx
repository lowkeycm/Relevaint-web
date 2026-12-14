import type {Metadata,Viewport} from 'next';
import {live,base} from '@/studio/config';
export const viewport:Viewport={themeColor:'#050909'};
export const metadata:Metadata={
 metadataBase:new URL(base),icons:{icon:'/media/logo.png'},
 robots:{index:live,follow:live},referrer:'no-referrer',
 ...(live&&process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{})
};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head>
 <link rel="preload" href="/media/dm.woff" as="font" type="font/woff" crossOrigin="anonymous"/>
 <link rel="preload" href="/media/is.woff" as="font" type="font/woff" crossOrigin="anonymous"/>
 <link rel="stylesheet" href="/main.css"/><link rel="stylesheet" href="/studio.css"/><link rel="stylesheet" href="/experience.css"/>
 </head><body className={live?'launch':'preview'}>{children}</body></html>
}
