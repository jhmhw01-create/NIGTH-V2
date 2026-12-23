import {codeNightPages,codeNightBehind} from '../src/data/codeNight.mjs';
import {wolhayaPages,wolhayaBehind} from '../src/data/wolhaya.mjs';
import {vlogEpisodes,expandVlog,vlogReaction} from '../src/react/photo-data.mjs';
import {jiwooFilmography,jiwooDramaOsts} from '../src/data/jiwooFilmography.mjs';
import {ihwanMusicalImages} from '../src/data/ihwanMusical.mjs';
import {woohyunNightOffImages} from '../src/data/woohyunNightOff.mjs';
function referencedImageDimensions(value,imageDimensions){
  const paths=new Set();
  const visit=item=>{
    if(typeof item==='string'){
      if(imageDimensions[item])paths.add(item);
      const thumb=item.replace('/full/','/thumbs/');
      if(thumb!==item&&imageDimensions[thumb])paths.add(thumb);
      return;
    }
    if(Array.isArray(item)){item.forEach(visit);return;}
    if(item&&typeof item==='object')Object.values(item).forEach(visit);
  };
  visit(value);
  return Object.fromEntries([...paths].map(path=>[path,imageDimensions[path]]));
}
export function routeData(route,{trees,navigation,catalog,photos,products,imageDimensions={},updates=[]}){
  const data={navigation:navigation[route]??null};
  if(route==='wolhaya.html')data.book=wolhayaPages;
  if(route==='wolhaya-behind.html')data.behind=wolhayaBehind;
  if(route==='code-night.html')data.book=codeNightPages;
  if(route==='code-night-behind.html')data.behind=codeNightBehind;
  if(route==='index.html')data.updates=updates;
  if(trees[route])data.nodes=trees[route];
  if(route==='archive.html')data.catalog=catalog;
  if(route==='store.html')data.products=products;
  if(route==='vlog.html')data.photos={vlogs:vlogEpisodes.map(expandVlog)};
  if(route==='night-originals.html')data.photos={originals:photos.originals,flowers:photos.flowers};
  if(route==='with-luna.html')data.photos={luna:photos.luna};
  if(route==='if-night.html')data.photos={gallery:photos.gallery};
  const personalImages=route==='jiwoo-acting.html'?[jiwooFilmography,Object.values(jiwooDramaOsts)]
    :route==='ihwan-musical.html'?ihwanMusicalImages
    :route==='woohyun-night-off.html'?woohyunNightOffImages
    :null;
  if(data.catalog||data.products||data.photos||personalImages){
    const source=data.catalog??data.products??(route==='vlog.html'?[data.photos,data.photos.vlogs.map(vlogReaction)]:data.photos)??personalImages;
    const referenced=referencedImageDimensions(source,imageDimensions);
    if(Object.keys(referenced).length)data.imageDimensions=referenced;
  }
  return data;
}
export function serializeRouteData(data){
  return JSON.stringify(data).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
}
