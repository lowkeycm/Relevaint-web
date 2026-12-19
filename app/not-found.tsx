import {StudioLink} from '@/app/studio-link'
export default function NotFound(){
return <main className="wrap policy"><span className="teal k">RelevAInt · 404</span>
<h1>That page has <em>moved.</em></h1>
<p style={{marginTop:32}}>Find a service, try an interactive example, or tell us about your business.</p>
<div className="actions"><StudioLink className="btn" href="/">Go home</StudioLink><StudioLink className="line" href="/services">See services</StudioLink><StudioLink className="line" href="/contact">Talk to Clay</StudioLink></div>
</main>}
