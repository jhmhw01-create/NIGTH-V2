import {codeNightChapters} from './codeNightChapters.mjs';
import {useEffect,useRef,useState} from 'react';

const pad=n=>String(n).padStart(2,'0');
// Indexes in the contact sheet follow the source sequence, including 05-1 and 05-2.
const wolhayaChapters=[
  {title:'月光',name:'월광',page:3,rows:[[0,1],[2,3]]},
  {title:'花影',name:'화영',page:14,rows:[[4,5,6],[7,8,9]]},
  {title:'風流',name:'풍류',page:25,rows:[[10,11],[12,13]]},
  {title:'夜宴',name:'야연',page:37,rows:[[14,15],[16,17]]},
  {title:'月下夜',name:'에필로그',page:48,rows:[[18,19],[20]]}
];

export function WolhayaBehind({photos}){
  return <BehindGallery photos={photos} chapters={wolhayaChapters} title="月下夜" name="월하야" book="wolhaya.html"
    intro={<>왕의 손에는 선풍기 두 대, 곤룡포 아래에는 운동화.<br/>카메라가 잠시 쉬어 가던 순간들.</>}/>;
}

export function CodeNightBehind({photos}){
  return <BehindGallery photos={photos} chapters={codeNightChapters} title="CODE : NIGHT" name="코드 나이트" book="code-night.html"
    intro={<>기밀 서류에는 점심 메뉴, 작전용 태블릿에는 치킨과 피자.<br/>제복을 입은 다섯 멤버가 웃음을 터뜨린 순간들.</>}/>;
}

function BehindGallery({photos,chapters,title,name,book,intro}){
  const [index,setIndex]=useState(null);
  const [zoom,setZoom]=useState(false);
  const dialog=useRef(null);
  const touch=useRef(null);
  const photo=photos[index];

  function select(i){
    if(i!==null&&!photos[i])return;
    setZoom(false);
    setIndex(i);
    const url=new URL(location.href);
    if(i===null)url.searchParams.delete('cut');
    else url.searchParams.set('cut',String(i+1));
    window.history.replaceState(window.history.state,'',url);
  }
  useEffect(()=>{
    function restore(){
      const n=Number(new URLSearchParams(location.search).get('cut'));
      setZoom(false);
      setIndex(Number.isInteger(n)&&n>=1&&n<=photos.length?n-1:null);
    }
    restore();
    window.addEventListener('popstate',restore);
    return ()=>window.removeEventListener('popstate',restore);
  },[photos]);
  useEffect(()=>{
    const el=dialog.current;
    if(photo&&!el.open)el.showModal();
    if(!photo&&el.open)el.close();
  },[photo]);

  function keys(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const target={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:photos.length-1}[e.key];
    if(target!==undefined){e.preventDefault();select(target);}
  }
  function swipe(e){
    const start=touch.current;
    touch.current=null;
    if(zoom||!start||e.touches.length)return;
    const end=e.changedTouches[0];
    const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4)select(index+(dx<0?1:-1));
  }
  return <main className="wy wy-behind">
    <header className="wy-intro">
      <a href={book}>← {name} 화보집</a>
      <small>BEHIND THE SCENES · {photos.length} CUTS</small>
      <h1>{title} <span>{name} 비하인드</span></h1>
      <p>{intro}</p>
    </header>
    {chapters.map(({title,name,page,rows},chapter)=>
      <section key={page} className="wy-set" aria-label={name||title}>
        <div className="wy-set-title">
          <h2><small>{pad(chapter+1)}</small> {title} <span>{name}</span></h2>
          <a href={book+'?page='+page} aria-label={(name||title)+' 화보 보기'}>{name} 화보 보기 ↗</a>
        </div>
        {rows.map(row=><div className="wy-row" key={row[0]}>
          {row.map(i=>{
            const item=photos[i];
            return <a key={item.src} href={item.src} style={{flexGrow:item.width/item.height}}
              aria-label={pad(i+1)+' · '+item.alt+' 크게 보기'} aria-haspopup="dialog"
              onClick={e=>{
                if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.current?.showModal)return;
                e.preventDefault();select(i);
              }}>
              <img src={item.src} width={item.width} height={item.height} alt={item.alt}
                loading={i<2?'eager':'lazy'} decoding="async"/>
              <span><small>{pad(i+1)}</small>{item.members}</span>
            </a>;
          })}
        </div>)}
      </section>
    )}
    <a className="wy-return" href={book}>{title} · 화보집 다시 펼치기 →</a>
    <dialog className="wy-dialog" ref={dialog} aria-label={name+' 비하인드 크게 보기'}
      onKeyDown={keys} onClose={()=>{if(!dialog.current.open&&photo)select(null);}}>
      {photo&&<>
        <div key={photo.src} className={'wy-view'+(zoom?' zoomed':'')}
          onTouchStart={e=>{touch.current=e.touches.length===1?e.touches[0]:null;}}
          onTouchCancel={()=>{touch.current=null;}} onTouchEnd={swipe}>
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} draggable={false}/>
        </div>
        <div className="wy-caption" role="status" aria-atomic="true">
          <span className="wy-number">{pad(index+1)} / {photos.length}</span>{photo.alt}
        </div>
        <div className="wy-dock">
          <button type="button" disabled={index===0} onClick={()=>select(index-1)}>← 이전</button>
          <button type="button" disabled={index===photos.length-1} onClick={()=>select(index+1)}>다음 →</button>
          <button type="button" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?'맞춤':'확대'}</button>
          <button type="button" onClick={()=>dialog.current.close()}>닫기</button>
        </div>
      </>}
    </dialog>
  </main>;
}
