import {codeNightChapters} from './codeNightChapters.mjs';
import {useEffect,useRef,useState} from 'react';

const pad=n=>String(n).padStart(2,'0');
const wolhayaChapters=[
  [1,'표지','Cover'],[2,'목차','Index'],[3,'월광','月光'],
  [14,'화영','花影'],[25,'풍류','風流'],[37,'야연','夜宴'],[48,'월하야','Epilogue']
];

function Arrow({next=false}){
  return <svg aria-hidden="true" width="28" height="16" viewBox="0 0 28 16" fill="none">
    <path d={next?'M1 8h25l-7-6m7 6-7 6':'M27 8H2l7-6M2 8l7 6'} stroke="currentColor" strokeWidth="1.3"/>
  </svg>;
}

const codeChapters=[
  [1,'표지'],...codeNightChapters.map(({page,title})=>[page,title]),[34,'뒤표지']
];

function CodeSpread({page}){
  const portrait=page.width<page.height;
  return <div className={'wy-page cn-sheet'+(portrait?' cn-portrait':'')+(page.chapter?'':' cn-cover')}>
    {portrait&&page.chapter&&<div className="cn-inscription" aria-hidden="true">
      <small>CHAPTER {page.chapter} / {page.title}</small>
      <span>✦</span><strong>{page.members}</strong>
      <em>CODE : NIGHT</em>
    </div>}
    <img width={page.width} height={page.height} src={page.src} alt={page.alt} draggable={false} fetchPriority="high"/>
  </div>;
}

// Render exactly the same spread on each side of the moving leaf.
function Spread({page}){
  return page.title?<CodeSpread page={page}/>:
    <img className="wy-page" width="1800" height="1200" src={page.src} alt={page.alt} draggable={false} fetchPriority="high"/>;
}

function Leaf({page,side}){
  return <div className={'wy-half '+side}><Spread page={page}/></div>;
}

export function WolhayaBook({pages}){
  return <PhotoBook pages={pages} chapters={wolhayaChapters} title="월하야" heading={<><span>月下夜</span> 월하야</>}
    behind="wolhaya-behind.html" count={21} finale="assets/images/wolhaya-behind/19.webp"/>;
}

export function CodeNightBook({pages}){
  return <PhotoBook pages={pages} chapters={codeChapters} title="CODE : NIGHT" heading={<span>CODE : NIGHT</span>}
    behind="code-night-behind.html" count={8} finale="assets/images/code-night/behind-08.webp"/>;
}

