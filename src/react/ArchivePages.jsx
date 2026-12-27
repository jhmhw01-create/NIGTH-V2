import {catalogQuery} from './catalogQuery.mjs';
import {ArchiveHubTabs} from './ArchiveHubTabs.jsx';
import {V3MusicShelf,V3MusicQuickIndex} from './V3Music.jsx';
import {v3ProfileFor,V3ProfileTabs,V3PersonalHighlights,V3MemberSignature} from './V3Profile.jsx';
import {createElement,Fragment,useEffect,useRef,useState} from 'react';
import {medleyClassName} from './medley.mjs';
import {FeverVideo} from './FeverVideo.jsx';
import {NativeAudio} from './NativeAudio.jsx';
import {releaseOrder} from './release-order.mjs';
import {matchesContents,matchesNotice,matchesPhoto,matchesGalleryPhoto,nextPhotoIndex} from './filters.mjs';
import {GalleryLightbox} from './GalleryLightbox.jsx';
import {AlbumLightbox} from './AlbumLightbox.jsx';
import {albumRoutes,stageRoutes,fanclubDetailRoutes,storyRoutes,eventRoutes,visualRoutes} from './routes.mjs';
import {StageLightbox} from './StageLightbox.jsx';
import {CollectionPhotoDialog} from './CollectionPhotoDialog.jsx';
const classes=node => new Set((node.props?.className ?? '').split(/\s+/));
function descendants(node,predicate) {
  if (typeof node==='string') return [];
  return [...(predicate(node)?[node]:[]),...node.children.flatMap(child=>descendants(child,predicate))];
}
function nodeText(node) {return typeof node==='string' ? node : node.children.map(nodeText).join('');}
function trackAnchor(node){return node.props.id||descendants(node,n=>n.tag==='source')[0]?.props.src?.split('/').at(-1)?.replace(/\.[^.]+$/,'');}

export function YearFolder({label,count,preview,children,kind,unit="개",hidden=false}){
  return <details hidden={hidden} className="year-folder" name="night-years" onToggle={event=>{
    const folder=event.currentTarget;
    if(event.target!==folder)return;
    if(!folder.open)folder.querySelectorAll('audio').forEach(player=>{if(!player.paused)player.pause();});
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const linked=id&&folder.contains(document.getElementById(id));
    if(folder.open&&!linked&&folder.getBoundingClientRect().top<80)folder.scrollIntoView({block:'start'});
    if(!folder.open&&linked)window.history.replaceState(window.history.state,'',location.pathname+location.search);
  }}>
    <summary><strong>{label}</strong><span>{preview}</span><small>{count===undefined?kind:kind+' '+count+unit}</small></summary>
    {children}
  </details>;
}

const profileLabels={
  'IDENTITY':'그룹 소개','MUSIC & PERFORMANCE':'음악과 퍼포먼스','CURRENT LINE-UP':'멤버 프로필',
  'EVOLUTION':'멤버 구성의 변화','KEY MILESTONES':'주요 활동','NIGHT × LUNA':'공식 팬클럽','EXPLORE NIGHT':'관련 아카이브',
  'PHYSICAL PROFILE':'전신 사진과 신체 프로필','ABOUT':'멤버 소개','BEFORE NIGHT':'데뷔 전 이야기',
  'LEADER & PERSONALITY':'리더십과 성격','WITH NIGHT':'멤버들과의 관계','KEYWORDS':'세 가지 키워드',
  'DANCE & PERFORMANCE':'춤과 퍼포먼스','ON STAGE':'무대 위 모습','PERSONALITY':'성격',
  'VOICE & RAP':'보컬과 랩','CENTER & STAGE':'센터와 무대','PERSONALITY & BOUNDARIES':'성격과 가치관',
  'VOICE & MUSIC':'목소리와 음악','JOIN NIGHT':'합류 이야기','VOICE & STAGE':'보컬과 무대',
  'PERSONALITY & FANS':'성격과 팬 이야기','PLAY ON':'예능 활동','ACTING':'연기 활동','MUSICAL':'뮤지컬',
  'GRADUATION':'졸업','RADIO':'라디오','태훈의 카메라 ON-OFF':'개인 콘텐츠','오늘의 풍경':'솔로 싱글',
  'LUXURY BRAND AMBASSADOR':'브랜드 활동'
};

function profileSection(route,node){
  const group=route==='about-night.html';
  if(!group&&!/^member-(doha|woohyun|jiwoo|ihwan|taehoon)\.html$/.test(route))return;
  const cls=classes(node);
  if(cls.has('about-night-hero')||cls.has('member-profile-hero')||cls.has('member-switch-section'))return;
  const heading=descendants(node,n=>group?classes(n).has('section-kicker'):
    cls.has('member-about-section')||cls.has('member-highlights-section')?classes(n).has('section-label'):n.tag==='h2')[0];
  if(!heading)return;
  const title=nodeText(heading).trim();
  if(title==='GROUP PROFILE'||title==='CURRENT LINE-UP')return;
  return {title,label:profileLabels[title]||title};
}




