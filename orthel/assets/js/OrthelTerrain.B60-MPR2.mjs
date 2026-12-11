import{t as e}from"./rolldown-runtime.Bi-D_2cA.mjs";import{M as t,o as n,q as r}from"./framer.C6AFNyNW.mjs";var i;function a(){return(a=e((()=>{r(),i=t({title:`Terrain Scan`,resolutionScale:`consistent`,fragment:`
float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = m * p;
        a *= 0.5;
    }
    return v;
}

float terrain(vec2 xz) {
    float h = fbm(xz * 0.22);
    // carve a soft valley through the centre so the camera has a corridor
    float valley = smoothstep(0.0, 4.5, abs(xz.x));
    return (h * h * 4.6) * (0.35 + 0.65 * valley) * u_height;
}

void main() {
    vec2 res = u_resolution;
    vec2 uv = (gl_FragCoord.xy * 2.0 - res) / res.y;

    float t = u_time * u_speed;
    vec3 ro = vec3(sin(t * 0.07) * 0.8, 3.4, t * 1.2);
    vec3 ta = ro + vec3(0.0, -1.05, 2.0);
    vec3 fw = normalize(ta - ro);
    vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
    vec3 up = cross(fw, rt);
    vec3 rd = normalize(uv.x * rt + uv.y * up + 1.6 * fw);

    // Heightfield march
    float d = 0.4;
    float prevD = d;
    bool hit = false;
    for (int i = 0; i < 160; i++) {
        vec3 p = ro + rd * d;
        float h = terrain(p.xz);
        if (p.y < h) { hit = true; break; }
        prevD = d;
        d += max(0.015, (p.y - h) * 0.4) + d * 0.002;
        if (d > 48.0) break;
    }

    vec3 bg = u_bg.rgb;
    vec3 col = bg;

    if (hit) {
        // Bisection refine
        float a = prevD;
        float b = d;
        for (int j = 0; j < 10; j++) {
            float m = 0.5 * (a + b);
            vec3 pm = ro + rd * m;
            if (pm.y < terrain(pm.xz)) b = m; else a = m;
        }
        d = b;
        vec3 p = ro + rd * d;
        float h = terrain(p.xz);

        // Contour lines (iso-height)
        float cv = h * u_density;
        float cw = fwidth(cv);
        float cdist = abs(fract(cv + 0.5) - 0.5);
        float contour = 1.0 - smoothstep(0.0, max(cw, 1e-4) * 1.1, cdist);

        // Survey grid
        vec2 g = p.xz * 0.5;
        vec2 gw = fwidth(g);
        vec2 gl = abs(fract(g - 0.5) - 0.5) / max(gw, 1e-4);
        float grid = 1.0 - clamp(min(gl.x, gl.y), 0.0, 1.0);

        // Scanning band sweeping forward
        float scanZ = ro.z + 2.0 + mod(u_time * u_scanSpeed * 5.0, 22.0);
        float sd = p.z - scanZ;
        float band = exp(-abs(sd) * 5.0);
        float trail = (sd < 0.0) ? exp(sd * 0.6) : 0.0;

        float fog = exp(-d * 0.075);
        float depthFade = smoothstep(36.0, 4.0, d);

        vec3 lineCol = u_line.rgb;
        vec3 acc = u_accent.rgb;

        vec3 c = bg + (lineCol - bg) * 0.02 * fog; // faint surface
        c = mix(c, lineCol, contour * 0.6 * u_line.a * fog);
        c = mix(c, lineCol, grid * 0.14 * fog);
        c = mix(c, acc, clamp(contour * (trail * 0.9 + band) + grid * band * 0.6, 0.0, 1.0) * fog);
        c += acc * band * 0.32 * fog;

        col = mix(bg, c, depthFade);
    }

    // Horizon haze + vignette
    float haze = exp(-abs(uv.y - 0.05) * 6.0) * 0.06;
    col += u_line.rgb * haze;
    float vig = 1.0 - 0.18 * dot(uv * vec2(0.5, 0.8), uv * vec2(0.5, 0.8));
    col *= vig;

    fragColor = vec4(col, 1.0);
}
`,propertyControls:{bg:{type:n.Color,title:`Background`,defaultValue:`#0D0E0D`},line:{type:n.Color,title:`Lines`,defaultValue:`#F2EFE8`},accent:{type:n.Color,title:`Scan`,defaultValue:`#B86B3C`},speed:{type:n.Number,title:`Fly Speed`,defaultValue:.35,min:0,max:2,step:.01},scanSpeed:{type:n.Number,title:`Scan Speed`,defaultValue:.5,min:0,max:2,step:.01},height:{type:n.Number,title:`Relief`,defaultValue:1,min:.2,max:2.5,step:.05},density:{type:n.Number,title:`Contours`,defaultValue:7,min:1,max:20,step:.5}}})})))()}export{a as n,i as t};