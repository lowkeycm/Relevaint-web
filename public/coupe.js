/* Original procedural coupe. Units are metres. The film follows the body panels, leaving glass, lamps, trim and tyres clear. */
(() => {
  const {sin,cos,abs,min,max,sqrt,PI,hypot}=Math, tau=2*PI;
  const front=-1.36, rear=1.23, hub=.368;
  const faces=[], strokes=[];
  const tri=(a,b,c,m)=>faces.push([a,b,c,m]);
  function q(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
  function line(a,b,m,w=1){strokes.push([a,b,m,w])}
  function curve(f,m,w=1,n=32){let a=f(0);for(let i=1;i<=n;i++){const b=f(i/n);line(a,b,m,w);a=b}}
  function mesh(f,nu,nv,m,grid=0){
    let a,b=Array.from({length:nv+1},(_,i)=>f(0,i/nv));
    for(let j=1;j<=nu;j++){
      a=b;b=[f(j/nu,0)];
      for(let i=1;i<=nv;i++){
        b[i]=f(j/nu,i/nv);
        q(a[i-1],b[i-1],b[i],a[i],typeof m==='function'?m((j-.5)/nu,(i-.5)/nv):m);
        if(grid){if(j%grid===0)line(b[i-1],b[i],-2,.65);if(i%grid===0)line(a[i],b[i],-2,.65)}
      }
    }
  }
  const mix=(a,b,t)=>a+(b-a)*t, pot=t=>t*t, bell=(x,w)=>Math.exp(-pot(x/w));
  // Cubic Hermite interpolation through measured silhouette stations.
  function profile(data,x){
    let i=0;while(i<data.length-2 && x>data[i+1][0])i++;
    const a=data[i],b=data[i+1],l=data[max(0,i-1)],r=data[min(data.length-1,i+2)],dx=b[0]-a[0],t=(x-a[0])/dx;
    return mix(a[1],b[1],t*t*(3-2*t))+dx*t*(1-t)*((1-t)*(b[1]-l[1])/(b[0]-l[0])-t*(r[1]-a[1])/(r[0]-a[0]));
  }
  const belt=[[-2.26,.50],[-2,.577],[-1.45,.677],[-1.05,.749],[-.77,.797],[.10,.812],[.72,.832],[1.54,.865],[2.06,.833],[2.24,.77]];
  const arch=[[ -1,.777],[-.84,.864],[-.32,1.19],[-.06,1.282],[.28,1.303],[.62,1.266],[1.03,1.14],[1.52,.949],[1.83,.858]];
  const width=x=>.891+.046*bell(x-front,.55)+.083*bell(x-rear-.16,.61)-.053*bell(x+2.26,.28)-.068*bell(x-2.24,.22);
  const base=x=>profile(belt,x), crest=x=>base(x)-.029+.202*bell(x-front+.17,.60)+.088*bell(x-rear,.54);
  const pos=(x,y,z)=>[x+pot(max(0,-x-1.78))*pot(y)*1.35-pot(max(0,x-1.76))*pot(y)*1.14,y,z];
  const top=(x,t,s)=>{
    const z=base(x), f=crest(x);
    return pos(x,s*width(x)*t*.906,z-.034*t*t+(f-z+.034)*bell(t-1,.24));
  };
  const opening=x=>{const d=min(abs(x-front),abs(x-rear));return d<.406?hub+sqrt(.406*.406-d*d):.133};
  const side=(x,t,s)=>{
    const b=crest(x),a=opening(x);
    const y=profile([[0,.906],[.09,.963],[.24,.997],[.44,.99],[.77,.966],[.925,.993],[1,.98]],t);
    return pos(x,s*width(x)*y,mix(b,a,t));
  };
  const ink=0x08151b,white=0xd5ffff,metal=0x687a80,trim=0x1c292e,coal=0x060a0e;
  const body=-1,glass=-3;
  const shell=(x,t,s)=>{
    let a=top(x,.939,s),z=profile(arch,x),h=max(.008,z-a[2]);
    let y=abs(a[1])-min(.271,h*.556),k=t*.84;
    if(t<=1)return [x,s*t*y,z-min(.037,h*.14)*(k*k+.29*pot(k*k*k))];
    let u=t-1;
    return [x,s*mix(y,abs(a[1]),u+.067*sin(u*PI)),mix(z-min(.037,h*.14)*.808,a[2]+.008,u)];
  };
  for(const s of [-1,1]){
    const X=u=>u*4.5-2.26;
    mesh((u,v)=>top(X(u),v,s),72,15,body,3);
    curve(t=>top(-.884,t,s),ink,1.2);
    curve(t=>top(mix(-2.22,-.884,t),.63+.065*t,s),ink,1.35);
    curve(t=>top(X(t),1,s),-1,1.1,88);
    for(const [x0,x1,n] of [[-2.26,front-.406,12],[front-.406,front+.406,36],[front+.406,rear-.406,44],[rear-.406,rear+.406,36],[rear+.406,2.24,16]]){
      const x=u=>n===36?mix(x0,x1,(1-cos(u*PI))*.5):mix(x0,x1,u);
      mesh((u,v)=>side(x(u),v,s),n,12,body,4);
      curve(t=>side(x(t),.237,s),-1,1.1,n);
      curve(t=>side(x(t),1,s),-1,1.6,n);
      if(n===36){
        mesh((u,v)=>{let p=side(x(u),1,s);p[1]*=1-v*.19;p[2]-=v*.027;return p},n,2,coal);
      }
    }
    mesh((u,v)=>side(mix(-.954,.82,u),.83+.15*v,s),26,3,trim);
    curve(t=>side(mix(-.951,.819,t),.95,s),-1,1.2);
    for(const d of [-.885,.624])curve(t=>side(d+(d<0?.099:-.059)*t,.84*t,s),coal,1.6);
    mesh((u,v)=>side(.335+.175*u,.192+.049*v,s),8,3,ink);
    curve(t=>side(.347+.145*t,.195,s),metal,1.2);
    const cap=(u,v)=>shell(-1+2.83*u,v,s);
    function roofMat(u,v){const x=-1+2.83*u;
      if((x>-.913&&x<-.242||x>.534&&x<1.685)&&v<.947)return glass;
      return body;
    }
    mesh(cap,52,11,roofMat);
    const lim=t=>[-.736+t*.585,1.251-.71*pot(t)];
    mesh((u,v)=>cap(u,1+v),42,7,body);
    const pane=(u,v)=>{
      const z=.15+.73*v, [l,r]=lim(1-v);
      return shell(mix(l,r,u),1+z,s).map((n,i)=>i===1?n+.012*s:n);
    };
    mesh(pane,28,8,glass);
    curve(t=>shell(.43-.059*t,1.15+.73*t,s).map((v,i)=>i===1?v+.019*s:v),ink,4);
    for(const a of [0,1]){
      curve(t=>pane(t,a),metal,1.18);
      curve(t=>pane(a,t),metal,1.18);
    }
    curve(t=>cap(t,1),-1,1);
    // Mirror pod.
    mesh((u,v)=>[-.659+.083*cos(u*tau)*sin(v*PI),s*(.925+.128*sin(u*tau)*sin(v*PI)),.852+.057*cos(v*PI)],16,8,(u,v)=>v<.54?body:trim);
    line([-.61,.731*s,.806],[-.656,.914*s,.836],0x334149,5);
    // Recessed LED rings sit above the curvature of each fender.
    const lamp=(u,v)=>{
      const a=cos(u*tau)*v,b=sin(u*tau)*v;
      return [-1.951+.131*a,s*(.664+.119*b),.694+.126*a-.016*b+.019*(1-v*v)];
    };
    mesh((u,v)=>{
      const t=u*tau,p=lamp(u,1),q=top(-1.976+.225*cos(t),.834+.165*sin(t),s);
      return [mix(p[0],q[0],v),mix(p[1],q[1],v),mix(p[2],q[2]-.001,v)+.006*sin(v*PI)];
    },32,3,body);
    mesh(lamp,32,3,ink);
    for(const [r,m,w] of [[1,coal,2],[.89,metal,1],[.705,white,2.05],[.43,metal,1]])curve(t=>lamp(t,r),m,w,40);
    for(const i of [0,1,2,3])line(lamp(i/4+.125,.432),lamp(i/4+.125,.256),white,2.8);
    for(const c of [front,rear]){
      const y=width(c);
      const ring=(r,t,d=0)=>[c+r*cos(t),s*(y*.981+d),hub+r*sin(t)];
      const band=(r1,r2,d1,d2,m)=>mesh((u,v)=>ring(mix(r1,r2,v),tau*u,mix(d1,d2,v)),40,1,m);
      band(.367,.367,-.233,-.016,trim);band(.367,.335,-.016,.009,0x192329);band(.335,.29,.009,.01,0x11161b);band(.29,.282,.01,.018,metal);band(.282,.266,.018,.016,0x455054);band(.266,.268,.016,-.055,coal);band(.265,0,-.047,-.047,coal);band(.225,.045,-.042,-.042,0x48525b);
      for(let i=0;i<34;i++){const t=tau*i/34;line(ring(.171,t,-.038),ring(.191,t,-.038),coal,1.6);line(ring(.345,t,.007),ring(.357,t+.019,-.005),ink,1.1)}
      mesh((u,v)=>ring(.163+.067*u,2.66+.865*v,-.023),2,9,0xff630f);
      for(let i=0;i<10;i++){const t=tau*i/10;
        for(let k of [-1,1]){
          q(ring(.054,t-.081,.029),ring(.264,t+.083*k+.158,.022),ring(.264,t+.083*k+.234,.022),ring(.054,t+.083,.029),0x29383e);
          line(ring(.054,t-.081,.029),ring(.264,t+.083*k+.155,.022),0x8f999a,1.05)
        }}
      band(.062,0,.032,.033,0x192228);
      for(const [r,d,m] of [[.282,.019,0x93a5aa],[.311,.013,0x33454a],[.036,.037,metal]])curve(t=>ring(r,t*tau,d),m,1.27,54);
    }
    for(const nose of [true,false]){
      const x=nose?-2.26:2.24;
      const end=(u,v)=>{const t=side(x,v,s);
        const a=top(x,u,s);
        return pos(x,t[1]*u,t[2]+(a[2]-crest(x))*(1-v));
      };
      mesh(end,21,9,body,3);
      const over=(u,v)=>{const p=end(u,v);p[0]+=nose?-.012:.012;return p};
      if(nose){
        for(const [st,w] of [[0,.47],[.53,.366]]){
          const inlet=(u,v)=>over(st+w*u,.403+.442*v+.037*u);
          mesh(inlet,12,5,coal);
          for(let k=1;k<4;k++)curve(t=>inlet(t,k/4),0x354249,1);
          curve(t=>inlet(t,.99),metal,1.18);
        }
        curve(t=>over(.57+.276*t,.262),white,2.7);
      }else{
        mesh((u,v)=>over(u*.966,.12+.13*v),24,3,coal);
        curve(t=>over(.956*t,.161),0xf11827,3.6);
        curve(t=>over(.952*t,.161),0xff7161,1.36);
        mesh((u,v)=>over(.91*u,.68+.281*v),22,3,ink);
        for(const d of [.612,.733]){const pipe=t=>over(d+.059*cos(t*tau),.805+.074*sin(t*tau));
          curve(pipe,metal,2.6);curve(pipe,coal,1.25)}
        for(let i=0;i<8;i++)curve(t=>top(1.828+i*.033,.685*t,s),ink,2);
      }
      curve(t=>over(t,.96),ink,3);
    }
  }
  // Index the mesh once, then rotate its vertices without rebuilding the model.
  const verts=[],proj=[],ids=new Map();
  function vertex(p){
    if(!ids.has(p)){ids.set(p,verts.length);verts.push(p);proj.push([0,0,0])}
    return ids.get(p);
  }
  for(const face of faces)for(let i=0;i<3;i++)face[i]=vertex(face[i]);
  const grouped=new Map();
  for(const stroke of strokes){
    const [a,b,m,w]=stroke,key=m+'/'+w+'/'+(m<0&&a[0]<-.901);
    if(!grouped.has(key))grouped.set(key,{m,w,front:a[0]<-.901,paths:[]});
    grouped.get(key).paths.push(vertex(a),vertex(b));
  }
  ids.clear();strokes.length=0;
  // Camera projection and depth-tested surface rasterizer.
  window.Coupe=(canvas,full=false,angle=0)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!(w&&h))return;
    const px=min(2.25,1550/w,max(1.35,window.devicePixelRatio||1));
    const W=canvas.width=Math.round(w*px),H=canvas.height=Math.round(h*px);
    const ctx=canvas.getContext('2d'),image=ctx.createImageData(W,H),rgba=image.data,depth=new Float32Array(W*H);
    const a=(angle+39)*PI/180,ca=cos(a),sa=sin(a),el=.247,cs=cos(el),sn=sin(el);
    const scale=min(W/5.08,H/2.47), o=[W*.5,H*.51];
    for(let k=0;k<verts.length;k++){
      const p=verts[k],x=p[0],y=p[1],d=y*ca-x*sa,t=p[2]-.589,b=d*cs+t*sn,f=scale/(1-b*.048),v=proj[k];
      v[0]=o[0]+(x*ca+y*sa)*f;v[1]=o[1]+(d*sn-t*cs)*f;v[2]=4+b;
    }
    const film=p=>full||p[0]<-.901;
    const blend=(c1,c2,x)=>{x=min(1,max(0,x));return (mix(c1>>16,c2>>16,x)<<16)|(mix(c1>>8&255,c2>>8&255,x)<<8)|(mix(c1&255,c2&255,x)|0)};
    function shade(p,q,r,m){
      if(m>0)return m;
      const i=q[0]-p[0],j=q[1]-p[1],k=q[2]-p[2],l=r[0]-p[0],u=r[1]-p[1],v=r[2]-p[2];
      let x=j*v-k*u,y=k*l-i*v,z=i*u-j*l;
      const mag=hypot(x,y,z)||1;
      const d=(y*ca-x*sa)*cs+z*sn,f=(d<0?-1:1)/mag;
      x*=f;y*=f;z*=f;
      const view=abs(d)/mag;
      const covered=film(p),g=m===glass;
      const dark=g?0x061117:covered?0x042632:0x481407,mid=g?0x214452:covered?0x0d7c81:0xf56a21,light=g?0x608c96:covered?0x70e7de:0xffb36e;
      const reflection=2*view*z-sn,lit=.23+.64*max(0,z)+.21*(y*.71-x*.706)-.125*pot(p[2]-.95);
      let c=blend(dark,mid,lit);
      const sheen=bell(reflection-.432,.126)+.56*bell(reflection-.138,.048)+.43*bell(reflection-.9,.174)+.17*bell(reflection+.56,.081);
      c=blend(c,light,sheen*(g?.49:.69)+.42*pot(1-view));
      return blend(c,0xecffff,.69*bell(reflection-.412,.026));
    }
    for(let fi=0;fi<faces.length;fi++){const item=faces[fi],i=item[0],j=item[1],k=item[2],m=item[3];
      const P=proj[i],Q=proj[j],S=proj[k],x=P[0],y=P[1],z=P[2],X=Q[0],Y=Q[1],Z=Q[2],U=S[0],V=S[1],T=S[2],a=X-x,b=Y-y,c=U-x,d=V-y,det=a*d-b*c;
      if(abs(det)<.004)continue;
      const x0=max(0,Math.ceil(min(x,X,U))),x1=min(W-1,Math.floor(max(x,X,U))),y0=max(0,Math.ceil(min(y,Y,V))),y1=min(H-1,Math.floor(max(y,Y,V)));
      const color=m>0?m:shade(verts[i],verts[j],verts[k],m),R=color>>16,G=color>>8&255,B=color&255;
      const f=d/det,g=-c/det,n=-b/det,o=a/det;
      for(let sy=y0;sy<=y1;sy++){
        let l=f*(x0-x)+g*(sy-y),r=n*(x0-x)+o*(sy-y),off=sy*W+x0;
        for(let sx=x0;sx<=x1;sx++,off++,l+=f,r+=n){
          if(l<-.0001||r<-.0001||l+r>1.0001)continue;
          const dp=z+(Z-z)*l+(T-z)*r;
          if(dp<depth[off])continue;
          depth[off]=dp;
          const t=off*4;
          rgba[t]=R;rgba[t+1]=G;rgba[t+2]=B;rgba[t+3]=255;
        }
      }
    }
    ctx.putImageData(image,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const group of grouped.values()){
      const paths=group.paths,m=group.m,r=group.w,lit=group.front||full;
      ctx.beginPath();
      for(let i=0;i<paths.length;i+=2){
        const A=proj[paths[i]],B=proj[paths[i+1]],x=A[0],y=A[1],z=A[2],dx=B[0]-x,dy=B[1]-y,dz=B[2]-z;
        const n=Math.ceil(max(abs(dx),abs(dy))/3)+1;
        let on=false;
        for(let t=0;t<=n;t++){
          const k=t/n,u=x+dx*k,v=y+dy*k,d=depth[Math.round(v)*W+Math.round(u)];
          const visible=!d||d<=z+dz*k+.019;
          if(visible&&!on)ctx.moveTo(u,v);
          if(on&&(!visible||t===n))ctx.lineTo(visible?u:u-dx/n,visible?v:v-dy/n);
          on=visible;
        }
      }
      ctx.strokeStyle=m<0?(lit?'#76fff4':'#ffbd84'):'#'+m.toString(16).padStart(6,'0');
      ctx.lineWidth=r*min(2,scale/117);ctx.globalAlpha=m===-2?(lit?.49:.128):m===-1?.84:1;
      ctx.stroke();
    }
    ctx.save();ctx.globalAlpha=.54;ctx.globalCompositeOperation='destination-over';
    ctx.translate(W*.5,H*.51+scale*.62*cs);
    ctx.scale(scale,scale*sn);ctx.rotate(-a);
    ctx.scale(2.58,1.32);
    const shadow=ctx.createRadialGradient(0,0,.12,0,0,1);
    shadow.addColorStop(0,'#000');shadow.addColorStop(.64,'#000');shadow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    ctx.globalAlpha=1;
  };
})();
