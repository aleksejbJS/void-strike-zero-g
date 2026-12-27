"""Enameled chest cover, bearing races and sliding waist of the service robot."""
from kit import SUIT,BELT,SIDES,PARTS,box,oval,trim,material,loft
from robot_panels import plate,fastener
from robot_paint import project_paint


def torso():
    bone = 'ChestLift'
    plate(SUIT,bone,'chassis',.292,2.994,.614,.905,.788,.067,.039)
    plate(SUIT,bone,'gunmetal',.307,2.994,.076,.93,.786,.077,.017)
    plate(SUIT,bone,'trim',.329,2.994,.053,.916,.779,.066,.013)
    plate(SUIT,bone,'breastplate',.367,2.994,.063,.87,.738,.058,.02)
    for _,s in SIDES:
        for z in (2.698,3.291):
            fastener(SUIT,bone,.368,.362*s,z,.037)
            oval(SUIT,bone,'brass',(-.235,.451*s,z),(.031,.017,.031),n=12)
        for key,d,r,l in [('trim',.455,.245,.053),('lacquer',.49,.222,.056),
                          ('brass',.516,.208,.032)]:
            trim(SUIT,bone,key,(0,d*s,3.146),1,r,l)
        box(SUIT,bone,'gunmetal',(-.005,.451*s,2.686),(.431,.015,.022),.005)
    for key,z,r,h in [('trim',3.399,.26,.043),('bearing',3.428,.235,.035),
                      ('iron',3.522,.194,.255),('gunmetal',3.57,.21,.03),
                      ('brass',3.603,.203,.016),('trim',3.65,.242,.062)]:
        trim(SUIT,'Neck',key,(0,0,z),2,r,h)
    box(BELT,'Hips','lacquer',(0,0,2.05),(.512,.799,.352),.086)
    box(BELT,'Hips','gunmetal',(.252,0,2.045),(.088,.349,.23),.038)
    box(BELT,'Hips','brass',(.295,0,2.045),(.034,.256,.14),.016)
    trim(BELT,'Piston','iron',(0,0,2.36),2,.229,.49)
    for i in range(4):
        trim(BELT,'Piston','bearing',(0,0,2.243+i*.079),2,.254,.041)


def arm(tag,s,sh):
    slot = 'Motors'
    upper,fore = 'Arm.'+tag,'Forearm.'+tag
    oval(slot,upper,'bearing',(0,s*.556,sh),(.239,.245,.244),n=24)
    for key,d,r,l in [('trim',.728,.2,.05),('brass',.75,.181,.031),
                      ('gunmetal',.785,.157,.075),('bearing',.957,.125,.331),
                      ('brass',.862,.135,.034),('trim',1.048,.128,.012),('trim',1.093,.138,.049),
                      ('bearing',1.128,.137,.036)]:
        trim(slot,upper,key,(0,s*d,sh),1,r,l)
    oval(slot,fore,'bearing',(0,s*1.263,sh),(.151,.15,.151),n=20)
    for key,d,r,l in [('trim',1.387,.18,.066),('bearing',1.409,.187,.041),
                      ('red',1.574,.178,.354),('brass',1.752,.188,.041),
                      ('trim',1.79,.16,.042),('bearing',1.825,.108,.323)]:
        trim(slot,fore,key,(0,s*d,sh),1,r,l)
    for d in (1.463,1.687):
        for x,z in ((.17,0),(-.17,0),(0,.17),(0,-.17)):
            oval(slot,fore,'brass',(x,s*d,sh+z),(.021,.021,.021),n=8)


def greave(calf,y,s):
    slot = 'Greaves'
    rings = [(.43,.177),(.454,.193),(.492,.191),(.881,.151),(.928,.147),(.954,.13)]
    loft(slot,calf,'lacquer',[(z,0,y,r,r*.984) for z,r in rings],24,power=.46)
    for z,r in [(.451,.193),(.924,.151)]:
        loft(slot,calf,'gunmetal',[(z+dz,0,y,r+.005,r) for dz in (-.016,.016)],24,power=.46)
    for z,r in [(.517,.185),(.854,.15)]:
        for x in (-.088,.088):
            oval(slot,calf,'trim',(x,y+s*r*.96,z),(.026,.015,.026),n=10)
            oval(slot,calf,'brass',(x,y+s*(r*.96+.009),z),(.017,.014,.017),n=10)


def metal_finish():
    # Keep the existing palm sockets and finger placement on the rifle.
    for obj in PARTS['10 • Gloves']:
        key = obj.data.materials[0].name
        if key in ('leather','hide','edge'):
            obj.data.materials[0] = material('gunmetal' if key=='leather' else 'ivory')
    for parts in PARTS.values():
        for obj in parts:
            key = obj.data.materials[0].name
            if key in ('bearing','gunmetal','lacquer') and not obj.data.uv_layers:
                project_paint(obj,None)
            # Blender joins UV layers by name. Keep one channel for the GLB renderer.
            if obj.data.uv_layers:
                obj.data.uv_layers.active.name = 'UVMap'
