// Paint in the original mesh coordinates so stripes follow the skin during animation.
export const surface = `
uniform vec3 dye, legDye, marking;
uniform int pattern, panel;
uniform bool mixedScale;
varying vec3 rest;
float clothNoise(vec2 p) {
    vec2 grid = floor(p);
    vec2 f = smoothstep(vec2(0.),vec2(1.),fract(p));
    vec4 k = dot(grid,vec2(31.3,17.1))+vec4(0.,31.3,17.1,48.4);
    vec4 n = fract(sin(k)*1371.9);
    return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y);
}
vec3 customise(vec3 rgb) {
    float lightness = dot(rgb,vec3(.32,.54,.14));
    vec3 color = mixedScale && rest.y<2.2 ? legDye : dye;
    float value = .29+1.23*sqrt(max(0.,lightness));
    if(color.r>=0.) rgb = mix(rgb,color*value,.92);
    if(pattern<=0 || panel==0) return rgb;
    bool arm = panel==2;
    if(arm && (abs(rest.z)<.62 || abs(rest.z)>1.21 || rest.y<2.5)) return rgb;
    vec2 p = arm ? vec2(rest.x,abs(rest.z)-.92) : vec2(rest.z+rest.x*.7,rest.y-2.85);
    float s = p.y+.53*p.x;
    float mask = 0.;
    vec3 paint = marking;
    if(pattern==1) mask = 1.-step(.116,abs(p.y));
    if(pattern==2) mask = 1.-step(.049,abs(abs(s)-.12));
    if(pattern==3){
        mask = 1.-step(.17,abs(p.y+.06));
        paint *= mix(.045,1.,step(.5,fract((p.x+p.y)*3.7)));
    }
    if(pattern==4){
        float n=clothNoise(p*5.)+.37*clothNoise(p*11.);
        mask=step(.51,n);
        paint *= mix(.18,1.,step(.74,n));
    }
    if(pattern==5) mask=step(0.,s);
    return mix(rgb,paint*value,.93*mask);
}
`;
