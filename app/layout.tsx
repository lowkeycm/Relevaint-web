import type {Metadata,Viewport} from 'next';
import {live,base} from '@/studio/config';
// The depth layer relies on base, studio and experience styles in this order.
import '../public/main.css';
import '../public/studio.css';
import '../public/experience.css';
import '../public/depth.css';
export const viewport:Viewport={themeColor:'#050909'};
export const metadata:Metadata={
 metadataBase:new URL(base),icons:{icon:'/media/logo.png'},
 robots:{index:live,follow:live},referrer:'no-referrer',
 ...(live&&process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{})
};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head>
 <link rel="preload" href="/media/fonts/ibm-plex-sans-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
 <link rel="preload" href="/media/fonts/saira-semi-condensed-500.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
 </head><body className={live?'launch':'preview'}>{children}</body></html>
}
