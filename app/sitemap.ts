import type {MetadataRoute} from 'next';
import {base} from '@/studio/config';
import pages from '@/studio/content.json';
export default function sitemap():MetadataRoute.Sitemap{return Object.keys(pages).map(p=>({url:base+'/'+p,priority:p?0.75:1}))}