function lunaGenerationRecord(node){
  const generation=descendants(node,n=>classes(n).has('luna-generation'))[0];
  const number=generation?nodeText(generation).match(/LUNA\s+(\d+)/)?.[1]:undefined;
  if(!number)return null;
  const image=descendants(node,n=>n.tag==='img')[0];
  const heading=descendants(node,n=>n.tag==='h3')[0];
  return {number,id:node.props.id||'luna-generation-'+number,title:heading?nodeText(heading):'LUNA '+number,src:image?.props.src,alt:image?.props.alt||'LUNA '+number};
}
function V3LunaGenerationIndex({records}){
  return <section className="v3-luna-index container" aria-labelledby="v3-luna-index-title">
    <header><div><span className="section-kicker">LUNA · ALL GENERATIONS</span><h2 id="v3-luna-index-title">Every orbit.</h2></div><p>기수를 선택하면 해당 멤버십 기록을 펼쳐볼 수 있어요.</p></header>
    <nav className="v3-luna-index-grid" aria-label="LUNA 멤버십 기수별 바로가기">{records.map(item=><a href={'#'+item.id} key={item.id}>
      {item.src&&<img src={item.src} alt={item.alt} loading="lazy" decoding="async"/>}
      <div><small>LUNA {item.number.padStart(2,'0')}</small><strong>{item.title}</strong></div>
    </a>)}</nav>
  </section>;
}
function CommunityHubHero({fanclub,description,quote,className}){
  return <section className={className+' community-hub-hero v3-community-hero'}><div className="container community-hub-grid">
    <div className="community-hub-copy reveal">
      <span className="v3-community-number">{fanclub?'02 / OFFICIAL FANCLUB':'01 / OFFICIAL UPDATES'}</span>
      <span className="section-kicker">{fanclub?'NIGHT · OFFICIAL FANCLUB':'NIGHT · OFFICIAL UPDATES'}</span>
      {fanclub?<h1 className="community-logo-heading"><img src="assets/images/branding/LUNA_OFFICIAL_LOGO_PRIMARY_TRANSPARENT.png" alt="LUNA — NIGHT OFFICIAL FANCLUB" width="1254" height="1254" decoding="async"/></h1>:<h1 className="section-title">Notice</h1>}
      <p className="v3-community-line">{fanclub?'UNDER THE SAME NIGHT.':'THE OFFICIAL RECORD.'}</p>
      <p className="section-desc">{description}</p>
      {fanclub&&<p className="quote">{quote}</p>}
      <nav className="community-hub-tabs" aria-label="공식 공지와 팬클럽 바로가기">
        <a href="notice.html" aria-current={!fanclub?'page':undefined}>NOTICE</a><a href="fanclub.html" aria-current={fanclub?'page':undefined}>FANCLUB</a>
      </nav>
      {fanclub?<nav className="community-hub-actions" aria-label="팬클럽 아카이브 바로가기">
        <a href="#membership">MEMBERSHIP</a><a href="#lightstick">MOONLIGHT</a><a href="#season-greetings">SEASON’S GREETINGS</a><a href="#with-luna-archive">WITH LUNA &amp; MORE</a>
      </nav>:<a className="community-hub-direct" href="#notice-archive">EXPLORE NOTICES</a>}
    </div>
    {fanclub?<article className="community-feature luna-feature reveal">
      <div className="v3-luna-edition-images">
        <a href="luna9.html" className="community-feature-image"><img src="assets/images/luna9/36.webp" alt="LUNA 9기 NIGHT FLIGHT 공식 멤버십 키트" loading="lazy" decoding="async"/><span>MEMBERSHIP KIT ↗</span></a>
        <a className="v3-luna-poster" href="notice.html#luna9-recruitment"><img src="assets/images/luna9/LUNA_9TH_NIGHT_FLIGHT_19_OFFICIAL_RECRUITMENT_POSTER.webp" alt="LUNA 9기 NIGHT FLIGHT 모집 포스터" width="1024" height="1536" loading="lazy" decoding="async"/><span>OFFICIAL POSTER ↗</span></a>
      </div>
      <div className="community-feature-copy">
        <span className="section-kicker">LATEST MEMBERSHIP · 2031.11.20</span>
        <h2>NIGHT FLIGHT</h2><p>Beyond the dawn, we fly together.</p>
        <nav className="community-hub-actions" aria-label="LUNA 9기 바로가기"><a href="luna9.html">MEMBERSHIP KIT</a><a href="notice.html#luna9-recruitment">RECRUITMENT NOTICE</a></nav>
      </div>
    </article>:<aside className="community-feature notice-feature reveal" aria-label="최신 공식 소식">
      <span className="section-kicker">LATEST UPDATES</span><h2 className="v3-notice-feature-title">Now announcing.</h2>
      <a className="community-update v3-notice-update" href="#luna9-recruitment"><img src="assets/images/luna9/LUNA_9TH_NIGHT_FLIGHT_19_OFFICIAL_RECRUITMENT_POSTER.webp" alt="LUNA 9기 공식 모집 포스터" width="1024" height="1536" loading="lazy" decoding="async"/><div><small>2031.11.20 · FANCLUB</small><strong>LUNA 9TH · NIGHT FLIGHT</strong><span>NIGHT 공식 팬클럽 LUNA 9기 모집 안내 →</span></div></a>
      <a className="community-update v3-notice-update" href="#fever-2031-release"><img src="assets/images/fever/008.webp" alt="FEVER 공식 앨범 이미지" width="1536" height="1024" loading="lazy" decoding="async"/><div><small>2031.05.19 · RELEASE</small><strong>FEVER</strong><span>FEVER 발매 및 타이틀곡 〈Bad Manners〉 공개 →</span></div></a>
    </aside>}
  </div></section>;
}

