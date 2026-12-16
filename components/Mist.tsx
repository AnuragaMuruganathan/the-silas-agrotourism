"use client";
import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;varying vec2 v;uniform float t,open,leave,ar;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
void main(){
 vec2 q=vec2(v.x*ar,v.y);
 float w=fbm(q*2.1+vec2(t*.045,-t*.012));
 float f=fbm(q*vec2(1.7,3.4)+w*1.5+vec2(-t*.03,t*.01));
 float band=smoothstep(.16,.0,abs(v.y-.43-(.05*w)))*.26*smoothstep(.36,.75,f);
 float intro=smoothstep(open*1.5-.35,open*1.5+.25,f*.75+(1.-v.y)*.45);
 float rise=smoothstep(0.,.42,leave*1.25-v.y+(f-.5)*.7)*smoothstep(.01,.14,leave);
 float a=max(band,max(intro*(1.-open),rise));
 vec3 c=mix(vec3(.933,.945,.918),vec3(1.,.93,.80),(1.-rise)*.45*smoothstep(.8,.0,v.x));
 gl_FragColor=vec4(c*a,a);}`;

/** Highland mist: burns off when the page opens, rises to become the next section's background. */
export default function Mist() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (k: string) => gl.getUniformLocation(prog, k);
    const ut = u("t"), uo = u("open"), ul = u("leave"), ua = u("ar");

    // Soft fog needs no detail, so it renders at well under half resolution.
    const size = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(2, Math.round(r.width * 0.4));
      canvas.height = Math.max(2, Math.round(r.height * 0.4));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(ua, r.width / Math.max(1, r.height));
    };
    size();
    // The fog drifts, then comes to rest. Scrolling wakes it again.
    let raf = 0, last = performance.now(), visible = true, flow = 20, scrolled = window.scrollY;
    const start = last;
    let woke = last;
    const draw = (now: number) => {
      const calm = Math.min(1, Math.max(0, 4.5 - (now - woke) / 1000));
      raf = visible && calm > 0 ? requestAnimationFrame(draw) : 0;
      if (now - last < 30) return;
      flow += Math.min(0.06, (now - last) / 1000) * calm;
      last = now;
      const s = Math.max(0, (now - start) / 1000);
      const k = Math.min(1, s / 2.6);
      gl.uniform1f(ut, flow);
      gl.uniform1f(uo, 1 - Math.pow(1 - k, 2));
      gl.uniform1f(ul, Math.min(1, Math.max(0, window.scrollY / canvas.clientHeight)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const wake = () => {
      if (window.scrollY === scrolled) return;
      scrolled = window.scrollY;
      woke = performance.now();
      if (visible && !raf) raf = requestAnimationFrame(draw);
    };
    window.addEventListener("scroll", wake, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      woke = performance.now();
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    // Resizing clears a canvas, so repaint even when the fog is at rest.
    const ro = new ResizeObserver(() => {
      size();
      woke = performance.now();
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    ro.observe(canvas);
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      io.disconnect();
      ro.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="mist" aria-hidden="true" />;
}
