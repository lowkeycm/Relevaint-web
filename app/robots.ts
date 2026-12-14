import type {MetadataRoute} from 'next';
import {base,live} from '@/studio/config';
export default function robots():MetadataRoute.Robots{
 return live?{rules:{userAgent:'*',allow:'/',disallow:['/api/','/inquiries','/review']},sitemap:base+'/sitemap.xml'}:{rules:{userAgent:'*',disallow:'/'}};
}