function ArchiveHubHero({route,title,description,className}){
  const page=route.replace('.html','');
  const history=page==='history',gallery=page==='gallery';
  const label=history?'NIGHT · OFFICIAL TIMELINE':gallery?'NIGHT · OFFICIAL VISUAL ARCHIVE':'NIGHT · OFFICIAL CONTENTS';
  const visuals=history?[
    {href:'debut-archive.html',src:'assets/images/visual-archive/group-reveal.webp',alt:'NIGHT 데뷔 당시 공식 그룹 공개 이미지',meta:'2022.11.15 · DEBUT',title:'AFTER MIDNIGHT'},
    {href:'fever-2031.html',src:'assets/images/fever/008.webp',alt:'NIGHT FEVER 공식 단체 이미지',meta:'2031.05.19 · ALBUM',title:'FEVER'},
    {href:'luna9.html',src:'assets/images/luna9/LUNA_9TH_NIGHT_FLIGHT_19_OFFICIAL_RECRUITMENT_POSTER.webp',alt:'LUNA 9기 NIGHT FLIGHT 포스터',meta:'2031.11.20 · FANCLUB',title:'LUNA 9TH · NIGHT FLIGHT'}
  ]:[
    {href:'night-originals.html',src:'assets/images/collections/originals/hotel-0.webp',alt:'NIGHT HOTEL 공식 자체 콘텐츠 오프닝',meta:'ORIGINAL CONTENT',title:'NIGHT ORIGINALS'},
    {href:'five-voices.html',src:'assets/images/five-voices/after-interview.webp',alt:'FIVE VOICES 공식 인터뷰 이미지',meta:'EDITORIAL · INTERVIEW',title:'FIVE VOICES'},
    {href:'documentary-2029.html',src:'assets/images/NIGHT_DOCUMENTARY/03-part1-five-together-off-stage.webp',alt:'MOMENTS OF THE NIGHT 무대 밖 다섯 멤버',meta:'DOCUMENTARY · 2029',title:'MOMENTS OF THE NIGHT'}
  ];
  return <section className={className+' archive-hub-hero v3-archive-hero'}><div className="container archive-hub-grid">
    <div className="archive-hub-copy reveal">
      <span className="v3-archive-number">{history?'01 / TIMELINE':gallery?'02 / VISUAL ARCHIVE':'03 / STORIES'}</span>
      <span className="section-kicker">{label}</span><h1 className="section-title">{title}</h1>
      <p className="v3-archive-line">{history?'EVERY MOMENT. ONE NIGHT.':gallery?'THE VISUAL RECORD.':'THE OTHER SIDE OF NIGHT.'}</p>
      <p className="section-desc">{description}</p>
      <ArchiveHubTabs current={page}/>
      {gallery&&<nav className="archive-hub-actions" aria-label="갤러리 영역 바로가기"><a href="#gallery-collections">COLLECTIONS</a><a href="#gallery-photos">PHOTO LIBRARY</a></nav>}
      {page==='contents'&&<a className="archive-hub-direct" href="#content-archive">EXPLORE THE ARCHIVE</a>}
      {history&&<nav className="archive-hub-actions" aria-label="활동 상세 아카이브"><a href="debut-archive.html">DEBUT ARCHIVE</a><a href="concert-archive.html">CONCERT ARCHIVE</a><a href="awards.html">AWARDS &amp; ACHIEVEMENTS</a><a href="press.html">PRESS ARCHIVE</a></nav>}
    </div>
    {gallery?<aside className="archive-hub-feature archive-visual-feature reveal" aria-label="공식 화보 바로가기">
      <span className="section-kicker">FEATURED PHOTOBOOKS</span><h2 className="v3-visual-title">In another light.</h2>
      <div className="archive-visual-pair">
        <article><a href="code-night.html"><img src="assets/images/code-night/ch01-08.webp" alt="CODE : NIGHT 공식 화보" width="1536" height="1024" loading="lazy" decoding="async"/><span>CODE : NIGHT</span></a><a className="v3-behind-link" href="code-night-behind.html">BEHIND ↗</a></article>
        <article><a href="wolhaya.html"><img src="assets/images/wolhaya/01.webp" alt="月下夜 공식 한복 화보" width="1800" height="1200" loading="lazy" decoding="async"/><span>月下夜 · 월하야</span></a><a className="v3-behind-link" href="wolhaya-behind.html">BEHIND ↗</a></article>
      </div>
      <p>원본 화보와 비하인드까지, NIGHT의 비주얼 기록.</p>
    </aside>:<aside className={'archive-hub-feature '+(history?'archive-timeline-feature':'archive-story-feature')+' reveal'} aria-label={history?'주요 활동 바로가기':'추천 콘텐츠 바로가기'}>
      <span className="section-kicker">{history?'FROM DEBUT TO TODAY':'EXPLORE THE STORIES'}</span><h2>{history?'2022 — 2031.':'Off the stage.'}</h2>
      <div className="v3-archive-feature-list">{visuals.map(item=><a href={item.href} key={item.href}><img src={item.src} alt={item.alt} loading="lazy" decoding="async"/><div><small>{item.meta}</small><strong>{item.title}</strong><span>OPEN ARCHIVE ↗</span></div></a>)}</div>
    </aside>}
  </div></section>;
}

function MusicHubHero({route,title,description,className}){
  const listen=route==='listen.html';
  return <section className={className+' music-hero'}><div className="container music-hero-grid">
    <div className="music-hero-copy reveal">
      <p className="v3-music-kicker">{listen?'02 / TITLE TRACKS':'01 / RELEASE ARCHIVE'}</p>
      <span className="section-kicker">{listen?'NIGHT · TITLE TRACK ARCHIVE':'NIGHT · OFFICIAL MUSIC ARCHIVE'}</span>
      <h1 className="section-title">{title}</h1><p className="v3-music-line">{listen?'THE SOUND OF EVERY NIGHT.':'EVERY ERA. ONE NIGHT.'}</p><p className="section-desc">{description}</p>
      <nav className="music-page-tabs" aria-label="MUSIC 바로가기">
        <a href="discography.html" aria-current={!listen?'page':undefined}>DISCOGRAPHY</a>
        <a href="listen.html" aria-current={listen?'page':undefined}>LISTEN</a>
        <a href="era-archive.html">ERA TIMELINE</a>
      </nav>
    </div>
    <article className="music-feature reveal" aria-labelledby={listen?'latest-track-title':'latest-album-title'}>
      {listen?<a className="music-feature-image" href="fever-2031.html#music-video" aria-label="BAD MANNERS 뮤직비디오"><img src="assets/images/fever/097.webp" alt="BAD MANNERS 뮤직비디오 스틸컷" width="1600" height="669" loading="lazy" decoding="async"/></a>:<a className="music-feature-image" href="fever-2031.html" aria-label="FEVER 앨범 아카이브"><img src="assets/images/fever/008.webp" alt="NIGHT FEVER HIGH CLASS 단체 콘셉트 포토" width="1536" height="1024" loading="lazy" decoding="async"/></a>}
      <div className="music-feature-copy">
        <span className="section-kicker">{listen?'FEATURED TITLE TRACK · 2031.05.19':'FEATURED ALBUM · 2031.05.19'}</span>
        <h2 id={listen?'latest-track-title':'latest-album-title'}>{listen?'BAD MANNERS':'FEVER'}</h2>
        <p>{listen?'FEVER · THE HOTEL SOUNDTRACK':'THE HOTEL SOUNDTRACK · BAD MANNERS · 8 TRACKS'}</p>
        {listen?<nav className="music-feature-actions listen-jump-nav" aria-label="최신 음원 바로가기"><a href="#bad-manners">LISTEN TO BAD MANNERS</a><a href="fever-2031.html#music-video">WATCH MV</a></nav>:<nav className="music-feature-actions" aria-label="FEVER 앨범 바로가기"><a href="fever-2031.html">ALBUM ARCHIVE</a><a href="listen.html#bad-manners">LISTEN</a><a href="fever-2031.html#highlight-medley">HIGHLIGHT MEDLEY</a></nav>}
      </div>
    </article>
  </div></section>;
}
function MusicHubIndexHeading({listen=false}){
  return <div className="music-index-heading"><div><span className="section-kicker">{listen?'19 TITLE TRACKS · NIGHT':'EVERY ERA · NIGHT'}</span><h2>{listen?'Listen by year.':'Releases by year.'}</h2></div><p>{listen?'연도를 펼쳐 타이틀곡을 선택하면 공식 음원을 바로 들을 수 있어요.':'연도를 펼치면 해당 시기의 앨범과 타이틀곡, 트랙리스트로 이어집니다.'}</p></div>;
}

