"""Fitted shells. Separate trim and construction for each flight and infantry design."""
from math import sin, cos, pi, tau
from forms import shape, oval, line
from gear_trim import stud
from flight_gear import flight
from field_gear import infantry


def helmet(f,k,style):
    pilot = f.name == 'human-female'
    paint = (dict(round='jade',box='hide',angular='red',dome='cream') if pilot else
             dict(round='red',box='sand',angular='slate',dome='petrol'))[style]
    square = style=='box' and not pilot
    cx = (f.brow+f.occiput)*.5
    rx = f.brow-cx
    top = f.crown+(.028 if style=='dome' else 0)
    rim = f.eye+.203
    power = .69 if square else 1
    def point(a,r,lift=0,dz=0):
        c,s = cos(a),sin(a)
        u = abs(c)**power * (-1 if c<0 else 1)
        v = abs(s)**power * (-1 if s<0 else 1)
        h = rim - .368*max(0,min(1,.32-.98*u))
        if pilot and u<-.72:
            h += .23*(-u-.72)/.28
        return (cx+rx*r*u,f.width*r*v,h+(top-h)*lift+dz)

    def shell(mat,rings):
        n = 36
        verts,faces = [],[]
        for i,ring in enumerate(rings):
            for j in range(n):
                verts.append(point(tau*j/n,*ring))
                if i:
                    a,b = i*n+j,i*n+(j+1)%n
                    faces.append((a-n,b-n,b,a))
        faces.extend([tuple(range(n)),tuple(range(len(verts)-n,len(verts)))])
        obj = shape(k,None,mat,verts,faces)
        for face in obj.data.polygons:
            if len(face.vertices)==n:
                face.use_smooth=False

    profile = [(1,0),(1,.27),(.94,.5),(.79,.73),(.58,.88),(.33,.965),(.1,1)]
    if square:
        profile = [(1,0),(1,.48),(.93,.7),(.72,.93),(.44,1)]
    shell(paint,profile)
    if style=='round' or not pilot and style=='dome':
        for mat,h,r in [('trim',.068,.011),('gold',.087,.009)]:
            line(k,None,mat,[point(i*pi/20,1.008,0,h) for i in range(-20,21)],r,6)
        for s in (-1,1):
            for a in [.91,1.85,2.52]:
                stud(k,point(a*s,1.01,0,.129),.028)
    shell('trim',[(.963,0,-.045),(1.034,0,-.033),(1.035,0,.027)])
    shell('leather' if pilot and style=='box' else 'gold',
          [(1.038,0,-.013),(1.049,0,0),(1.042,0,.023)])
    for i in range(-4,4):
        oval(k,None,'gold',point(i*pi/4,1.052,0,.012),(.021,)*3,n=8)

    # Inlaid enamel stripe or raised rib following the curvature of the shell.
    if style=='round':
        # Copy the actual crown edges so stripes never sink into the dome.
        from math import asin
        for y in ([-.147,.147] if pilot else [-.078]):
            w = .094 if pilot else .153
            verts,faces=[],[]
            levels = profile[:-1]+[(.25,.98)]
            for i,(r,h) in enumerate(levels+levels[::-1]):
                for j in range(7):
                    a=asin((y+w*(j/3-1))/r)
                    a=a if i<len(levels) else pi-a
                    verts.append(point(a,r+.008,h,.012 if r==.25 else .004))
                    if i and j:
                        q=i*7+j
                        faces.append((q-8,q-7,q,q-1))
            shape(k,None,'ivory',verts,faces)
            for edge in [0,6]:
                line(k,None,'brass',verts[edge::7],.005,6)
    if pilot:
        # The hair tie behind the shell follows the stock ponytail.
        from gear_detail import casing
        casing(k,'brass',-.532,0,4.231,.209,.081)
        flight(k,style,point)
    else:
        infantry(k,style,point)
