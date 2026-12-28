export const vertexShader = `
#include <common>
#include <skinning_pars_vertex>
varying vec3 vN;
varying vec3 tint;
varying vec2 paintUV;
uniform float edge;
#ifdef FITTING
    varying vec3 rest;
#endif
#ifdef COMBAT
    attribute float rearWeight;
    varying float rear;
#endif
void main(){
    #ifdef COMBAT
        rear = rearWeight;
    #endif
    #ifdef FITTING
        rest = position;
    #endif
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    tint = vec3(1.);
    #ifdef USE_COLOR
        tint = color.rgb;
    #endif
    paintUV = uv;
    vN = normalize(normalMatrix * objectNormal);
    vec4 p = modelViewMatrix * vec4(transformed,1.);
    gl_Position = projectionMatrix * (p + vec4(edge*vN,0.));
}`;

export const fragmentShader = `
varying vec3 vN;
varying vec3 tint;
varying vec2 paintUV;
uniform float edge;
uniform vec3 pigment;
uniform vec3 glow;
uniform float metal;
uniform sampler2D paintMap;
uniform bool painted;
uniform float gloss;
uniform float hair;
#ifdef COMBAT
    varying float rear;
    uniform bool wounded;
#endif
#ifdef FITTING
    uniform vec3 accent;
    uniform vec3 flash;
#endif
void main(){
    #ifdef COMBAT
        if (wounded && rear > .49) discard;
    #endif
    vec3 n = normalize(vN);
    float sun = dot(n,normalize(vec3(.64,.74,.51)));
    float wrap = smoothstep(-.44,.86,sun);
    float tone = .18+.67*wrap+.23*smoothstep(-.09,.025,sun)
                 +.14*smoothstep(.71,.79,sun);
    float shine = dot(n,normalize(vec3(.46,.51,1.)));
    float highlight = pow(max(0.,shine),35.)*(.068*gloss+metal*.37);
    float rim = pow(1.-clamp(n.z,0.,1.),3.25);
    float back = max(0.,dot(n,normalize(vec3(-1.,.51,0.))));
    vec3 albedo = painted ? texture2D(paintMap,paintUV).rgb : pigment;
    #ifdef FITTING
        albedo = customise(albedo);
    #endif
    vec3 c = albedo*mix(vec3(.65,.62,.76),vec3(1.13,1.,.90),wrap)*tone;
    c += vec3(1.,.73,.42)*highlight;
    c += vec3(1.,.80,.46)*metal*smoothstep(.982,.995,shine)*.59;
    c *= tint;
    c *= 1.-.58*rim;
    c += hair*vec3(.94,.49,.136)*pow(max(0.,dot(n,normalize(vec3(.39,.8,.68)))),27.)*.59;
    c += gloss*rim*back*back*vec3(.032,.93,1.3);
    c += gloss*rim*pow(max(0.,sun),3.)*vec3(.92,.47,.12);
    #ifdef HEAD_FINISH
        c = finishedGear(c, n, metal, tint, finishRoughness);
    #endif
    #ifdef FITTING
        if (accent.r + accent.b > .0) c = mix(c,accent*dot(c, vec3(.63,.78,.22)),.86);
        #ifdef OPTICS
            c = coatedLens(n) + .09*c;
        #endif
        c += flash;
    #endif
    gl_FragColor = vec4(edge>0. ? vec3(.009,.005,.009) : c+glow,1.);
    #ifdef SHIELD
        gl_FragColor.a = .24 + rim*.43 + .25*highlight;
    #endif
    #include <colorspace_fragment>
}`;

