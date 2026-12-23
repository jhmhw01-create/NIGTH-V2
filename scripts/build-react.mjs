import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {pageTree} from './page-tree.mjs';
import {renderCollections} from '../src/components/collections.mjs';
import {enhanceHead} from '../src/components/layout.mjs';
import {albumRoutes,stageRoutes,fanclubDetailRoutes,storyRoutes,playerRoutes,collectionRoutes,editorialRoutes,eventRoutes,visualRoutes,reactRoutes} from '../src/react/routes.mjs';
import {readPhotoEpisodes} from './photo-episodes.mjs';
import {readStoreProducts} from './store-products.mjs';
import {albumMarkup} from './album-markup.mjs';
import {archiveMarkup} from './archive-markup.mjs';
import {detailNavigation} from './detail-navigation.mjs';
import {routeData,serializeRouteData} from './route-data.mjs';
import {homeUpdates} from './home-updates.mjs';
import {readImageDimensions} from './image-dimensions.mjs';
import {normalizeSeasonGreetingsPage} from './season-greetings-normalization.mjs';
import {archiveFallback,buildSearchCatalog} from './search-catalog.mjs';
import {syncHubPage} from './hub-sync.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const normalizePage=page=>syncHubPage(normalizeSeasonGreetingsPage(page));
const readJson=async path=>JSON.parse(await readFile(path,'utf8'));
const readPage=async route=>normalizePage(await readJson(join(root,'src/pages',route.replace('.html','.json'))));
const styleVersion=async name=>createHash('sha256').update(await readFile(join(root,'public/assets/css',name))).digest('hex').slice(0,12);
export async function buildReactPages() {
  const temporary=join(root,'.react-build');
  await mkdir(temporary,{recursive:true});
  const photos=await readPhotoEpisodes(new URL('../',import.meta.url));
  const products=await readStoreProducts(new URL('../',import.meta.url));
  const imageDimensions=await readImageDimensions(join(root,'dist'));
  await writeFile(join(temporary,'photo-episodes.json'),JSON.stringify(photos));
  await writeFile(join(temporary,'store-products.json'),JSON.stringify(products));
  const routes=reactRoutes;
  const detailMap={};
  for(const route of routes){const page=await readPage(route);detailMap[route]=detailNavigation(page);}
  await writeFile(join(temporary,'detail-navigation.json'),JSON.stringify(detailMap));
  const collections={};
  for(const name of ['albums','notices','contentsEntries','memberships','galleryCards'])collections[name]=await readJson(join(root,'src/data',name+'.json'));
  const trees={};
  for(const route of routes.slice(1)) {
    if(route==='code-night.html'||route==='code-night-behind.html'||route==='wolhaya-behind.html'||route==='wolhaya.html'||route==='store.html'||route==='archive.html'||playerRoutes.includes(route)||collectionRoutes.includes(route))continue;
    const page=await readPage(route);
    trees[route]=pageTree(renderCollections(albumRoutes.includes(route)?albumMarkup(page):stageRoutes.includes(route)||fanclubDetailRoutes.includes(route)||storyRoutes.includes(route)||editorialRoutes.includes(route)||eventRoutes.includes(route)||visualRoutes.includes(route)?archiveMarkup(page):page.contentHtml,collections),imageDimensions);
  }
  await writeFile(join(temporary,'page-trees.json'),JSON.stringify(trees));
  const clientBuild=await build({entryPoints:[join(root,'src/react/client.jsx')],outfile:join(root,'dist/assets/js/react-site.js'),write:false,bundle:true,minify:true,jsx:'automatic',platform:'browser',format:'esm',target:['es2020'],define:{'process.env.NODE_ENV':'"production"'}});
  const clientBytes=clientBuild.outputFiles[0].contents;
  const clientFile='react-site.'+createHash('sha256').update(clientBytes).digest('hex').slice(0,16)+'.js';
  await writeFile(join(root,'dist/assets/js',clientFile),clientBytes);
  const serverFile=join(temporary,'home-server.mjs');
  await build({entryPoints:[join(root,'src/react/server.jsx')],outfile:serverFile,bundle:true,jsx:'automatic',platform:'node',format:'esm',packages:'external'});
  const {renderPage}=await import(pathToFileURL(serverFile).href);
  const pages={};
  const preliminaryMarkup={};
  const emptyCatalog={labels:{},records:[]};
  const pageDataFor=(route,catalog)=>routeData(route,{trees,navigation:detailMap,catalog,photos,products,imageDimensions,updates:homeUpdates(collections.notices)});
  for(const route of routes){
    const page=await readPage(route);
    pages[route]=page;
    const data=pageDataFor(route,emptyCatalog);
    preliminaryMarkup[route]=renderPage(route,data);
  }
  const catalog=buildSearchCatalog({
    routes,
    documents:Object.fromEntries(routes.map(route=>[route,{headHtml:pages[route].headHtml,markup:preliminaryMarkup[route]}])),
    albums:collections.albums,
    notices:collections.notices
  });
  const homeStyleVersion=await styleVersion('home-fashion.css');
  const discographyStyleVersion=await styleVersion('discography-fashion.css');
  const historyStyleVersion=await styleVersion('history-fashion.css');
  const galleryStyleVersion=await styleVersion('gallery-fashion.css');
  const contentsStyleVersion=await styleVersion('contents-fashion.css');
  const archiveStyleVersion=await styleVersion('archive-fashion.css');
  const noticeStyleVersion=await styleVersion('notice-fashion.css');
  const fanclubStyleVersion=await styleVersion('fanclub-fashion.css');
  const fanclubDetailStyleVersion=await styleVersion('fanclub-detail-fashion.css');
  const listenStyleVersion=await styleVersion('listen-fashion.css');
  const albumDetailStyleVersion=await styleVersion('album-detail-fashion.css');
  const subpageStyleVersion=await styleVersion('subpage-fashion.css');
  const stageStyleVersion=await styleVersion('stage-detail-fashion.css');
  const storeStyleVersion=await styleVersion('store-fashion.css');
  const actingStyleVersion=await styleVersion('jiwoo-acting.css');
  const musicalStyleVersion=await styleVersion('ihwan-musical.css');
  const nightOffStyleVersion=await styleVersion('woohyun-night-off.css');
  const cameraStyleVersion=await styleVersion('taehoon-camera.css');
  const stabilityStyleVersion=await styleVersion('site-stability.css');
  const indexRoutes=new Set(['index.html','discography.html','history.html','listen.html','gallery.html','contents.html','archive.html','notice.html','fanclub.html']);
  for(const route of routes) {
    const page=pages[route];
    const pageData=pageDataFor(route,catalog);
    const markup=route==='archive.html'?renderPage(route,pageData):preliminaryMarkup[route];
    const homeTheme=route==='index.html'?'<link rel="stylesheet" href="assets/css/home-fashion.css?v='+homeStyleVersion+'">':route==='discography.html'?'<link rel="stylesheet" href="assets/css/discography-fashion.css?v='+discographyStyleVersion+'">':route==='history.html'?'<link rel="stylesheet" href="assets/css/history-fashion.css?v='+historyStyleVersion+'">':route==='gallery.html'?'<link rel="stylesheet" href="assets/css/gallery-fashion.css?v='+galleryStyleVersion+'">':route==='contents.html'?'<link rel="stylesheet" href="assets/css/contents-fashion.css?v='+contentsStyleVersion+'">':route==='archive.html'?'<link rel="stylesheet" href="assets/css/archive-fashion.css?v='+archiveStyleVersion+'">':route==='notice.html'?'<link rel="stylesheet" href="assets/css/notice-fashion.css?v='+noticeStyleVersion+'">':route==='fanclub.html'?'<link rel="stylesheet" href="assets/css/fanclub-fashion.css?v='+fanclubStyleVersion+'">':'';
    const stageTheme=stageRoutes.includes(route)||eventRoutes.includes(route)?'<link rel="stylesheet" href="assets/css/stage-detail-fashion.css?v='+stageStyleVersion+'">':'';
    const subpageTheme=!indexRoutes.has(route)?'<link rel="stylesheet" href="assets/css/subpage-fashion.css?v='+subpageStyleVersion+'">':'';
    const listenTheme=route==='listen.html'?'<link rel="stylesheet" href="assets/css/listen-fashion.css?v='+listenStyleVersion+'">':'';
    const fanclubDetailTheme=fanclubDetailRoutes.includes(route)?'<link rel="stylesheet" href="assets/css/fanclub-detail-fashion.css?v='+fanclubDetailStyleVersion+'">':'';
    const albumDetailTheme=albumRoutes.includes(route)?'<link rel="stylesheet" href="assets/css/album-detail-fashion.css?v='+albumDetailStyleVersion+'">':'';
    const storeTheme=route==='store.html'?'<link rel="stylesheet" href="assets/css/store-fashion.css?v='+storeStyleVersion+'">':'';
    const actingTheme=route==='jiwoo-acting.html'?'<link rel="stylesheet" href="assets/css/jiwoo-acting.css?v='+actingStyleVersion+'">':'';
    const musicalTheme=route==='ihwan-musical.html'?'<link rel="stylesheet" href="assets/css/ihwan-musical.css?v='+musicalStyleVersion+'">':'';
    const nightOffTheme=route==='woohyun-night-off.html'?'<link rel="stylesheet" href="assets/css/woohyun-night-off.css?v='+nightOffStyleVersion+'">':'';
    const cameraTheme=route==='taehoon-camera-on-off.html'?'<link rel="stylesheet" href="assets/css/taehoon-camera.css?v='+cameraStyleVersion+'">':'';
    const fallback=route==='archive.html'?archiveFallback(catalog):playerRoutes.includes(route)||collectionRoutes.includes(route)?(page.contentHtml.match(/<noscript>[\s\S]*?<\/noscript>/)?.[0]||''):'';
    const body=page.beforeHeaderHtml+'<div id="night-react-root">'+markup+'</div>'+fallback+'<noscript><style>.reveal{opacity:1!important;transform:none!important}.nav-links{display:flex!important;flex-wrap:wrap}</style></noscript><script id="night-page-data" type="application/json">'+serializeRouteData(pageData)+'</script><script type="module" src="assets/js/'+clientFile+'"></script>';
    await writeFile(join(root,'dist',route),'<!DOCTYPE html>\n<html '+page.htmlAttributes+'><head>'+enhanceHead(page)+'<link rel="stylesheet" href="assets/css/detail-navigation.css"><link rel="stylesheet" href="assets/css/site-stability.css?v='+stabilityStyleVersion+'"><link rel="stylesheet" href="assets/css/discovery-guide.css"><link rel="stylesheet" href="assets/css/readability.css">'+homeTheme+subpageTheme+fanclubDetailTheme+listenTheme+albumDetailTheme+stageTheme+storeTheme+actingTheme+musicalTheme+nightOffTheme+cameraTheme+'</head><body '+page.bodyAttributes+(fanclubDetailRoutes.includes(route)?' data-night-fanclub-detail="true"':'')+(route==='listen.html'?' data-night-listen="true"':'')+(albumRoutes.includes(route)?' data-night-album-detail="true"':'')+(!indexRoutes.has(route)?' data-night-subpage="true"':'')+(stageRoutes.includes(route)||eventRoutes.includes(route)?' data-night-stage-detail="true"':'')+' data-night-surface="'+(route==='index.html'?'home':'information')+'">'+body+'</body></html>\n');
  }
  console.log(`All ${routes.length} routes pre-rendered with React; search catalog generated from current routes and albums.`);
}
