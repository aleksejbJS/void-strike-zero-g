import { assetUrl } from '../../../assetUrl';

const read = (path: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load artwork ' + path));
    image.src = assetUrl('assets/maps/' + path + '.webp');
});

// Share image data across preview and match. GPU resources belong to each scene.
export const mapImages = <T>(folder: string, names: string[], assemble: (images: HTMLImageElement[]) => T) => {
    let ready: T | undefined;
    let pending: Promise<T | undefined> | undefined;
    const load = () => pending ??= Promise.all(names.map(name => read(folder + '/' + name)))
        .then(images => {
            ready = assemble(images);
            return ready;
        }).catch((error: unknown) => {
            pending = undefined;
            console.warn('Using original art for ' + folder, error);
            return undefined;
        });
    return { load, current: () => ready };
};
