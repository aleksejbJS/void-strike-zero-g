"""Small working details of the field outfit, attached to existing equipment slots."""
from forms import box, line, oval


def pouch():
    slot,b = '04 • Waist','Hips'
    for x in (-.241,.015):
        line(slot,b,'edge',[(x,-.556,2.035),(x-.016,-.56,2.168),(x-.026,-.538,2.304)],.009,6)
    box(slot,b,'leather',(-.117,-.588,2.208),(.095,.041,.191),.014,-.13)
    box(slot,b,'gold',(-.121,-.609,2.202),(.108,.029,.08),.012,-.13)
    box(slot,b,'trim',(-.121,-.628,2.202),(.075,.013,.049),.005,-.13)
    oval(slot,b,'gold',(-.109,-.621,2.147),(.016,.01,.016),n=10)
    line(slot,b,'edge',[(-.296,-.571,2.202),(-.156,-.586,2.181),(.045,-.575,2.153)],.007,6)


def shoes(side,s,y):
    slot = '06 • Boots'
    b = 'Foot.'+side
    line(slot,b,'trim',[(.326,y-.167,.13),(.31,y-.15,.205),(.278,y-.092,.26),
                        (.279,y,.279),(.283,y+.092,.26),(.31,y+.15,.205),(.326,y+.167,.13)],.01,6)
    line(slot,b,'edge',[(.34,y+s*.167,.144),(.318,y+s*.143,.212),
                        (.288,y+s*.089,.256)],.006,6)
    line(slot,b,'leather',[(-.152,y+s*.118,.15),(-.083,y+s*.176,.227),
                          (.017,y+s*.175,.245),(.11,y+s*.163,.181),(.134,y+s*.183,.145)],.019,7)
    cuff = 'Cuff.'+side
    for i in range(3):
        z = .297+i*.07
        x = .131-i*.012
        oval(slot,cuff,'gold',(x,y+s*.152,z),(.024,.014,.025),n=10)
        oval(slot,cuff,'trim',(x,y+s*.166,z),(.012,.008,.012),n=8)
        line(slot,cuff,'edge',[(x,y+s*.166,z),(.179,y+s*.106,z+.023),(.206,y,z+.046)],.012,6)
    line(slot,cuff,'edge',[(-.101,y+s*.157,.448),(-.102,y+s*.166,.366),
                           (-.087,y+s*.169,.291),(.021,y+s*.181,.237)],.009,6)
    thigh = 'Thigh.'+side
    t = '07 • Knee guards'
    for col,dy,w,h in [('gold',.256,.135,.11),('trim',.268,.096,.071)]:
        box(t,thigh,col,(.047,y+s*dy,1.743),(w,.022,h),.008)
    box(t,thigh,'brass',(.072,y+s*.283,1.743),(.046,.015,.014),.005)
    for dz in (-.039,.039):
        line(t,thigh,'edge',[(-.135,y+s*.21,1.74+dz),(.023,y+s*.255,1.74+dz),
                            (.156,y+s*.224,1.74+dz)],.005,6)


def gauntlet(side,s,x):
    slot = '10 • Gloves'
    b = 'Palm.'+side
    for col,offset,width in [('gold',.178,.167),('trim',.188,.141),('hide',.198,.115)]:
        box(slot,b,col,(x-.04,s*offset,.004),(width,.021,width*.805),.009,-.15)
    for i in range(3):
        oval(slot,b,'leather',(x+.051,s*.13,.051-i*.05),(.043,.029,.031),n=10)
    # The wrist binding rotates with the forearm, independent of the grip.
    from forms import loft
    for paint,start,end,r in [('leather',1.729,1.893,.148),('brass',1.721,1.745,.156),
                              ('edge',1.866,1.89,.151),('hide',1.777,1.826,.155)]:
        loft(slot,'Forearm.'+side,paint,[(a*s,.006,3.34,r,r*.97) for a in (start,end)],16,axis=1)
