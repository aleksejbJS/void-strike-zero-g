// Paint in the original mesh coordinates so stripes follow the skin during animation.
export const surface = `
uniform vec3 dye, legDye, marking;
uniform int pattern, panel;
uniform bool mixedScale, helmetOn;
varying vec3 rest;
#ifdef HEAD_FINISH
uniform float finishRoughness;
vec3 finishedGear(vec3 c, vec3 n, float alloy, vec3 contact, float rough) {
    // Warm sky reflection and dark lower bounce, constrained to polished edges.
    float polished = 1.-smoothstep(.26,.65,rough);
    float key = max(0.,dot(n,normalize(vec3(.33,.63,.74))));
    float grazing = 1.-clamp(n.z,0.,1.);
    float wear = smoothstep(.64,.83,key)*.058 + smoothstep(.953,.988,key)*.14;
    float band = abs(n.y-.32*n.x-.25);
    vec3 fill = vec3(.98,.56,.25)*wear + vec3(.034,.12,.135)*pow(grazing,2.);
    c *= mix(.78,1.02,smoothstep(-.4,.31,n.y));
    c += fill*polished*(.35+alloy)*contact;
    c += vec3(1.,.79,.42)*alloy*(1.-smoothstep(.012,.036,band))*.12*contact;
    if(rough<.2) {
        float streak = 1.-smoothstep(.012,.085,abs(n.x-.29*n.y-.19));
        c += vec3(.56,.74,.87)*(.19*streak+.18*smoothstep(.95,.992,key));
    }
    return c*(1.-.6*smoothstep(.52,.98,grazing));
}
#endif
#ifdef OPTICS
uniform float eyeLine;
vec3 coatedLens(vec3 n) {
    #ifdef ROBOT_LAMP
        vec2 point = vec2(abs(rest.z)-.224,rest.y-4.09);
        float radius = length(point*vec2(.92,1.43))/.188;
        #if ROBOT_LAMP == 2
            radius = length(vec2(rest.z,rest.y-4.17))/.215;
        #elif ROBOT_LAMP == 3
            radius = length(vec2(point.x,rest.y-4.13))/.159;
        #endif
        float focus = 1.-smoothstep(.18,1.04,radius);
        float bezel = 1.-smoothstep(.016,.052,abs(radius-.78));
        float edge = 1.-smoothstep(.72,1.06,radius);
        float glint = 1.-smoothstep(.009,.025,length(point-vec2(.044,.045)));
        float cells = .5+.5*cos(rest.z*281.)*cos((rest.y+rest.z*.34)*281.);
        float fade = 1.-smoothstep(.003,.013,fwidth(rest.z));
        vec3 lamp = dye*(.17+.28*edge+focus*1.12+.19*bezel+.36*cells*fade);
        #if ROBOT_LAMP == 2
            vec2 iris=vec2(rest.z,rest.y-4.17);
            float blades = .5+.5*cos(8.*atan(iris.y,iris.x)-radius*7.);
            return dye*(.11+.97*edge*(.55+.45*blades)+.51*focus)
                 + vec3(.23,.84,.92)*.26*bezel*edge;
        #else
            return lamp+mix(vec3(1.),dye,.86)*(.63*glint+.46*focus*focus);
        #endif
    #endif
    float h = rest.y-eyeLine;
    float horizon = smoothstep(-.012, .012, h+.02-.045*n.x);
    float sweep = abs(rest.x-.38*h-.28);
    float stripe = (1.-smoothstep(.018,.033,sweep)) + .58*(1.-smoothstep(.007,.012,abs(sweep-.063)));
    float light = .062+.78*exp(-abs(h+.064)*17.)+.076*(1.-horizon);
    #if OPTICS == 2
        light = .09+.78*exp(-abs(h+.036)*21.)+.28*pow(max(0.,n.z),4.);
    #endif
    vec3 glass = vec3(.005,.011,.021) + dye*light;
    float sky = smoothstep(.028,.044,h+.013*n.x);
    glass += (.1+.29*horizon)*stripe*mix(vec3(1.),dye,.51);
    glass += sky*(.025+.21*pow(max(n.z,0.),3.))*mix(vec3(1.),dye,.46);
    return glass + vec3(.18,.22,.28)*exp(-abs(h-.087)*75.);
}
#endif
float clothNoise(vec2 p) {
    vec2 grid = floor(p);
    vec2 f = smoothstep(vec2(0.),vec2(1.),fract(p));
    vec4 k = dot(grid,vec2(31.3,17.1))+vec4(0.,31.3,17.1,48.4);
    vec4 n = fract(sin(k)*1371.9);
    return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y);
}
vec3 customise(vec3 rgb) {
    #ifdef HELMET_HAIR
        // Keep the bound ponytail and the sideburns below the helmet rim.
        if (helmetOn && rest.y > 3.84) {
            #if HELMET_HAIR == 2
                if (rest.x > -.537) discard;
            #else
                discard;
            #endif
        }
    #endif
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
