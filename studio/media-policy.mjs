import sizes from './responsive.json' with {type:'json'}

// The first editorial image keeps priority. Browser lazy loading respects the viewport.
export function tuneImages(html) {
  let priority = false
  return html.replace(/<img\b[^>]*\bsrc="\/media\/([^"]+)"[^>]*>/g,(tag,file)=>{
    if (tag.includes('fetchpriority="high"')) {
      if (priority) tag=tag.replace('fetchpriority="high"','loading="lazy"')
      priority=true
    }
    const pair=sizes[file]
    if (!pair || tag.includes('srcset=')) return tag
    const [full,small]=pair
    // The storefront fills a tall crop on phones so allow for the offscreen pixels.
    const slot=file==='storefront.webp'?'(max-width: 740px) 810px, 100vw':'(max-width: 740px) 110vw, 100vw'
    const scaled='/media/small/'+file.split('.')[0]+'.webp'
    return tag.replace(/>$/, ' srcset="'+scaled+' '+small+'w, /media/'+file+' '+full+'w" sizes="'+slot+'">')
  })
}
