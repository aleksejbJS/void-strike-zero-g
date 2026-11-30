// The Pixi layer stack of a match. viewRoot holds everything drawn from the camera (backdrop,
// world, post effects) and is scaled so every window shows the same slice of the map; the ui
// layer (aim line) stays in window pixels.

import { Container, Graphics } from 'pixi.js';
import { RangeOverlay } from '../render/range/rangeOverlay';

export interface StageLayers {
    viewRoot: Container;
    world: Container;
    background: Graphics;
    decals: Container;
    zone: Graphics;
    platforms: Graphics;
    game: Container;
    /** F3: the bots' routes. */
    botPaths: Graphics;
    /** Scorch marks, above the platform art and below the fighters (see placeMarksLayer). */
    marks: Graphics;
    ui: Container;
    aimLine: Graphics;
    /** The test range's targets and readouts; null in other modes. */
    rangeOverlay: RangeOverlay | null;
}

export const createStageLayers = (stage: Container, testRange: boolean): StageLayers => {
    const viewRoot = new Container();
    stage.addChild(viewRoot);
    const world = new Container();
    viewRoot.addChild(world);
    const layers: StageLayers = {
        viewRoot, world,
        background: new Graphics(),
        decals: new Container(),
        zone: new Graphics(),
        platforms: new Graphics(),
        game: new Container(),
        botPaths: new Graphics(),
        marks: new Graphics(),
        ui: new Container(),
        aimLine: new Graphics(),
        rangeOverlay: null,
    };
    world.addChild(layers.background);
    world.addChild(layers.decals);
    world.addChild(layers.zone);
    world.addChild(layers.platforms);
    world.addChild(layers.game);
    world.addChild(layers.botPaths);
    if (testRange) layers.rangeOverlay = new RangeOverlay(world.addChild(new Container()));
    stage.addChild(layers.ui);
    layers.ui.addChild(layers.aimLine);
    return layers;
};

/** Puts the scorch marks right under the fighters, once the map look has added its own layers. */
export const placeMarksLayer = (layers: StageLayers): void => {
    layers.world.addChildAt(layers.marks, layers.world.getChildIndex(layers.game));
};

/** Empties the per-round layers before an offline round starts over. */
export const clearRoundLayers = (layers: StageLayers): void => {
    layers.decals.removeChildren().forEach(c => c.destroy({ children: true, context: true }));
    layers.game.removeChildren().forEach(c => c.destroy({ children: true, context: true }));
    layers.platforms.clear();
    layers.zone.clear();
    layers.marks.clear();
};
