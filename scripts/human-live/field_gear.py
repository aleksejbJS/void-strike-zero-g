"""Frontline steel, segmented siege plates, rescue lamp and swept assault sallet."""
from math import pi,cos,sin
from forms import oval,box,line
from gear_detail import disc, panel, pivot, buckle, casing
from gear_trim import seam,rim,stud,piping,ring_studs
from forms import shape


def brim(k,p):
    rings=[(1,.044),(1.095,.015),(1.183,-.038),(1.192,-.064),(1.164,-.083),(.99,-.036)]
    verts,faces=[],[]
    for i in range(52):
        a=i*pi/26
        for j,(r,h) in enumerate(rings):
            verts.append(p(a,r+(r-1)*.34*cos(a),0,h))
            u=i*6+j
            v=i*6+(j+1)%6
            faces.append((u,v,(v+6)%312,(u+6)%312))
    from forms import material
    mesh=shape(k,None,'red',verts,faces).data
    for mat in ['gold','trim','ivory']:
        mesh.materials.append(material(mat))
    for face in mesh.polygons:
        i,j=divmod(face.index,6)
        if j==2:
            face.material_index=1
        elif j>=3:
            face.material_index=2
        elif i in (0,50,51):
            face.material_index=3


def infantry(k,style,p):
    if style=='round':
        brim(k,p)
        for s in (-1,1):
            box(k,None,'leather',(.063,s*.463,3.784),(.105,.066,.408),.018,-.22)
            for dx in [-.033,.033]:
                seam(k,[(.023+dx,s*.497,3.965),(.102+dx,s*.497,3.612)],pitch=.035,radius=.004)
            for z in [3.64,3.83]:
                buckle(k,s,.063+(3.784-z)*.22,.508,z)
            for t,mat,r in [(0,'trim',.21),(.064,'gold',.175),(.1,'brass',.127),(.123,'gold',.093)]:
                disc(k,mat,-.091,.478+t,4.016,r,.075,s,24)
            rim(k,'gold',(-.091,.634*s,4.016),.108,.011)
            ring_studs(k,s,-.091,.58,4.016,.15,6)
            pivot(k,s,-.089,.486,4.338,.042)
    elif style=='box':
        for i,mat in enumerate(['olive','canvasWrap','olive']):
            line(k,None,mat,[p(j*.09,1.026,0,.067+.064*i+.045*sin(j*.21+i*2))
                             for j in range(-21,22)],.059,10)
        for s in (-1,1):
            for path,y in [([(-.24,4.15),(.028,4.18),(.065,4.012),(.269,3.94),
                             (.258,3.68),(.196,3.665),(-.189,3.793)],.459),
                           ([(-.56,4.165),(-.219,4.268),(-.079,4.16),(-.233,3.91),(-.538,3.95)],.493)]:
                panel(k,'trim',path,y*s,.126)
                panel(k,'sand',path,(y+.045)*s,.098,bevel=.024)
                if s<0:
                    piping(k,path[1:-1],(y+.088)*s,'gold',.007)
            stud(k,(-.318,s*.587,4.038),.023)
            stud(k,(.209,s*.553,3.732),.021)
            panel(k,'sand',[(-.52,4.3),(-.444,4.498),(-.183,4.606),(.071,4.58),
                            (.14,4.376),(-.23,4.338)],s*.417,.111,bevel=.026)
            for i in range(3):
                box(k,None,'trim',(.045+i*.066,s*.556,3.86-i*.02),(.038,.023,.123),.008,.085)
                box(k,None,'brass',(-.196+i*.079,.478*s,4.491),(.075,.017,.138),.008,.32)
                box(k,None,'trim',(-.196+i*.079,.491*s,4.491),(.049,.019,.119),.008,.32)
            pivot(k,s,-.236,.586,4.12,.071)
            pivot(k,s,-.105,.553,3.88,.039)
            buckle(k,s,.104,.558,4.29)
            line(k,None,'sand',[p(s*j*.1,1.057,.54) for j in range(31)],.037)
    elif style=='dome':
        for s in (-1,1):
            path=[(-.294,4.161),(.01,4.228),(.079,3.872),(.019,3.761),(-.146,3.797),(-.26,3.899)]
            panel(k,'trim',path,.46*s,.119)
            panel(k,'hide',path,.507*s,.081)
            seam(k,[(x*.89,s*.551,3.987+(z-3.987)*.87) for x,z in path],pitch=.042)
            for a in [-1,1]:
                line(k,None,'edge',[(-.123,.554*s,3.957+a*.052),(-.018,.554*s,3.957-a*.052)],.013)
            pivot(k,s,-.026,.552,3.841,.037)
            for h in [.26,.39]:
                line(k,None,'trim',[p(s*(1.59+i*.104),1.014,h) for i in range(6)],.022)
            line(k,None,'gold',[p(s*i*.13,1.032,0,.085) for i in range(25)],.065)
            for a in [.75,1.42,2.4]:
                oval(k,None,'brass',p(s*a,1.14,0,.084),(.035,)*3,n=10)
        line(k,None,'gold',[(-.535,0,4.161),(-.417,0,4.52),(-.14,0,4.71),
                            (.14,0,4.711),(.395,0,4.525)],.061,12)
        for x,r,d,mat in [(.436,.191,.174,'trim'),(.526,.181,.085,'gold'),
                          (.567,.154,.032,'brass'),(.59,.133,.036,'sunlamp')]:
            casing(k,mat,x,0,4.444,r,d)
        rim(k,'gold',(.605,0,4.444),.15,.016,0)
        oval(k,None,'sunlamp',(.593,0,4.444),(.039,.133,.133),n=22)
        for a in [0,1]:
            line(k,None,'brass',[(.621+.036*cos(i*.314),a*.165*sin(i*.314),
                                 4.444+(1-a)*.165*sin(i*.314)) for i in range(-5,6)],.014)
    else:
        for i in range(2):
            for mat,r,h in [('trim',.031,.0),('slate',.042,.042),('petrolEdge',.006,.032)]:
                line(k,None,mat,[p(a*.1,1.015-.086*i+(.073 if mat=='petrolEdge' else 0),
                                     .22+.304*i+h) for a in range(-31,32)],r)
        crest=[(-.578,4.485),(-.41,4.694),(-.123,4.832),(.178,4.86),(.402,4.798),
               (.342,4.64),(.049,4.69),(-.24,4.632)]
        panel(k,'red',crest,0,.142,bevel=.023)
        for s in [-1,1]:
            piping(k,crest[:5],s*.06,'edge',.007)
            for i in range(14):
                t=i/14
                x=-.47+.842*t
                z=4.61+.221*sin(t*2.42)+.055*t
                line(k,None,'ruby',[(x,s*.072,z,.28),(x*.851,s*.072,z-.129)],.008,6)
        for s in (-1,1):
            panel(k,'slate',[(-.43,4.18),(.064,4.234),(.051,4.05),(.111,3.797),
                  (-.132,3.857),(-.292,3.967),(-.648,3.893)],s*.447,.11)
            pivot(k,s,-.021,.514,4.225,.083)
            stud(k,(-.312,s*.506,4.009),.032)
            stud(k,(.024,s*.506,3.931),.026)
            if s<0:
                piping(k,[(-.59,3.916),(-.292,3.98),(-.134,3.883),(.088,3.821)],s*.504,'brass')
        for mat,z,r in [('gold',.073,.092),('amberGlass',.068,.068),('trim',.16,.024)]:
            line(k,None,mat,[p(i*.091,1.078 if mat=='gold' else 1.14,0,z+.045*max(0,1-abs(i)/2))
                             for i in range(-12,13)],r)
