"""Continuous cheek and jaw profiles, fitted eye patches and expressive brow arcs."""
from math import sin,cos,tau,pi
from forms import SIDES, loft, line, oval, shape
from complexion import paint_face
from paint import unwrap
from mane import hair
from gaze import iris, fit

FACE = '01 • Portrait'
BONE = 'Head'
# Height, profile center, depth, width and cross-section exponent.
RINGS = [
    (3.568,.307,.145,.154,.51),(3.583,.253,.241,.205,.48),
    (3.611,.187,.326,.26,.51),(3.655,.129,.39,.295,.58),
    (3.696,.094,.414,.324,.64),(3.729,.082,.424,.331,.66),
    (3.765,.074,.434,.337,.7),(3.819,.068,.431,.353,.74),
    (3.865,.051,.424,.36,.78),(3.91,.039,.423,.389,.79),
    (3.946,.027,.421,.397,.8),(3.983,.023,.398,.382,.8),
    (4.033,.013,.394,.377,.81),(4.067,.012,.417,.381,.81),
    (4.102,.015,.43,.392,.8),(4.15,.016,.421,.398,.78),
    (4.233,.006,.42,.4,.79),(4.316,-.019,.42,.395,.87),
    (4.419,-.027,.362,.329,.93),(4.53,-.043,.236,.214,1),
    (4.582,-.058,.107,.099,1)]


def surface(angle,z,offset=0):
    for low,high in zip(RINGS,RINGS[1:]):
        if low[0]<=z<=high[0]:
            blend = (z-low[0])/(high[0]-low[0])
            c,d,w,p = [a+(b-a)*blend for a,b in zip(low[1:],high[1:])]
            def power(f):
                return abs(f)**p*(-1 if f<0 else 1)
            return c+(d+offset)*power(cos(angle)),(w+offset)*power(sin(angle)),z
    raise ValueError(f'Outside portrait at {z}')


def skull():
    paint_face()
    n = 72
    verts,faces,uvs = [],[],[]
    for i,(z,*_) in enumerate(RINGS):
        for j in range(n+1):
            verts.append(surface(j*tau/n-pi,z))
            uvs.append((j/n,(z-3.55)/1.08))
            k = i*(n+1)+j
            if i and j:
                faces.append((k-n-2,k-n-1,k,k-1))
    faces.extend((tuple(reversed(range(n))),tuple(range(len(verts)-n-1,len(verts)-1))))
    obj = shape(FACE,BONE,'visage',verts,faces)
    unwrap(obj,lambda v:uvs[v.index])


def ear(s):
    oval(FACE,BONE,'skin',(-.049,s*.378,3.957),(.119,.067,.149),-.39)
    oval(FACE,BONE,'flush',(-.059,s*.428,3.962),(.084,.018,.099),-.36)
    def draw(key,thick,p):
        line(FACE,BONE,key,[(x,s*y,z,r) for x,y,z,r in p],thick)
    draw('umber',.017,[(.016,.442,3.965,.11),(-.052,.452,4.034,.9),(-.105,.451,4.013,1),
                       (-.113,.448,3.955,.86),(-.071,.449,3.89,.1)])
    draw('skin',.025,[(-.089,.451,3.986,.25),(-.04,.454,3.968,.83),
                      (-.008,.445,3.915,1),(.016,.407,3.926,.74)])


def head():
    skull()
    iris()
    lip = []
    for i in range(-14,15):
        a = i*.039
        z = 3.754-.013*(abs(a)/.47)**3+.002*cos(a*7)
        lip.append((*surface(a,z,.0018),min(1,(15-abs(i))*.26)))
    line(FACE,BONE,'umber',lip,.0065,6)
    loft(FACE,BONE,'skin',[(3.864,.457,0,.035,.057),(3.878,.473,0,.064,.092),
        (3.889,.484,0,.071,.094),(3.898,.49,0,.078,.078),(3.915,.481,0,.072,.061),
        (3.94,.459,0,.069,.056),(3.99,.422,0,.058,.052),(4.051,.395,0,.061,.052),
        (4.115,.384,0,.046,.071)],24,power=.72)
    for _,s in SIDES:
        oval(FACE,BONE,'lip',(.501,s*.076,3.885),(.026,.023,.009),-.16)
        fit(s,surface)
        ear(s)
    hair()
