// Foto di Dave in assets/photos/, elencate in content.json come "d1s3.jpg".
// Se per una tappa non c'è foto si usa l'illustrazione.
let byId = {};
export function setPhotos(list = []) {
  byId = Object.fromEntries(list.map(f => [f.replace(/\.[^.]+$/, ''), `./assets/photos/${f}`]));
}
export const photoFor = id => byId[id];
