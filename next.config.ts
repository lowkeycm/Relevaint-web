import type { NextConfig } from 'next'
const live=process.env.VERCEL_ENV==='production' && process.env.RELEVAINT_REVIEW!=='1'
const config:NextConfig={
  poweredByHeader:false,
  // Old campaign pages can still request the original ScrollCraft URL.
  async rewrites() {
    return [{source:'/vendor/scrollcraft/scrollcraft.js',destination:'/scrollcraft.js'}]
  },
  async redirects(){return [
    {source:'/services/follow-up',destination:'/services/sales-process-lead-management',permanent:true},
    {source:'/services/crm',destination:'/services/sales-process-lead-management',permanent:true},
    {source:'/favicon.ico',destination:'/media/logo.png',permanent:false},
    {source:'/favicon-relevaint.png',destination:'/media/logo.png',permanent:false},
    {source:'/apple-touch-icon.png',destination:'/media/logo.png',permanent:false}
  ]},
  async headers(){
    return [{source:'/media/:asset*',headers:[
      {key:'Cache-Control',value:'public, max-age=3600, must-revalidate'}
    ]},{source:'/:path*',headers:[
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'Content-Security-Policy',value:"base-uri 'self'; frame-ancestors 'self'; object-src 'none'; form-action 'self'"},
      ...live?[]:[{key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'}]
    ]}]
  },
}
export default config
