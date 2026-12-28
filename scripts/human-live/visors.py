"""Form a curved lens and its metal frame over each fighter's eye line."""
from math import sin, cos, pi
from mathutils import Matrix, Vector
from forms import shape, box, line, oval, loft
from gear_detail import disc
from gear_trim import stud,rim,seam


def visor(f, k, style):
    beast, cat = f.name == 'toxic', f.name == 'cat'
    scale = 1.22 if beast or cat else 1
    z = f.eye
    width = f.span+.033
    x0 = f.temple+.028
    power = .87 if beast else .77
    def point(a,h,offset=0):
        c,s = cos(a),sin(a)
        return (x0 + (f.lens-x0+offset)*abs(c)**power,
                (width+offset)*abs(s)**power*(-1 if s<0 else 1),z+h)

    def film(mat, start, end, lower, upper, depth, count=20, bevel=0):
        verts, faces = [],[]
        for i in range(count+1):
            t = i/count
            a = start + (end-start)*t
            cut = bevel*max(0,1-min(t,1-t)*6)**2
            lo,hi = lower+cut,upper-cut
            for d,h in [(-.022,lo),(-.003,lo),(0,lo+.005),(0,hi-.005),(-.003,hi),(-.022,hi)]:
                verts.append(point(a,h,depth+d))
            if i:
                for j in range(6):
                    a1,b1 = 6*i+j,6*i+(j+1)%6
                    faces.append((a1-6,b1-6,b1,a1))
        faces += [tuple(range(6)),tuple(range(len(verts)-6,len(verts)))]
        shape(k,None,mat,verts,faces)

    for s in (-1,1):
        if beast:
            # A horn clasp and leather temple instead of a human earpiece.
            for j in range(3):
                line(k,None,'ivory',[(x0+.142*j,s*width,z+.036), (x0+.132*j-.103,s*(width+.04),z+.139,.07)],.039)
            disc(k,'ochre',x0,width+.046,z,.081,.043,s,10)
            disc(k,'moss',x0,width+.077,z,.044,.023,s,10)
            rim(k,'hornGold',(x0,s*(width+.077),z),.056,.009)
            continue
        if cat:
            # Swept outer corners behind the lens.
            line(k,None,'gold',[(x0+.191,s*width,z),(x0-.076,s*(width+.023),z+.081),
                (x0-.246,s*(width+.079),z+.183,.014)],.047)
        # Standalone goggles clip over the ear. Helmet hinges cover the smaller clips.
        box(k,None,'iron',(x0+.025,s*width,z),(.235,.052,.109),.022)
        disc(k,'brass',x0,width+.035,z,.073,.043,s,12)
        disc(k,'steel',x0,width+.059,z,.046,.023,s,12)
        rim(k,'gold',(x0,(width+.058)*s,z),.061,.007,n=16)
        stud(k,(x0+.118,(width+.035)*s,z),.021)
        box(k,None,'glint',(x0,(width+.073)*s,z),(.049,.01,.011),.004,.27)
    if style=='eyes':
        for s in (-1,1):
            yaw = (.674 if cat else .59)*s
            x,y,_ = point(.427*s,0,-.041)
            at = Matrix.Translation(Vector((x,y,z))) @ Matrix.Rotation(yaw,4,'Z')
            r = (.153 if cat else .174)*scale
            for key,dx,rad,length in [('iron',-.025,1,.125),('gold',.045,.944,.045),
                                     ('glass',.076,.823,.029),('lens',.092,.667,.027)]:
                obj=loft(k,None,key,[(dx-length*.5,0,0,r*rad,r*rad),
                             (dx+length*.2,0,0,r*rad,r*rad),
                             (dx+length*.5,0,0,r*rad*.881,r*rad*.881)],20,axis=0)
                obj.data.transform(at)
            rim(k,'brass',(.098,0,0),r*.744,.012,0).data.transform(at)
            oval(k,None,'lens',(.099,0,0),(.036,r*.644,r*.644),n=20).data.transform(at)
            for dx,dy,dz,rad in [(.13,.031*s,.05,.021),(.127,.065*s,.021,.01)]:
                oval(k,None,'diode',at@Vector((dx,dy,dz)),(.018,rad,rad),n=10)
            line(k,None,'leather',[point(s*a,0,-.013) for a in [.56,1,1.3,1.55]],.054)
            seam(k,[point(s*a,.022,.035) for a in [.64,.83,1,1.18,1.38,1.52]])
        line(k,None,'iron',[point(a,0,-.026) for a in [-.48,-.17,0,.17,.48]],.048)
        line(k,None,'gold',[point(a,.028,.002) for a in [-.391,-.167,0,.167,.391]],.02)
        return

    lo,hi = dict(strip=(-.102,.106),glass=(-.211,.159),
                 slit=(-.057,.059),t=(-.079,.102))[style]
    lo,hi = lo*scale,hi*scale
    if f.name=='cat' and style=='glass':
        hi = .164
    for mat,edge,depth,span in [('iron',.041,0,1.519),('ochre' if beast else 'gold' if cat else 'brass',.027,.011,1.432),
                                 ('glass',.008,.021,1.37),('lens',0,.028,1.329)]:
        film(mat,-span,span,lo-edge,hi+edge,depth,32,.043)
    for level in [lo-.021,hi+.021]:
        line(k,None,'hornGold' if beast else 'gold',
             [point(i*.066,level,.019) for i in range(-19,20)],.009,6)
    for s in (-1,1):
        film('steel',s*1.204,s*1.42,lo-.012,hi+.012,.044,6,.019)
        film('brass',s*1.226,s*1.277,lo-.006,hi+.006,.052,4,.012)
        for level in [lo*.57,hi*.57]:
            stud(k,point(s*1.339,level,.057),.016)
        for i in range(3):
            a=s*(1.134-i*.069)
            line(k,None,'diode',[point(a,lo+.018,.035),point(a-.017*s,lo+.033,.036)],.005,6)
    if style=='t':
        # The central guard extends down over the nose.
        for mat,span,depth in [('iron',.264,.039),('brass',.22,.047),('glass',.195,.056),('lens',.115,.067)]:
            film(mat,-span,span,-.335*scale+depth*.51,lo+.035,depth,10)
        for s in (-1,1):
            line(k,None,'gold',[point(s*.187,h,.063) for h in [-.288*scale,-.186,lo]],.009,6)
    if style=='slit':
        film('iron',-1.28,1.28,lo-.005,-.033,.035)
        film('iron',-1.28,1.28,.032,hi+.005,.035)
    for s in [-1,1]:
        if style=='glass':
            for a,w in [(.61,.008),(.73,.015)]:
                line(k,None,'gleam',[point(s*(a+.19*t),lo+(hi-lo)*t,.037)
                                     for t in [.54,.66,.72,.87]],w,6)
        else:
            level = .006 if style=='slit' else hi*.535
            line(k,None,'diode',[point(s*a,level,.034) for a in [.12,.42,.71,1.03]],.008,6)
        for a in [1.32,1.42]:
            oval(k,None,'gold',point(s*a,0,.023),(.012,.017,.024),n=8)