function PhotoBook({pages,chapters,title,heading,behind,count,finale}){
  const [index,setIndex]=useState(0);
  const [turn,setTurn]=useState(null);
  const [loading,setLoading]=useState(false);
  const [failed,setFailed]=useState(null);
  const [scrub,setScrub]=useState(null);
  const [zoom,setZoom]=useState(false);
  const [ready,setReady]=useState(false);
  const dialog=useRef(null);
  const scroll=useRef(null);
  const touch=useRef(null);
  const request=useRef(0);
  const page=pages[index];
  const last=pages.length-1;
  const chapter=chapters.filter(([start])=>start<=index+1).pop();
  const active=loading||!!turn;

  useEffect(()=>{
    setReady(true);
    const restore=()=>{
      const pageNo=Number(new URLSearchParams(location.search).get('page'));
      request.current++;
      setLoading(false);setFailed(null);setTurn(null);setScrub(null);
      setIndex(Number.isInteger(pageNo)&&pageNo>=1&&pageNo<=pages.length?pageNo-1:0);
    };
    restore();
    window.addEventListener('popstate',restore);
    return ()=>{request.current++;window.removeEventListener('popstate',restore);};
  },[pages]);

  useEffect(()=>{
    for(const other of [pages[index+1],pages[index-1]]){
      if(other){const image=new Image(); image.src=other.src;}
    }
  },[pages,index]);
  useEffect(()=>{
    if(!turn)return;
    const timer=setTimeout(()=>setTurn(null),780);
    return ()=>clearTimeout(timer);
  },[turn]);
  useEffect(()=>{
    if(scroll.current){scroll.current.scrollLeft=0;scroll.current.scrollTop=0;}
  },[index,zoom]);

  async function go(to){
    if(to<0||to>last||turn||!Number.isInteger(to))return;
    const token=++request.current;
    setFailed(null);
    if(to===index){setLoading(false);return;}
    setLoading(true);
    const image=new Image();
    image.src=pages[to].src;
    try{await image.decode();}
    catch{
      if(token===request.current){setLoading(false);setFailed(to);}
      return;
    }
    if(token!==request.current)return;
    setLoading(false);
    if(!dialog.current?.open&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      setTurn({old:page,forward:to>index});
    }
    setIndex(to);
    const url=new URL(location.href);
    if(to===0)url.searchParams.delete('page');else url.searchParams.set('page',String(to+1));
    window.history.replaceState(window.history.state,'',url);
  }

  useEffect(()=>{
    const keydown=e=>{
      if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,select,textarea,[contenteditable]'))return;
      if(document.querySelector('dialog[open]')&&!dialog.current?.open)return;
      const to={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}[e.key];
      if(to!==undefined){e.preventDefault();go(to);}
    };
    document.addEventListener('keydown',keydown);
    return ()=>document.removeEventListener('keydown',keydown);
  });

  const selected=scrub??index;
  const gestures={
    onTouchStart:e=>{touch.current=e.touches.length===1?e.touches[0]:null;},
    onTouchCancel:()=>{touch.current=null;},
    onTouchEnd:e=>{
      const start=touch.current;touch.current=null;
      if(!start||e.touches.length)return;
      const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
      if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){
        go(index+(dx<0?1:-1));
      }
    }
  };
  const previous=<button type="button" className="wy-arrow" aria-label="이전 쪽" disabled={!ready||index===0||active} onClick={()=>go(index-1)}><Arrow/></button>;
  const next=<button type="button" className="wy-arrow" aria-label="다음 쪽" disabled={!ready||index===last||active} onClick={()=>go(index+1)}><Arrow next/></button>;
  const number=<span className="wy-number" role="status" aria-live="polite" aria-atomic="true"><span>{pad(selected+1)}</span> / {pages.length}<span className="wy-sr">쪽 · {pages[selected].alt}</span></span>;
  const error=failed!==null&&<p role="alert">사진을 불러오지 못했어요. <button type="button" onClick={()=>go(failed)}>다시 시도</button></p>;
  return <main className="wy" aria-label={title+' 디지털 화보집'}>
    <div className="wy-inner">
      <header className="wy-heading">
        <h1>{heading}</h1>
        <a className="wy-behind-link" href={behind}>비하인드 <span>{count}컷</span> ↗</a>
        <button type="button" className="wy-expand" disabled={!ready||active} onClick={()=>dialog.current.showModal()}>
          <svg width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 6V1h5m4 0h5v5m0 4v5h-5m-4 0H1v-5"/></svg> 크게 보기
        </button>
      </header>
      <div className="wy-frame" {...gestures} aria-busy={loading}>
        <Spread page={page}/>
        {turn&&<div className={'wy-turn '+(turn.forward?'wy-forward':'wy-back')} aria-hidden="true">
          <Leaf page={turn.old} side={turn.forward?'left':'right'}/>
          <div className="wy-leaf" onAnimationEnd={e=>{if(e.target===e.currentTarget)setTurn(null);}}>
            <Leaf page={turn.old} side={turn.forward?'right':'left'}/>
            <Leaf page={page} side={turn.forward?'left':'right'}/>
          </div>
        </div>}
        {loading&&<span className="wy-loading" role="status">불러오는 중…</span>}
      </div>
      {page.members&&<div className="cn-credit">
        <span>{page.title}</span><strong>{page.members}</strong>
      </div>}
      <div className="wy-controls">
        {previous}
        <input type="range" aria-label="쪽 이동" min="1" max={pages.length} value={selected+1} disabled={!ready||!!turn}
          aria-valuetext={String(selected+1)+'쪽 · '+pages[selected].alt}
          onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setScrub(index);}}
          onPointerUp={e=>{setScrub(null);go(Number(e.currentTarget.value)-1);}}
          onPointerCancel={()=>setScrub(null)}
          onChange={e=>{const n=Number(e.currentTarget.value)-1;if(scrub===null)go(n);else setScrub(n);}}/>
        {number}{next}
      </div>
      {error}
      {index===last&&<a className="wy-finale" href={behind}>
        <img src={finale} width="1536" height="1024" alt=""/>
        <span>촬영이 끝난 뒤<small>{title} 비하인드 {count}컷 →</small></span>
      </a>}
      <nav className="wy-index" aria-label="화보 목차">
        {chapters.map(([start,name,label])=><button type="button" key={start} aria-current={chapter[0]===start?'location':undefined}
          aria-label={name+' '+start+'쪽'} disabled={!ready||!!turn} onClick={()=>go(start-1)}>
          <small>{pad(start)}</small>{name}<span>{label}</span>
        </button>)}
      </nav>
      <div className="wy-notes"><span>화면을 좌우로 밀거나 방향키로 넘겨 보세요.</span><a href={page.src} target="_blank" rel="noopener noreferrer">현재 쪽 새 창에서 보기 ↗</a></div>
      <noscript><p>페이지별 사진 보기</p>{pages.map((p,i)=><a key={p.src} href={p.src}>{pad(i+1)} · {p.alt}</a>)}</noscript>
    </div>
    <dialog ref={dialog} className="wy-dialog" aria-label={title+' 크게 보기'} onClose={()=>setZoom(false)}>
      <div ref={scroll} className={'wy-view'+(zoom?' zoomed':'')} {...(zoom?{}:gestures)}>
        <img src={page.src} alt={page.alt} width={page.width??1800} height={page.height??1200} draggable={false}/>
      </div>
      <div className="wy-dock">
        {previous}{number}{next}
        <button type="button" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?'맞춤':'확대'}</button>
        <button type="button" onClick={()=>dialog.current.close()}>닫기</button>
      </div>
      {error}
    </dialog>
  </main>;
}
