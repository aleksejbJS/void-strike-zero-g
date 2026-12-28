"""Layered natural keratin and dorsal fins anchored to the reptile skull."""
from math import sin,cos,tau
from forms import oval,line,shape,material


def root(t):
    return (-.059-.529*sin(t),0,4.024+.404*cos(t))


def scutes(k,t,mat):
    x,_,z=root(t)
    for s in (-1,1):
        oval(k,None,mat,(x,s*.164,z),(.118,.107,.099),-t,n=12)
        oval(k,None,'scute' if mat!='moss' else 'moss',
             (x+.023,s*.252,z-.033),(.089,.078,.069),-t,n=10)
        oval(k,None,'hornGold',(x+.041,s*.307,z-.006),(.046,.027,.02),-t,n=8)


def flame(k):
    for i in range(9):
        t = -.676+i*.306
        x,_,z=root(t)
        h = [.218,.37,.548,.575,.564,.492,.401,.308,.21][i]
        dx,dz = -h*sin(t+.62),h*cos(t+.62)
        scutes(k,t,'crimson')
        verts,faces=[],[]
        for j in range(10):
            u=j/9
            bend=.212*h*sin(u*3.14)
            for m in range(16):
                a=m*tau/16
                span=.126*(1-u**1.36)+.001
                d=bend+cos(a)*span
                verts.append((x+u*dx+cos(t+.62)*d,sin(a)*span*.84,z+u*dz+sin(t+.62)*d))
                if j:
                    q=j*16+m
                    v=j*16+(m+1)%16
                    faces.append((q-16,v-16,v,q))
        faces.extend([tuple(range(16)),tuple(range(144,160))])
        blade=shape(k,None,'quill',verts,faces).data
        for name in ['crimson','ember','hornGold']:
            blade.materials.append(material(name))
        for face in blade.polygons:
            i0=face.index%16
            side=min(i0,15-i0)
            face.material_index=3 if side==0 else 2 if side in (1,3) else 1 if side>5 else 0


def ram(k):
    for s in (-1,1):
        def arc(t):
            r=.461-.031*t
            return (-.17+r*cos(t+.807),s*(.316+.087*t),4.157+r*sin(t+.807),1.11-.143*t)
        oval(k,None,'moss',(.079,s*.31,4.392),(.207,.211,.149))
        path=[arc(.239*j) for j in range(22)]
        path.extend([(.207,s*.78,4.135,.268),(.271,s*.775,4.237,.015)])
        tube=line(k,None,'ochre',path,.17,16)
        tube.data.materials.append(material('ivory'))
        for poly in tube.data.polygons:
            if min(poly.vertices)//16>=51:
                poly.material_index=1
        for i in range(1,15):
            t=i*.311+.033*sin(i*1.6)
            line(k,None,'boneRing',[arc(t-.096),arc(t+.04)],.187,16)
            line(k,None,'ochre',[arc(t-.049),arc(t+.126),arc(t+.187)],.195,16)
            line(k,None,'edge',[arc(t-.049),arc(t-.018)],.199,16)
    for a in [-.617,-.228,.15]:
        scutes(k,a,'ochre')


def sail(k):
    ribs=[]
    for i in range(7):
        t=-.572+i*.359
        x,_,z=root(t)
        h=[.227,.556,.641,.599,.521,.42,.294][i]
        end=(x-h*sin(t+.523),0,z+h*cos(t+.523))
        ribs.append(((x,0,z),end))
        scutes(k,t,'moss')
    for (a,b),(c,d) in zip(ribs,ribs[1:]):
        for s in (-1,1):
            verts,faces=[],[]
            for i in range(11):
                u=i/10
                x,z=a[0]+u*(c[0]-a[0]),a[2]+u*(c[2]-a[2])
                dx,dz=b[0]+u*(d[0]-b[0])-x,b[2]+u*(d[2]-b[2])-z
                length=1-.213*sin(u*3.14159)**.57
                for j in range(5):
                    w=length*j/4
                    verts.append((x+w*dx,s*(.064-.061*w+.037*sin(u*3.14)*sin(w*3.14)),z+w*dz))
                    if i and j:
                        q=i*5+j
                        faces.append((q-6,q-1,q,q-5))
            web=shape(k,None,'reef',verts,faces)
            if web.data.polygons[4].normal.y*s<0:
                web.data.flip_normals()
            line(k,None,'amber',verts[4::5],.012,6)
            for j in [3,7]:
                line(k,None,'jade',verts[5*j:5*j+4],.006,6)
    for a,b in ribs:
        for s in (-1,1):
            line(k,None,'hornGold',[(a[0],.074*s,a[2]),((a[0]+b[0])/2,.047*s,(a[2]+b[2])/2,.72),
                                 (*b,.017)],.045,12)


def dragon(k):
    for s in (-1,1):
        for i in range(3):
            x,z=-.439-.042*i,4.24-i*.159
            oval(k,None,'basalt',(x,s*.36,z),(.121,.112,.104))
            line(k,None,'ivory',[(x,s*.368,z),(x-.132,s*.407,z+.016,.69),
                          (x-.304+.056*i,s*.462,z+.099-.051*i,.014)],.081)
        for i in range(4):
            t=i*.156
            x,y,z=.113-t,s*(.255+.38*t),4.354+t*.703
            section=line(k,None,'basalt',[(x,y,z),(x-.11,y+s*.066,z+.099,1.16),
                              (x-.28,y+s*.123,z+.237,.26)],.158-i*.016,8)
            for face in section.data.polygons:
                face.use_smooth=False
            line(k,None,'boneRing',[(x-.174,y+s*.085,z+.131),
                                   (x-.213,y+s*.096,z+.171,.8)],.146-i*.014,9)
            line(k,None,'basalt',[(x-.075,y+s*.06,z+.058),(x-.181,y+s*.073,z+.21,.76),
                                   (x-.318,y+s*.096,z+.3,.01)],.096-i*.01,7)
            line(k,None,'ochre',[(x-.042,y+s*.144,z+.02),(x-.16,y+s*.173,z+.116,.59),
                              (x-.219,y+s*.157,z+.186,.015)],.038)
        line(k,None,'ivory',[(-.515,s*.51,4.81),(-.722,s*.591,4.983,.865),
                            (-1.023,s*.617,5.026,.012)],.1,12)
    line(k,None,'ivory',[(.56,0,4.013),(.701,0,4.162,.625),(.715,0,4.312,.024)],.091)
    for t in [-.63,-.31,0]:
        scutes(k,t,'ochre')


def toxic(f,k,choice):
    dict(round=flame,box=ram,dome=sail,angular=dragon)[choice](k)