export function ArchivePage({route,nodes}) {
  const v3Member=v3ProfileFor(route);
  const [category,setCategory]=useState('all');
  const [year,setYear]=useState('all');
  const [ready,setReady]=useState(false);
  const [listing,setListing]=useState(false);
  const [photosOpen,setPhotosOpen]=useState(false);
  const [term,setTerm]=useState('');
  const expanded=listing||!!term.trim();
  const match=catalogQuery(term);
  const matchesCard=node=>!term||match(nodeText(node)+' '+(node.props.href||''));
  const [collectionFilter,setCollectionFilter]=useState('all');
  const [photoFilter,setPhotoFilter]=useState('all');
  const [galleryMember,setGalleryMember]=useState('all');
  const [activePhoto,setActivePhoto]=useState(null);
  const [playingTrack,setPlayingTrack]=useState(null);
  const medleyPlayers=useRef(new Map());
  const medley=route==='highlight-medley.html';
  const contents=route==='contents.html';
  const notice=route==='notice.html';
  const gallery=route==='gallery.html';
  const editorial=route==='five-voices.html';
  const portrait=editorial?nodes.flatMap(n=>descendants(n,n=>classes(n).has('fv-photo'))).find(n=>n.props['data-full']===activePhoto):null;
  const physicalItem=nodes.flatMap(n=>descendants(n,n=>classes(n).has('member-physical-photo'))).find(n=>n.props['data-full']===activePhoto);
  const physicalImage=physicalItem?descendants(physicalItem,n=>n.tag==='img')[0]:null;
  const physicalPhoto=physicalItem?{full:physicalItem.props['data-full'],label:physicalItem.props['data-caption'],width:physicalImage?.props.width,height:physicalImage?.props.height}:null;
  const portraitPhoto=portrait?{full:portrait.props['data-full'],label:portrait.props['data-caption']}:null;
  const imageArchive=stageRoutes.includes(route)||fanclubDetailRoutes.includes(route)||storyRoutes.includes(route)||eventRoutes.includes(route)||visualRoutes.includes(route);
  const album=albumRoutes.includes(route)||stageRoutes.includes(route)||storyRoutes.includes(route)||eventRoutes.includes(route);
  const albumItems=album?nodes.flatMap(n=>descendants(n,n=>classes(n).has('archive26-photo')&&n.props['data-full'])):[];
  const albumIndex=albumItems.findIndex(n=>n.props['data-full']===activePhoto);
  const albumItem=albumItems[albumIndex];
  const albumImage=albumItem?descendants(albumItem,n=>n.tag==='img')[0]:null;
  const albumPhoto=albumItem?{full:albumItem.props['data-full'],thumb:albumImage?.props.src,alt:albumImage?.props.alt??'',title:albumItem.props['data-title']??''}:null;
  const moveAlbum=step=>{const next=nextPhotoIndex(albumIndex,step,albumItems.length);if(next>=0)setActivePhoto(albumItems[next].props['data-full']);};
  const isStoryPhoto=node=>['fm-photo','sg-photo','behind-photo','travel-photo','fansign-photo'].some(cls=>classes(node).has(cls));
  const stageItems=imageArchive?nodes.flatMap(n=>descendants(n,n=>isStoryPhoto(n)&&n.props['data-full'])):[];
  const stageIndex=stageItems.findIndex(n=>n.props['data-full']===activePhoto);
  const stageItem=stageItems[stageIndex];
  const stageImage=stageItem?descendants(stageItem,n=>n.tag==='img')[0]:null;
  const stageTitle=stageItem?.props['data-caption']??stageItem?.props['data-title']??'';
  const stagePhoto=stageItem?{full:stageItem.props['data-full'],thumb:stageImage?.props.src,alt:classes(stageItem).has('fansign-photo')?(stageImage?.props.alt??''):stageTitle,title:stageTitle}:null;
  const moveStage=step=>{const next=nextPhotoIndex(stageIndex,step,stageItems.length);if(next>=0)setActivePhoto(stageItems[next].props['data-full']);};
  const galleryItems=gallery ? nodes.flatMap(n=>descendants(n,n=>classes(n).has('gallery-item'))) : [];
  const filteredItems=galleryItems.filter(n=>matchesGalleryPhoto(n.props['data-category'] ?? '',photoFilter,galleryMember));
  const lightboxItems=filteredItems.filter(n=>n.props['data-full']);
  const photoIndex=lightboxItems.findIndex(n=>n.props['data-full']===activePhoto);
  const activeItem=lightboxItems[photoIndex];
  const photo=activeItem ? {full:activeItem.props['data-full'],thumb:descendants(activeItem,n=>n.tag==='img')[0]?.props.src,alt:activeItem.props['aria-label'],title:activeItem.props['data-title']} : null;
  const movePhoto=step=>{const next=nextPhotoIndex(photoIndex,step,lightboxItems.length);if(next>=0)setActivePhoto(lightboxItems[next].props['data-full']);};
  const collectionGroups=gallery ? nodes.flatMap(n=>descendants(n,n=>n.props['data-collection-group'])) : [];
  const collectionCount=collectionGroups.filter(n=>collectionFilter==='all'||n.props['data-collection-group']===collectionFilter).reduce((sum,n)=>sum+descendants(n,item=>classes(item).has('gallery-archive-entry')&&matchesCard(item)).length,0);
  const contentCards=contents ? nodes.flatMap(n=>descendants(n,n=>classes(n).has('content-card'))) : [];
  const notices=notice ? nodes.flatMap(n=>descendants(n,n=>classes(n).has('notice-item'))) : [];
  const noticeRecord=node => ({category:node.props['data-notice-category'],year:nodeText(descendants(node,n=>n.tag==='time')[0]??'').slice(0,4)});
  const visibleNotice=node => matchesNotice(noticeRecord(node),category,year)&&(!term.trim()||match(nodeText(node)));
  const count=contents ? contentCards.filter(n=>matchesCard(n)&&matchesContents({category:n.props['data-category']},category)).length : notices.filter(visibleNotice).length;
  const filterKey=contents ? 'data-content-filter' : 'data-notice-filter';
  const buttons=nodes.flatMap(n=>descendants(n,n=>n.props[filterKey]!==undefined));
  const selected=buttons.find(n=>n.props[filterKey]===category);
  const label=selected ? nodeText(selected).replace(/\d+\s*$/,'').trim() : '전체';
  useEffect(()=>setReady(true),[]);
  useEffect(()=>{
    const elements=document.querySelectorAll('#night-react-root .reveal');
    if (!('IntersectionObserver' in window)) {elements.forEach(el=>el.classList.add('is-visible'));return;}
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:0.12});
    elements.forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  },[category,year,collectionFilter,photoFilter,galleryMember,term,expanded,photosOpen]);
  useEffect(()=>{
    const reveal=()=>{
      let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
      const target=document.getElementById(id);
      if(!target)return;
      if(notice&&target.matches('.notice-item')){
        setCategory('all');setYear('all');setTerm('');
        target.open=true;
      }
      const folder=target.closest('.year-folder');
      if(folder){
        if(notice&&folder.hidden){setCategory('all');setYear('all');setTerm('');}
        folder.open=true;
        requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
        return;
      }
      if(contents && target.matches('.content-card')){setListing(true);setCategory(target.dataset.category||'all');setTerm('');}
      if(gallery && target.closest('.gallery-collection-group')){setListing(true);setCollectionFilter(target.closest('.gallery-collection-group').dataset.collectionGroup);setTerm('');}
      if(gallery&&target.closest('#gallery-photo-grid'))setPhotosOpen(true);
      requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
    };
    reveal();window.addEventListener('hashchange',reveal);
    return ()=>window.removeEventListener('hashchange',reveal);
  },[contents,gallery,notice]);
  function render(node,key) {
    if(typeof node==='string')return node;
    if(route==='fever-2031.html' && node.props.id==='fever-player') return <FeverVideo key={key}/>;
    if(node.props.id==='memberPhysicalDialog')return <CollectionPhotoDialog key={key} variant="physical" photo={physicalPhoto} onClose={()=>setActivePhoto(null)}/>;
    if(editorial&&node.props.id==='fv-viewer')return <CollectionPhotoDialog key={key} variant="editorial" photo={portraitPhoto} onClose={()=>setActivePhoto(null)}/>;
    if(gallery && node.props.id==='galleryLightbox')return <GalleryLightbox key={key} photo={photo} index={photoIndex} total={lightboxItems.length} onClose={()=>setActivePhoto(null)} onMove={movePhoto} />;
    if(album && node.props.id==='archive26Lightbox')return <AlbumLightbox key={key} photo={albumPhoto} index={albumIndex} total={albumItems.length} label={node.props['aria-label']} onClose={()=>setActivePhoto(null)} onMove={moveAlbum} />;
    if(imageArchive&&['fmLightbox','behindLightbox','travelLightbox','fansignLightbox','sg-viewer'].includes(node.props.id))return <StageLightbox key={key} variant={node.props.id==='sg-viewer'?'sg':node.props.id.replace('Lightbox','')} photo={stagePhoto} index={stageIndex} total={stageItems.length} label={node.props['aria-label']} onClose={()=>setActivePhoto(null)} onMove={moveStage}/>;
    const props={...node.props,key};
    if(route==='night-in-the-house-2030.html'&&['visuals','part-1','part-2','encore'].includes(node.props.id)){
      props.className=[props.className,'night-house-photo-masonry'].filter(Boolean).join(' ');
    }
    const cls=classes(node);
    if(route==='listen.html'&&cls.has('listen-card')&&trackAnchor(node))props.id=trackAnchor(node);
    if(node.tag==='section'&&((route==='notice.html'&&cls.has('notice-hero'))||(route==='fanclub.html'&&descendants(node,n=>n.tag==='h1').length))){
      const description=descendants(node,n=>classes(n).has('section-desc'))[0];
      const quote=descendants(node,n=>classes(n).has('quote'))[0];
      const fanclub=route==='fanclub.html';
      const hero=<CommunityHubHero fanclub={fanclub} description={nodeText(description)} quote={quote?nodeText(quote):''} className={props.className}/>;
      if(fanclub){
        const records=nodes.flatMap(n=>descendants(n,n=>classes(n).has('luna-archive-card'))).map(lunaGenerationRecord).filter(Boolean).sort((a,b)=>Number(b.number)-Number(a.number));
        return <Fragment key={key}>{hero}<V3LunaGenerationIndex records={records}/></Fragment>;
      }
      return <Fragment key={key}>{hero}</Fragment>;
    }
    if(route==='fanclub.html'&&node.tag==='img'&&props.src==='assets/images/luna9/LUNA_OFFICIAL_SYMBOL_TRANSPARENT.png'){
      props.src='assets/images/branding/LUNA_OFFICIAL_SYMBOL_TRANSPARENT.png';
      props.width=2048;props.height=2048;props.className='luna-official-symbol';
    }
    if(route==='notice.html'&&cls.has('notice-section'))props.id='notice-archive';
    if(route==='fanclub.html'&&cls.has('lightstick-v2-feature'))props.id='lightstick';
    if(route==='fanclub.html'&&cls.has('luna-archive-card')){
      const record=lunaGenerationRecord(node);
      if(record)props.id=record.id;
    }
    if(node.tag==='section'&&((route==='history.html'&&cls.has('history-hero'))||(route==='gallery.html'&&cls.has('gallery-hero'))||(route==='contents.html'&&cls.has('contents-hero')))){
      const title=descendants(node,n=>n.tag==='h1')[0];
      const description=descendants(node,n=>classes(n).has('section-desc')||(route==='contents.html'&&n.tag==='p'&&!classes(n).has('eyebrow')))[0];
      return <ArchiveHubHero key={key} route={route} title={nodeText(title)} description={nodeText(description)} className={props.className}/>;
    }
    // Presentation only: retain the authored album/audio source markup and records.
    if(node.tag==='section'&&((route==='discography.html'&&cls.has('discography-hero'))||(route==='listen.html'&&cls.has('listen-hero')))){
      const title=descendants(node,n=>n.tag==='h1')[0];
      const description=descendants(node,n=>classes(n).has('section-desc'))[0];
      return <MusicHubHero key={key} route={route} title={nodeText(title)} description={nodeText(description)} className={props.className}/>;
    }
    if(route==='history.html'&&cls.has('history-year-nav')){
      return <div key={key} className="v3-history-jump"><div><span className="section-kicker">JUMP TO YEAR</span><p>연도를 선택해 주요 활동을 펼쳐 보세요.</p></div><nav className="v3-history-year-nav" aria-label="연도별 기록 바로가기">{node.children.map((child,i)=>render(child,i))}</nav><a className="v3-history-music" href="discography.html">발매 앨범 보기 →</a></div>;
    }
    if(v3Member&&node.tag==='nav'&&cls.has('profile-member-tabs')) return <V3ProfileTabs key={key} member={v3Member}/>;
    let children=node.children.map((child,i)=>render(child,i));
    if(route==='about-night.html'&&cls.has('about-night-hero-copy')){
      const index=children.findIndex((child,i)=>typeof node.children[i]!=='string'&&classes(node.children[i]).has('about-night-lead'));
      if(index>=0)children.splice(index,0,<p key="v3-group-title" className="v3-group-title">FIVE MEMBERS. ONE NIGHT.</p>);
      children.push(<nav key="v3-group-links" className="v3-profile-quick" aria-label="NIGHT 공식 기록 바로가기"><a href="history.html">GROUP HISTORY ↗</a><a href="fanclub.html">LUNA ↗</a></nav>);
    }
    if(v3Member&&cls.has('member-profile-copy')){
      children.unshift(<div key="v3-member-name" className="v3-member-cover-title"><span>MEMBER {v3Member.number} / 05 · OFFICIAL PROFILE</span><p>{v3Member.name}</p></div>);
      children.push(<V3MemberSignature key="v3-member-signature" member={v3Member}/>);
      children.push(<nav key="v3-member-links" className="v3-profile-quick" aria-label="멤버 상세 기록 바로가기"><a href="#physical-profile">PHYSICAL PROFILE</a><a href="#v3-personal-archive">PERSONAL ARCHIVE</a></nav>);
    }
    if(v3Member&&cls.has('portrait')&&node.tag==='div'){
      children.push(<div key="v3-portrait-caption" className="v3-portrait-caption"><span>NIGHT / {v3Member.name}</span><span>{v3Member.number} — 05</span></div>);
    }
    if(v3Member&&node.tag==='section'&&cls.has('member-profile-hero')){
      return <div key={key} className="v3-member-opening">{createElement(node.tag,props,...children)}<V3PersonalHighlights member={v3Member}/></div>;
    }
    if(node.tag==='section'){
      const profile=profileSection(route,node);
      if(profile)return <section key={key} className={'profile-fold'+(cls.has('member-highlights-section')?' member-highlights-section':'')} aria-labelledby={props['aria-labelledby']}>
        <div className="container">
        <YearFolder label={profile.label} preview={profile.title===profile.label?'':profile.title} kind="">
          {createElement('section',{...props,'aria-labelledby':undefined},...children)}
        </YearFolder>
        </div>
      </section>;
    }
    if(route==='listen.html'&&cls.has('listen-list')){
      const grouped=new Map();
      node.children.forEach((card,i)=>{
        if(typeof card==='string'||!classes(card).has('listen-card'))return;
        const meta=descendants(card,n=>classes(n).has('listen-meta'))[0];
        const [album,date]=descendants(meta,n=>n.tag==='span').map(nodeText);
        const slug=album.toLowerCase().replaceAll(' ','-');
        const year=slug==='after-midnight'?'2022':releaseOrder(slug,date).year;
        if(!grouped.has(year))grouped.set(year,[]);
        const title=nodeText(descendants(card,n=>n.tag==='h2')[0]);
        grouped.get(year).push({id:trackAnchor(card),title,year,search:album+' '+title+' '+date,card:children[i]});
      });
      children=[...grouped].map(([year,tracks])=>
        <YearFolder key={year} label={year} kind="타이틀" count={tracks.length} unit="곡" preview={tracks.map(t=>t.title).join(' / ')}>
          {tracks.map(t=>t.card)}
        </YearFolder>);
      return <div key={key} className="music-index-block"><V3MusicShelf listen/><MusicHubIndexHeading listen/><V3MusicQuickIndex listen records={[...grouped.values()].flat()}/>{createElement(node.tag,props,...children)}</div>;
    }
    if(route==='fanclub.html'&&node.tag==='section'){
      const sections={
        membership:['MEMBERSHIP','역대 LUNA 멤버십 키트'],
        'season-greetings':['SEASON’S GREETINGS','SUNDAY CLUB · OFF DUTY · LUNA ACADEMY'],
        'with-luna-archive':['WITH LUNA','사진 · 공식 MD · 팬미팅']
      };
      const group=sections[props.id]||
        (cls.has('lightstick-v2-feature')?['MOONLIGHT VER.2','공식 응원봉 소개']:
        cls.has('lightstick-evolution')?['LIGHT STICK','응원봉 디자인 변천사']:
        cls.has('section-tight')&&descendants(node,n=>classes(n).has('bio-card')).length?['ABOUT LUNA','팬덤명 · 응원봉 모드 · 공식 색상']:null);
      if(group)return <div className="container luna-fold" key={key}>
        <YearFolder label={group[0]} preview={group[1]} kind="LUNA">{createElement(node.tag,props,...children)}</YearFolder>
      </div>;
    }
    if(route==='history.html'&&cls.has('history-year')){
      const label=nodeText(descendants(node,n=>n.tag==='h2')[0]);
      const preview=nodeText(descendants(node,n=>n.tag==='small')[0]);
      const count=descendants(node,n=>classes(n).has('history-event')).length;
      return <YearFolder key={key} label={label} preview={preview} count={count} kind="기록">
        {createElement(node.tag,props,...children)}
      </YearFolder>;
    }
    if(route==='discography.html'&&cls.has('discography-list')){
      const cards=node.children.filter(n=>typeof n!=='string'&&(classes(n).has('discography-card')||classes(n).has('album-card')));
      const releaseDate=card=>{const date=descendants(card,n=>classes(n).has('discography-year'))[0];if(date)return nodeText(date);const release=descendants(card,n=>n.tag==='div'&&n.children.some(c=>typeof c!=='string'&&nodeText(c)==='RELEASE'))[0];return nodeText(descendants(release,n=>n.tag==='strong')[0]);};
      const order=card=>releaseOrder(card.props.id,releaseDate(card));
      const groups=new Map();
      cards.sort((a,b)=>order(b).key.localeCompare(order(a).key)).forEach(card=>{
        const year=order(card).year;
        if(!groups.has(year))groups.set(year,[]);
        groups.get(year).push(card);
      });
      children=[<div key="guide" className="year-guide"><span>연도를 선택해 앨범과 타이틀곡을 확인하세요.</span><a href="history.html">활동 연혁 보기 →</a></div>,
        ...[...groups].map(([year,items])=>{
          const titles=items.map(item=>{
            const heading=descendants(item,n=>n.tag==='h2'||n.tag==='h3')[0];
            return heading?nodeText(heading):item.props.id.replaceAll('-',' ').toUpperCase();
          });
          return <YearFolder key={year} label={year} count={items.length} kind="음반" preview={titles.join(' / ')}>
            <section className="discography-year-section" aria-labelledby={'releases-'+year}>
              <h2 className="collection-year" id={'releases-'+year}>{year}</h2>
              <div className="collection-releases">{items.map((item,i)=>render(item,i))}</div>
            </section>
          </YearFolder>;
        })];
      const records=[...groups].flatMap(([year,items])=>items.map(item=>{const heading=descendants(item,n=>n.tag==='h2'||n.tag==='h3')[0];return {id:item.props.id,title:heading?nodeText(heading):item.props.id,year,search:nodeText(item)};}));
      return <div key={key} className="music-index-block"><V3MusicShelf/><MusicHubIndexHeading/><V3MusicQuickIndex records={records}/>{createElement(node.tag,props,...children)}</div>;
    }
    if(route==='discography.html'&&cls.has('discography-meta')){
      const title=node.children.find(n=>typeof n!=='string'&&nodeText(n).includes('TITLE TRACK'));
      children=<><p className="collection-title-track">{title?nodeText(title).replace('TITLE TRACK','TITLE TRACK · '):''}</p><details className="collection-track-details"><summary>트랙리스트 · 앨범 정보</summary><div className="collection-track-body">{children}</div></details></>;
    }
    if(route==='discography.html'&&cls.has('phantom-package-copy'))return <details key={key} className="collection-track-details"><summary>아카이브 안내 · 관련 링크</summary>{children}</details>;
    if(route==='discography.html'&&cls.has('track-list'))return <details key={key} className="collection-track-details"><summary>트랙리스트</summary>{createElement(node.tag,props,...children)}</details>;
    if(node.tag==='option')delete props.selected;
    if(medley&&node.tag==='audio'){
      const source=descendants(node,n=>n.tag==='source')[0].props.src;
      props.ref=element=>{if(element)medleyPlayers.current.set(source,element);else medleyPlayers.current.delete(source);};
      props.onPlay=event=>{medleyPlayers.current.forEach(other=>{if(other!==event.currentTarget&&!other.paused)other.pause();});setPlayingTrack(source);};
      props.onPause=event=>{if(event.currentTarget.currentTime!==event.currentTarget.duration)setPlayingTrack(current=>current===source?null:current);};
      props.onEnded=()=>setPlayingTrack(current=>current===source?null:current);
    }
    if(medley&&(cls.has('medley-master')||cls.has('medley-track'))){const source=descendants(node,n=>n.tag==='source')[0].props.src;props.className=medleyClassName(props.className,playingTrack===source);}
    if(cls.has('member-physical-photo')){props.type='button';props.onClick=()=>setActivePhoto(props['data-full']);}
    if(editorial&&cls.has('fv-photo')){props.type='button';props.onClick=()=>setActivePhoto(props['data-full']);}
    if(album && cls.has('archive26-photo') && props['data-full']){props.type='button';props.onClick=()=>setActivePhoto(props['data-full']);}
    if(imageArchive&&isStoryPhoto(node)&&props['data-full']){props.type='button';props.onClick=()=>setActivePhoto(props['data-full']);}
    if(props[filterKey]!==undefined) {
      props['aria-pressed']=(!contents||expanded)&&props[filterKey]===category;
      props.disabled=!ready;
      props.onClick=()=>{if(contents)setListing(true);setCategory(props[filterKey]);};
    }
    if(contents) {
      if(cls.has('contents-filter-panel'))props.hidden=!ready;
      if(cls.has('content-card'))props.hidden=!matchesCard(node)||!matchesContents({category:props['data-category']},category);
      if(cls.has('contents-grid'))props['data-folded']=expanded?'false':ready?'true':'pending';
      if(cls.has('contents-grid'))props.className='contents-grid'+(category==='all'?'':' is-filtered');
      if(cls.has('contents-filter-status'))children=!expanded?'분류를 선택하면 콘텐츠가 열립니다.':`${label} · ${count}개 기록`;
    }
    if(notice) {
      if(cls.has('notice-tools'))return <div key={key} className="v3-notice-controls">
        <div className="v3-notice-query"><div><span className="section-kicker">FIND AN UPDATE</span><label htmlFor="v3-notice-query">공지 제목·키워드 검색</label></div>
        <div className="v3-notice-search-row"><input id="v3-notice-query" type="search" value={term} disabled={!ready} onChange={e=>setTerm(e.target.value)} placeholder="앨범, 팬클럽, 공연 등"/><button type="button" disabled={!ready} onClick={()=>setTerm('')}>초기화</button></div></div>
        {createElement(node.tag,props,...children)}
      </div>;
      if(props.id==='notice-year-filter') {props.value=year;props.disabled=!ready;props.onChange=event=>{
        const value=event.target.value;
        setYear(value);
        requestAnimationFrame(()=>{
          document.querySelectorAll('.notice-section .year-folder').forEach(folder=>{
            folder.open=value!=='all'&&!folder.hidden;
          });
        });
      };}
      if(cls.has('notice-item'))props.hidden=!visibleNotice(node);
      if(cls.has('notice-year-group')){
        const records=descendants(node,n=>classes(n).has('notice-item'));
        const matches=records.filter(visibleNotice);
        const first=matches[0]||records[0];
        const heading=descendants(first,n=>n.tag==='strong')[0];
        return <YearFolder key={key} label={noticeRecord(first).year} count={matches.length} kind="공지" unit="건"
          preview={heading?nodeText(heading):''} hidden={!matches.length}>
          {createElement(node.tag,props,...children)}
        </YearFolder>;
      }
      if(cls.has('notice-results'))children=`${label} · ${year==='all'?'전체 연도':year} · 공지 ${count}건${term.trim()?' · 검색: '+term.trim():''}`;
      if(cls.has('notice-empty'))props.hidden=count!==0;
    }
    if(gallery) {
      if(props.id==='gallery-photo-grid')props['data-folded']=photosOpen?'false':ready?'true':'pending';
      if(props['data-member-filter']!==undefined){props.disabled=!ready;props['aria-pressed']=photosOpen&&props['data-member-filter']===galleryMember;props.onClick=()=>{setPhotosOpen(true);setActivePhoto(null);setGalleryMember(props['data-member-filter']);};}
      if(props['data-gallery-reset']!==undefined){props.disabled=!ready;props.onClick=()=>{setPhotosOpen(false);setActivePhoto(null);setPhotoFilter('all');setGalleryMember('all');};}
      if(cls.has('gallery-empty'))props.hidden=filteredItems.length!==0;
      if(props['data-collection-filter']!==undefined){props.disabled=!ready;props['aria-pressed']=expanded&&props['data-collection-filter']===collectionFilter;props.onClick=()=>{setListing(true);setCollectionFilter(props['data-collection-filter']);};}
      if(cls.has('gallery-archive-entry'))props.hidden=!matchesCard(node);
      if(props['data-collection-group'])props['data-folded']=expanded?'false':ready?'true':'pending';
      if(props['data-collection-group'])props.hidden=(collectionFilter!=='all'&&props['data-collection-group']!==collectionFilter)||
        (!!term&&!descendants(node,n=>classes(n).has('gallery-archive-entry')&&matchesCard(n)).length);
      if(cls.has('gallery-collection-status'))children=!expanded?'분류를 선택하면 컬렉션이 열립니다.':`${collectionFilter==='all'?'전체':nodeText(descendants(collectionGroups.find(n=>n.props['data-collection-group']===collectionFilter),n=>n.tag==='h2')[0])} · ${collectionCount}개 아카이브`;
      if(cls.has('gallery-filter')){props.disabled=!ready;props['aria-pressed']=photosOpen&&props['data-filter']===photoFilter;props.className='gallery-filter'+(photosOpen&&props['data-filter']===photoFilter?' is-active':'');props.onClick=()=>{setPhotosOpen(true);setActivePhoto(null);setPhotoFilter(props['data-filter']);};}
      if(cls.has('gallery-item')){props.hidden=!matchesGalleryPhoto(props['data-category'] ?? '',photoFilter,galleryMember);if(props['data-full'])props.onClick=()=>setActivePhoto(props['data-full']);}
      if(cls.has('gallery-count'))children=!photosOpen?'분류 또는 멤버 선택':`${filteredItems.length} PHOTOS`;
    }
    if((contents&&cls.has('contents-filter-panel'))||(gallery&&cls.has('gallery-collection-filters'))){
      const total=gallery?collectionCount:count;
      const label=gallery?'컬렉션 검색':'콘텐츠 검색';
      const clear=(open=false)=>{setListing(open);setTerm('');if(gallery)setCollectionFilter('all');else setCategory('all');};
      return <div key={key} className="catalog-tools">
        <nav className="catalog-switch" aria-label="다른 기록 찾기">
          <a href="archive.html">통합 검색 ↗</a>
          {gallery?<a href="contents.html">콘텐츠 ↗</a>:<a href="gallery.html">갤러리 ↗</a>}
        </nav>
        {ready&&<div className="catalog-query">
          <label htmlFor="catalog-query">{label}</label>
          <input id="catalog-query" type="search" placeholder="제목 또는 설명으로 찾기" value={term} onChange={event=>setTerm(event.target.value)}/>
          <button type="button" onClick={()=>clear()}>{expanded?"목록 닫기":"초기화"}</button>
        </div>}
        {createElement(node.tag,props,...children)}
        {ready&&total===0&&<p role="status">일치하는 기록이 없어요. <button type="button" onClick={()=>clear(true)}>전체 보기</button></p>}
      </div>;
    }
    return createElement(node.tag==='audio'?NativeAudio:node.tag,props,...(Array.isArray(children)?children:[children]));
  }
  return <>{nodes.map((node,i)=>render(node,i))}</>;
}
