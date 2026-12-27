import{h as q}from"./signal-head.PFpIJmSE.js";const P=5,C=t=>Math.abs(Math.sin(t*12.9898+4.1)*43758.5453)%1,G=(t,e)=>{const n=1-(2*t+1)/e,a=Math.sqrt(1-n*n),r=t*2.399963;return[a*Math.cos(r),a*Math.sin(r),n]};function ct(){const t=atob(q.points),e=i=>t.charCodeAt(i),n=[],a={first:[],facing:[],second:[],relief:n},r=q.count*2;for(let i=0;i<r;i++){const f=(i>>1)*7,E=i%2?1:-1;let s=e(f)+e(f+1)*256+e(f+2)*65536+e(f+3)*16777216;const o=[11,11,10].map((d,A)=>{const w=2**d,[y,g]=q.box[A],p=y+s%w/(w-1)*(g-y);return s=Math.floor(s/w),p});let[h,l]=[e(f+4)/255*2-1,e(f+5)/255*2-1];const m=1-Math.abs(h)-Math.abs(l);m<0&&([h,l]=[(1-Math.abs(l))*(h<0?-1:1),(1-Math.abs(h))*(l<0?-1:1)]);const v=Math.hypot(h,l,m);a.first.push(o[0],o[1]*E,o[2]-9),a.facing.push(h/v,l/v*E,m/v),a.second.push(...G(Math.floor(C(i)*r),r)),n.push(e(f+6)/255)}return a}function ft(t){const e=Array.from({length:t},(n,a)=>G(a,t)).flat();return{first:e,facing:e,second:e}}function ht(t,e){const n={first:[],facing:[],second:[]};for(let a=0;a<e;a++){const[r,i,f]=[C(a*3+t),C(a*5+91),C(a*7+17)],E=(t+.05+r*.9)/P*Math.PI*2,s=i*2-1,o=a%3?.97+.03*f:Math.cbrt(f),h=Math.sqrt(1-s*s),l=[h*Math.cos(E),h*Math.sin(E),s];n.first.push(...l.map(m=>m*o)),n.facing.push(...l),n.second.push(...G(a,e).map(m=>m*(a%3?1:Math.cbrt(f))))}return n}function lt(t){const e=Array.from({length:t},(n,a)=>{const r=a/t*Math.PI*2;return[Math.cos(r),Math.sin(r),0]}).flat();return{first:e,facing:e,second:e}}const Z=`
precision highp float;
uniform mat3 turn;
uniform vec2 scale;
uniform vec2 shift;
float nearness(vec3 v) { return 1. / (1. - v.z / 78.); }
vec4 place(vec3 v) { return vec4(v.xy * scale * nearness(v) + shift, -v.z / 60., 1.); }
float ease(float v) { v = clamp(v, 0., 1.); return v * v * (3. - 2. * v); }
`,ut=`${Z}
attribute vec3 first;
attribute vec3 facing;
attribute vec3 second;
attribute float seed;
attribute float relief;
uniform vec3 from;
uniform vec3 to;
uniform vec4 state; // travelled, risen, changed, lost
uniform vec2 sizes;
uniform vec2 spin;
uniform float light;
uniform float skin;  // 1: a surface, lit from its edge; 0: a cloud, lit all through
uniform float neck;  // 1: fades out at the neck
uniform float solid; // above 0: only covers what lies behind, with discs of this size
uniform float size;
uniform vec3 tint;
varying vec4 ink;
vec3 about(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
void main() {
  float other = fract(seed * 7.31);
  float changed = ease(state.z * 1.7 - .7 * seed);
  float loose = sin(changed * 3.14159);
  vec3 n1 = about(facing, spin.x);
  vec3 n2 = about(second, spin.y);
  vec3 p = mix(about(first, spin.x) * sizes.x, n2 * sizes.y, changed);
  // Between the two forms the points swing out and around.
  p += about(n1, 1.2 * loose) * loose * sizes.y * (.25 + .9 * other) + vec3(0., 0., loose * (other - .35) * sizes.y);
  float gone = ease(state.x * 1.65 - .65 * other);
  float way = sin(gone * 3.14159);
  p = p * (1. - .72 * way) + mix(from, to, gone);
  p.z += way * state.y;
  float fallen = smoothstep(0., .12, state.w * 1.12 - fract(seed * 13.7));
  p += vec3(sin(seed * 60.) * 1.3, cos(seed * 47.) * 1.3, -5.5) * fallen * fallen;
  vec3 v = turn * p;
  float z = (turn * normalize(mix(n1, n2, changed) + 1e-4)).z;
  float rim = pow(1. - clamp(z, 0., 1.), 2.1);
  // The homepage's light on a face: bright at the edge and on ridges, dark in creases.
  float bend = mix((relief - .502) * 9.1, 0., changed) * neck;
  float key = pow(max(0., dot(turn * mix(n1, n2, changed), normalize(vec3(-.5, .6, .62)))), 1.5);
  float shade = smoothstep(-.14, .05, z) * ((.26 + 1.25 * rim + .6 * key) * mix(.25, 1., smoothstep(-1.1, .1, bend)) + .6 * smoothstep(.55, 3., bend));
  float a = mix(1., mix(shade, .7, loose), skin);
  a *= mix(1., smoothstep(-16., -6.5, first.z), neck * (1. - changed));
  a *= light * (1. - fallen) * mix(.75, 1.1, smoothstep(-15., 12., v.z)) * (.75 + .5 * other);
  ink = vec4(mix(tint, vec3(1.), .3 * way), min(1., a));
  // A covering disc lies under its point, deeper on a slope, so that it never hides the bright edge.
  if (solid > 0.) { float f = max(z, .12); v.z -= .3 + min(2.2, .34 * sqrt(1. - f * f) / f); }
  gl_Position = place(v);
  gl_PointSize = solid > 0. ? solid * nearness(v) : size * nearness(v) * (.85 + .4 * rim * skin + .5 * way);
  if (solid > 0. ? z < .15 || neck * (1. - changed) * step(first.z, -11.) > .5 : a < .01) gl_Position = vec4(2., 2., 2., 1.);
}`,mt=`${Z}
attribute vec2 own; // place in the row, and a number of its own
uniform vec3 from;
uniform vec3 to;
uniform float lift;
uniform float light;
uniform float time;
uniform float size;
uniform vec3 tint;
varying vec4 ink;
void main() {
  float u = own.x;
  vec3 p = mix(from, to, u);
  p.z += sin(u * 3.14159) * lift;
  p += (vec3(fract(own.y * 5.3), fract(own.y * 9.1), fract(own.y * 3.7)) - .5) * .5 * sin(u * 3.14159);
  float behind = fract(time - u);
  float pulse = exp(-behind * 9.) + .5 * exp(-fract(behind + .5) * 9.);
  float a = light * smoothstep(0., .1, u) * smoothstep(1., .9, u) * (.32 + 1.2 * pulse);
  vec3 v = turn * p;
  ink = vec4(mix(tint, vec3(1.), .55 * pulse), min(1., a));
  gl_Position = place(v);
  gl_PointSize = size * nearness(v) * (.8 + .9 * pulse);
}`,pt=`
precision mediump float;
varying vec4 ink;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = 1. - smoothstep(.5, 1., r);
  if (a * ink.a < .01) discard;
  gl_FragColor = vec4(ink.rgb * ink.a, ink.a) * a;
}`;function Y(t,e){const n=t.createProgram();if(!n)throw new Error("WebGL is not available");for(const[r,i]of[[t.VERTEX_SHADER,e],[t.FRAGMENT_SHADER,pt]]){const f=t.createShader(r);if(!f)throw new Error("WebGL is not available");if(t.shaderSource(f,i),t.compileShader(f),!t.getShaderParameter(f,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(t.getShaderInfoLog(f)??"shader");t.attachShader(n,f)}if(t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS)&&!t.isContextLost())throw new Error(t.getProgramInfoLog(n)??"program");const a=new Map;return{program:n,uniform(r){return a.has(r)||a.set(r,t.getUniformLocation(n,r)),a.get(r)??null}}}function K(t,{program:e},n){const a=n.map(([i,f,E])=>{const s=t.createBuffer();return t.bindBuffer(t.ARRAY_BUFFER,s),t.bufferData(t.ARRAY_BUFFER,new Float32Array(f),t.STATIC_DRAW),{buffer:s,size:E,at:t.getAttribLocation(e,i)}}),r=n[0][1].length/n[0][2];return()=>{for(const{buffer:i,size:f,at:E}of a)t.bindBuffer(t.ARRAY_BUFFER,i),t.enableVertexAttribArray(E),t.vertexAttribPointer(E,f,t.FLOAT,!1,0,0);t.drawArrays(t.POINTS,0,r);for(const{at:i}of a)t.disableVertexAttribArray(i)}}function dt(t){const e=Y(t,ut),n=Y(t,mt),a=({first:o,facing:h,second:l,relief:m})=>K(t,e,[["first",o,3],["facing",h,3],["second",l,3],["seed",o.slice(0,o.length/3).map((v,d)=>C(d+3)),1],["relief",m??o.slice(0,o.length/3).fill(.5),1]]),r=a(ct()),i=a(ft(420)),f=a(lt(220)),E=Array.from({length:P},(o,h)=>a(ht(h,520))),s=K(t,n,[["own",Array.from({length:110},(o,h)=>[h/109,C(h)]).flat(),2]]);return(o,h,l)=>{const[m,v]=[o.yaw*Math.PI/180,o.pitch*Math.PI/180],[d,A,w,y]=[Math.cos(m),Math.sin(m),Math.cos(v),Math.sin(v)],g=[d,-A*y,A*w,A,d*y,-d*w,0,w,y],p=({program:c,uniform:z})=>{t.useProgram(c),t.uniformMatrix3fv(z("turn"),!1,g),t.uniform2f(z("scale"),o.perCm*2/o.width,o.perCm*2/o.height),t.uniform2f(z("shift"),...o.shift)},b=o.unit*Math.min(1.9,Math.max(.95,o.perCm/o.unit/22));t.viewport(0,0,o.width,o.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),p(e);const{uniform:M}=e,R=(c,z)=>{const{from:_,to:U=_,go:tt=0,lift:et=0,morph:ot=0,size:nt,spin:st=[0,0],lost:at=0,light:rt,tint:it}=c;t.uniform3f(M("from"),..._),t.uniform3f(M("to"),...U),t.uniform4f(M("state"),tt,et,ot,at),t.uniform2f(M("sizes"),...nt),t.uniform2f(M("spin"),...st),t.uniform1f(M("light"),rt),t.uniform1f(M("skin"),c.shape==="head"||c.shape==="orb"?1:0),t.uniform1f(M("neck"),c.shape==="head"?1:0),t.uniform1f(M("solid"),z),t.uniform1f(M("size"),(c.shape==="head"?1.75:2.1)*b),t.uniform3f(M("tint"),...it),(c.shape==="head"?r:c.shape==="orb"?i:c.shape==="ring"?f:E[c.part??0])()},F=h.filter(c=>c.light>.01&&(c.lost??0)<1);t.colorMask(!1,!1,!1,!1),t.depthMask(!0);for(const c of F)c.shape==="head"&&(c.morph??0)<.02&&R(c,1.4*c.size[0]*o.perCm);t.colorMask(!0,!0,!0,!0),t.depthMask(!1);for(const c of F)R(c,0);p(n),t.uniform1f(n.uniform("size"),2.3*b);for(const c of l)c.light<.01||(t.uniform3f(n.uniform("from"),...c.from),t.uniform3f(n.uniform("to"),...c.to),t.uniform1f(n.uniform("lift"),c.lift),t.uniform1f(n.uniform("light"),c.light),t.uniform1f(n.uniform("time"),o.seconds*.42+c.at),t.uniform3f(n.uniform("tint"),...c.tint),s());t.depthMask(!0)}}const u=(t,e,n)=>{const a=Math.min(1,Math.max(0,(t-e)/(n-e)));return a*a*(3-2*a)},X=(t,e,n=.8)=>t<e?0:Math.exp(-(((t-e)/n)**2)*3),$=[0,6,12,18,25,31.4],vt=42,j=[3.1,1.5,2.6,5.6,1.9,3],I=18,J=38,D=[.9,.94,1],L=[.4,.64,1],S=[1,.74,.36],H=[1,.36,.5],T=(t,e,n)=>t.map((a,r)=>a+(e[r]-a)*n),k=Array.from({length:P},(t,e)=>e),bt=[90,136,184,-4,44],B=t=>bt[t]*Math.PI/180,V=(t,e,n=0)=>[Math.cos(B(t))*e,Math.sin(B(t))*e,n],O=[0,0,-1.6],Mt=k.map(t=>V(t,12.6)),x=k.map(t=>V(t,11)),gt=k.map(t=>V(t,6.6,-3)),Q=4,wt=x.map((t,e)=>Array.from({length:Q},(n,a)=>{const r=B(e),i=(a+.5)/Q*Math.PI*2;return[t[0]-Math.sin(r)*Math.cos(i)*4.5+Math.cos(r)*1.4,t[1]+Math.cos(r)*Math.cos(i)*4.5+Math.sin(r)*1.4,Math.sin(i)*4.7]})),yt=[2,0,3,1,2],Et=t=>{const e=n=>gt[(t+n)%P];return[{at:1.2+t*.16,long:1.9,from:O,to:e(0),lift:2.5},{at:6.5+t*.06,long:1.9,from:e(0),to:e(1),lift:2.2},{at:9.2+t*.06,long:1.9,from:e(1),to:e(2),lift:2.2},{at:12.2+t*.06,long:1.8,from:e(2),to:e(4),lift:3.4}]},N=k.map(Et),At=1;function zt(t,e){const n=[],a=[],r=s=>u(t,I+.2+s*.14,I+2.6+s*.14)*(1-u(t,J+s*.12,J+2.6+s*.12)),i=u(t,31.4,32.4)*(1-u(t,37.2,38.2));k.forEach(s=>{const o=r(s),h=Math.sin(e*.7+s*1.9)*.05,l=Math.max(...N[s].map((m,v)=>X(t,N[(s-[0,1,2,4][v]+P)%P][v].at+1.5)));n.push({shape:"head",from:T(Mt[s],x[s],o),morph:o,size:[.43,2.5+.14*i*Math.sin(e*3+s*1.3)],spin:[B(s)+Math.PI+h,e*.25+s],light:1.1-.2*o+.35*l*(1-o)+.15*i,tint:T(D,L,o)})}),k.forEach(s=>{const o=N[s],h=Math.max(0,o.filter(({at:M})=>t>=M).length-1),{at:l,long:m,from:v,to:d,lift:A}=o[h],w=.34*u(t,6.9,8.3)+.3*u(t,9.6,11)-.64*u(t,15.4,16.9),y=s===At?u(t,14.7,15)*(1-u(t,16,16.8)):0,g=u(t,I+.4,I+2),p=(s+4)%P;t<21&&n.push({shape:"work",part:s,from:g>0?d:v,to:g>0?x[p]:d,go:g>0?g:u(t,l,l+m),lift:g>0?0:A,morph:u(t,1.2+s*.16,2.9+s*.16),size:[3.7,1.35+.2*X(t,16.7)],spin:[.25,e*.5],lost:w,light:.95*(1-.75*u(t,19.6,20.9)),tint:T(S,H,y)});const b=u(t,14.1+s*.08,14.4+s*.08)*(1-u(t,16.8,17.3));n.push({shape:"ring",from:[d[0],d[1],d[2]+1.7*Math.sin((t-14.1)*2.6)],size:[1.95,1.95],light:h===3?b:0,tint:T(D,H,y)})});const f=s=>1-u(t,29.6+s*.08,31+s*.08);x.forEach((s,o)=>{const h=u(t,19.8,20.8)*(1-u(t,30.4,31.2));h&&n.push({shape:"work",part:o,from:s,morph:1,size:[1,1.05],spin:[0,e],light:.9*h,tint:S}),wt[o].forEach((l,m)=>{const v=21.2+o*.12+m*.42,d=u(t,v,v+1.5)*f(o),A=Math.min(1,d*6);if(!d)return;const w=e*.3+m+o;n.push({shape:"orb",from:s,to:l,go:d,size:[1.35,1.35],spin:[w,w],light:.85*A,tint:L}),n.push({shape:"work",part:(o+m)%P,from:s,to:l,go:d,morph:1,size:[1,.52],spin:[0,w],light:.6*A*(1-.6*u(t,25.2,26.4)),tint:S}),a.push({from:s,to:l,lift:0,light:.35*u(t,v+.8,v+1.6)*(1-u(t,25,25.8)),tint:L,at:o*.21+m*.17});const y=yt[o]===m,g=25.3+(o*3+m*5)%7*.13,p=l.map(M=>M*5.6/Math.hypot(...l)),b=u(t,27.7,29.2);t>25&&t<31&&n.push({shape:"work",part:o,from:y&&b?p:l,to:y&&b?O:p,go:y&&b?b:u(t,g,g+1.5),morph:y?1-b:1,size:[3.7,.72],spin:[.25,w],lost:y?0:u(t,27.5,28.9),light:u(t,g-.2,g+.2),tint:y?S:T(S,H,u(t,27.1,27.5))})})});const E=u(t,25.2,26.2)*(1-u(t,29,30));for(const s of[-1,0,1])n.push({shape:"ring",from:[0,0,s*2.6],size:[s?4.6:5.3,5],spin:[e*.4,0],light:(s?.45:.8)*E,tint:T(D,L,.35)});return t>=31&&k.forEach(s=>n.push({shape:"work",part:s,from:O,size:[3.7+.12*i*Math.sin(e*3),1],spin:[.25,0],light:.95-.3*i,tint:S})),k.forEach(s=>{for(let o=s+1;o<P;o++)a.push({from:x[s],to:x[o],lift:3.2,light:.9*i,tint:L,at:s*.37+o*.23}),a.push({from:x[o],to:x[s],lift:-2.6,light:.9*i,tint:L,at:s*.19+o*.41});a.push({from:x[s],to:O,lift:.8,light:.9*i,tint:S,at:s*.2})}),{clouds:n,flows:a}}function W(t){delete t.dataset.ready;const e=t.querySelector("noscript");e&&(e.outerHTML=e.textContent??"")}function xt(t){const e=t.querySelector("[data-scene]"),n=t.querySelector("[data-pause]"),a=[...t.querySelectorAll("[data-stage]")],[r,i]=["[data-name]","[data-what]"].map(p=>t.querySelector(p)),f=e?.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0})??null;if(!e||!f)return W(t);let E;try{E=dt(f)}catch{return W(t)}const s=matchMedia("(prefers-reduced-motion: reduce)");let o=!s.matches,h=!0,l=o?0:j[0],m=0,v=0,d=0,A=-1;const w=()=>{const p=Math.min(devicePixelRatio||1,2),[b,M]=[Math.round(e.clientWidth*p),Math.round(e.clientHeight*p)];if(!b||!M||f.isContextLost())return;(e.width!==b||e.height!==M)&&([e.width,e.height]=[b,M]);const R=l%vt,{clouds:F,flows:c}=zt(R,m);E({width:b,height:M,unit:p,perCm:Math.min(b/36,M/27),yaw:11*Math.sin(m/38*Math.PI*2),pitch:24,shift:[0,.12],seconds:m},F,c);const z=$.filter(_=>R>=_).length-1;z!==A&&(A=z,a.forEach((_,U)=>_.toggleAttribute("data-now",U===z)),t.style.setProperty("--now",z<3?"#ffffff":"#5b9bff"),r&&(r.textContent=a[z]?.dataset.name??""),i&&(i.textContent=a[z]?.dataset.what??""))},y=p=>{if(d=requestAnimationFrame(y),p-v<1e3/40)return;const b=Math.min(.1,(p-v)/1e3);l+=b,m+=b,v=p,w()},g=()=>{cancelAnimationFrame(d),o&&h&&!document.hidden?(v=performance.now(),d=requestAnimationFrame(y)):w(),n&&(n.setAttribute("aria-label",(o?n.dataset.pause:n.dataset.play)??""),n.toggleAttribute("data-playing",o))};n?.addEventListener("click",()=>{o=!o,g()}),a.forEach((p,b)=>p.addEventListener("click",()=>{l=$[b]+(o?0:j[b]),o||w()})),s.addEventListener("change",()=>{o=!s.matches,g()}),document.addEventListener("visibilitychange",g),new IntersectionObserver(p=>{h=p[p.length-1].isIntersecting,g()}).observe(e),new ResizeObserver(()=>{o||w()}).observe(e),e.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(d),W(t)}),t.dataset.ready="",g()}for(const t of document.querySelectorAll("[data-team-hero]"))xt(t);
