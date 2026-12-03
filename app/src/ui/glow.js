/* The glow under the coins in the reward popups: god rays (a WebGL shader) below them and light motes (another) above, drawn in two
   canvases added to a host element. It is the onboarding prototype's code (kept in tools/src/glow.js, which the design-system components draw too),
   taken as it is so the popups look the same; the only change is that both canvases go into the host with appendChild (the stacking is
   in CSS, onboarding.css). makeGlow(host, isActive, [r, g, b]) gives { start(), destroy() }; destroy it when the popup goes. */
var RAYS_FRAG = [
    "precision mediump float;",
    "uniform vec2 uRes; uniform float uTime; uniform vec3 uTint;",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    "float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1.,0.)), u.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), u.x), u.y); }",
    "void main(){",
    "  vec2 uv = (gl_FragCoord.xy - 0.5*uRes) / uRes.y;",
    "  uv.y += 0.04;",                                        // light source sits at the base of the pile
    "  float r = length(uv), a = atan(uv.y, uv.x);",
    "  float t = uTime;",
    "  float beams = pow(0.5 + 0.5*sin(a*9.0 + t*0.35), 3.0) * 0.55",      // wide slow beams
    "              + pow(0.5 + 0.5*sin(a*17.0 - t*0.22 + 1.7), 5.0) * 0.45", // thin counter-rotating beams
    "              + pow(0.5 + 0.5*sin(a*5.0 + t*0.12 + 4.1), 2.0) * 0.25;",
    "  beams *= 0.75 + 0.5*noise(vec2(a*3.0, t*0.6 - r*4.0));",             // shimmer travelling outward
    "  float reach = smoothstep(0.46, 0.03, r);",                           // soft falloff, no hard edge
    "  float core = exp(-r*r*30.0) * 0.16;",                                       // hot centre
    "  float halo = exp(-r*r*9.0) * 0.20;",
    "  float pulse = 0.95 + 0.05*sin(t*1.1);",
    "  float lum = (beams*reach*0.30 + halo + core) * pulse;",   // soft: the rays stay well under the coins' brightness
    "  vec3 col = mix(uTint, vec3(1.0, 0.95, 0.8), clamp(core*1.2, 0.0, 0.5));",
    "  gl_FragColor = vec4(col * lum, lum);",
    "}"].join("\n");
  // pile: the element holding the coins. isActive(): keep animating while this returns true.
  export function makeGlow(pile, isActive, tint) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), SIZE = 460;
    var rays = document.createElement("canvas"), motes = document.createElement("canvas");
    rays.className = "rays"; motes.className = "motes"; rays.width = rays.height = motes.width = motes.height = SIZE * dpr;
    rays.setAttribute("aria-hidden", "true"); motes.setAttribute("aria-hidden", "true");   // decoration: keep both out of the accessibility tree
    pile.appendChild(rays); pile.appendChild(motes);
    var gl = null, uTime = null;
    try {
      gl = rays.getContext("webgl", { premultipliedAlpha: true, alpha: true });
      var sh = function (type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      var prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, RAYS_FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(prog, "uRes"), rays.width, rays.height);
      gl.uniform3f(gl.getUniformLocation(prog, "uTint"), tint[0], tint[1], tint[2]);
      uTime = gl.getUniformLocation(prog, "uTime");
    } catch (e) { gl = null; rays.remove(); }   // no WebGL: the CSS halo stays as the fallback

    // Light motes: soft round glows rising past the coins. Each mote has a small bright core and a wide
    // halo; nearer motes are larger, faster and paler, farther ones smaller, slower and deeper in color.
    // All motion is computed in the vertex shader from one time uniform.
    var mg = null, mTime = null, COUNT = 40;
    try {
      mg = motes.getContext("webgl", { premultipliedAlpha: true, alpha: true });
      var msh = function (type, src) { var o = mg.createShader(type); mg.shaderSource(o, src); mg.compileShader(o); if (!mg.getShaderParameter(o, mg.COMPILE_STATUS)) throw new Error(mg.getShaderInfoLog(o)); return o; };
      var mp = mg.createProgram();
      mg.attachShader(mp, msh(mg.VERTEX_SHADER, [
        "attribute vec4 seed;",                       // x position, phase, depth, size
        "uniform float uTime, uPx;",
        "varying float vDepth, vAlpha;",
        "float hash(float n){ return fract(sin(n * 91.345) * 47453.5453); }",
        "void main(){",
        "  float depth = seed.z;",
        "  float clock = seed.y + uTime * mix(0.30, 0.46, depth);",              // one life lasts about 2.2 to 3.3 seconds
        "  float life = fract(clock), born = floor(clock);",
        "  float rx = hash(seed.x * 13.7 + born), ry = hash(seed.w * 29.1 + born * 1.7);",   // a new spot each life
        "  float drift = life * mix(0.05, 0.11, depth);",                        // slow: under 25px of travel in a whole life
        "  float sway = sin(uTime * 0.6 + seed.y * 40.0) * 0.012;",
        "  gl_Position = vec4((rx * 2.0 - 1.0) * 0.42 + sway, mix(-0.28, 0.34, ry) + drift, 0.0, 1.0);",
        "  gl_PointSize = uPx * mix(0.035, 0.13, seed.w * seed.w) * mix(0.5, 1.0, depth);",   // mostly small, a few large
        "  vDepth = depth;",
        "  vAlpha = smoothstep(0.0, 0.35, life) * (1.0 - smoothstep(0.5, 1.0, life));",       // eases in and out, no popping
        "}"].join("\n")));
      mg.attachShader(mp, msh(mg.FRAGMENT_SHADER, [
        "precision mediump float;",
        "uniform vec3 uTint;",
        "varying float vDepth, vAlpha;",
        "void main(){",
        "  float d = length(gl_PointCoord - 0.5) * 2.0;",
        "  float core = 1.0 - smoothstep(0.04, 0.26, d);",                     // small soft centre
        "  float halo = pow(max(0.0, 1.0 - d), 1.8);",                         // wide falloff, no hard edge
        "  vec3 far = uTint * 0.9, near = mix(uTint, vec3(1.0, 0.97, 0.86), 0.6);",
        "  vec3 col = mix(far, near, vDepth);",
        "  float lum = (core * 0.9 + halo * 0.7) * vAlpha * mix(0.6, 1.0, vDepth);",
        "  lum = 1.0 - exp(-lum * 1.4);",                                      // gentle highlight rolloff instead of clipping
        "  gl_FragColor = vec4(col * lum, lum);",
        "}"].join("\n")));
      mg.linkProgram(mp); mg.useProgram(mp);
      var seeds = new Float32Array(COUNT * 4); for (var i = 0; i < seeds.length; i++) seeds[i] = Math.random();
      mg.bindBuffer(mg.ARRAY_BUFFER, mg.createBuffer()); mg.bufferData(mg.ARRAY_BUFFER, seeds, mg.STATIC_DRAW);
      var sl = mg.getAttribLocation(mp, "seed"); mg.enableVertexAttribArray(sl); mg.vertexAttribPointer(sl, 4, mg.FLOAT, false, 0, 0);
      mg.uniform1f(mg.getUniformLocation(mp, "uPx"), motes.height);
      mg.uniform3f(mg.getUniformLocation(mp, "uTint"), tint[0], tint[1], tint[2]);
      mTime = mg.getUniformLocation(mp, "uTime");
      mg.enable(mg.BLEND); mg.blendFunc(mg.ONE, mg.ONE);                       // additive: overlapping motes bloom together
    } catch (e) { mg = null; motes.remove(); }
    function drawMotes(dt, t) {
      if (!mg) return;
      mg.viewport(0, 0, motes.width, motes.height); mg.clearColor(0, 0, 0, 0); mg.clear(mg.COLOR_BUFFER_BIT);
      mg.uniform1f(mTime, t); mg.drawArrays(mg.POINTS, 0, COUNT);
    }
    var raf = 0, last = 0, dead = false, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now; var t = now / 1000;
      if (gl) { gl.viewport(0, 0, rays.width, rays.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uTime, still ? 3.0 : t); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      drawMotes(dt, still ? 3.0 : t);
      raf = (!still && isActive()) ? requestAnimationFrame(frame) : 0;   // stops when no longer shown
    }
    // destroy(), for a host that mounts and unmounts a glow (the RewardCard component): stop the loop, take both canvases out of the pile
    // and give their WebGL contexts back now. Waiting for garbage collection is not enough: Chrome keeps about 16 contexts alive and,
    // past that, drops the oldest, which can be another component's.
    return { start: function () { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } },
             destroy: function () {
               dead = true; cancelAnimationFrame(raf); raf = 0; rays.remove(); motes.remove();
               [gl, mg].forEach(function (c) { var x = c && c.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); });
             } };
  }
