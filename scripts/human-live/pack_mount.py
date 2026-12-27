"""Chest-mounted runners and independent motion of a rigid tank assembly."""
from dataclasses import dataclass
from math import radians
from mathutils import Matrix, Vector
from forms import box


@dataclass(frozen=True)
class SlidingMount:
    scale: float
    setback: float
    start_lean: float
    end_lean: float
    travel: float
    pitch: float
    parent: str = 'Chest'
    guide_drop: float = .50
    custom_pivot: tuple | None = None

    @property
    def pivot(self):
        # Rotate about the valve caps, keeping the nozzles clear of the hips.
        return Vector(self.custom_pivot or (-.577*self.scale-self.setback,0,.24*self.scale))

    def joint(self,add,shoulder):
        top = self.pivot+Vector((0,0,shoulder))
        add('Pack',top,top-Vector((0,0,.64*self.scale)),self.parent)

    def runners(self,slot,shoulder):
        x = -.39*self.scale-self.setback
        # The plate slides through short guides below the swept head volume.
        top = shoulder-self.guide_drop
        length = .38
        pieces = [box(slot,self.parent,'iron',(x+.096,0,top-.08),(.248,.62,.14),.026)]
        for y in (-.155,.155):
            pieces.append(box(slot,self.parent,'steel',(x-.028,y,top-length/2),
                              (.12,.085,length),.018,.09))
            pieces.append(box(slot,self.parent,'brass',(x-.052,y,top+.04-length),
                              (.132,.106,.08),.016))
        for part in pieces:
            marker = part.data.attributes.new('MountGuide','BOOLEAN','FACE')
            for value in marker.data:
                value.value = True

    def pose(self,shoulder,rotation,lean):
        # Torso lean is already eased by the fighter's own motion curves.
        t = min(1,max(0,(lean-self.start_lean)/(self.end_lean-self.start_lean)))
        position = self.pivot-Vector((0,0,self.travel*t))
        return shoulder+rotation@position,rotation@Matrix.Rotation(radians(self.pitch*t),3,'Y')


HUMAN_MOUNT = SlidingMount(1,.065,14,76,.76,8)
