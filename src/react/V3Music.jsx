import {useState} from 'react';
import {catalogQuery} from './catalogQuery.mjs';

const recent=[
 {album:'RETURN',track:'5MM',date:'2030.11.15',release:'return',listen:'five-mm',src:'assets/images/return/album/return-origin-cover.webp',alt:'RETURN ORIGIN 공식 앨범 커버'},
 {album:'SOMETIME',track:'CINEMATIC',date:'2030.04.08',release:'sometime',listen:'cinematic',src:'assets/images/sometime/night-sometime-album-cover.webp',alt:'SOMETIME 공식 앨범 커버'},
 {album:'REST',track:'NEXT TIME',date:'2029.11.02',release:'rest',listen:'next-time',src:'assets/images/2029/rest/next-time.webp',alt:'REST NEXT TIME 공식 이미지'}
];

export function V3MusicShelf({listen=false}){
 return <section className="v3-music-shelf" aria-labelledby="v3-shelf-heading">
   <header><div><span className="section-kicker">NIGHT · RECENT RELEASES</span><h2 id="v3-shelf-heading">Before FEVER.</h2></div><p>{listen?'이전 타이틀곡을 선택해 음원으로 이동하세요.':'이전 앨범을 선택해 공식 앨범 기록을 펼쳐보세요.'}</p></header>
   <div className="v3-music-shelf-grid">{recent.map(item=><a href={'#'+(listen?item.listen:item.release)} className="v3-music-shelf-card" key={item.album}>
     <img src={item.src} alt={item.alt} loading="lazy" decoding="async"/><div><small>{item.date}</small><h3>{listen?item.track:item.album}</h3><p>{listen?item.album:item.track}</p><span>{listen?'LISTEN':'ALBUM INFO'} ↗</span></div>
   </a>)}</div>
 </section>;
}

export function V3MusicQuickIndex({records,listen=false}){
 const [term,setTerm]=useState('');
 const [more,setMore]=useState(false);
 const active=!!term.trim();
 const query=catalogQuery(term);
 const matches=active?records.filter(item=>query(item.search+' '+item.title+' '+item.year)):[];
 const shown=more?matches:matches.slice(0,6);
 const years=[...new Map(records.slice().reverse().map(item=>[item.year,item])).values()].sort((a,b)=>b.year.localeCompare(a.year));
 return <section className="v3-music-quick" aria-label={listen?'타이틀곡 바로 찾기':'앨범 바로 찾기'}>
   <div className="v3-music-quick-query">
     <label htmlFor="v3-music-query">{listen?'FIND A TRACK':'FIND A RELEASE'}</label>
     <div><input type="search" id="v3-music-query" value={term} onChange={e=>{setTerm(e.target.value);setMore(false);}} placeholder={listen?'곡명, 앨범명 또는 연도':'앨범명, 타이틀곡 또는 연도'}/><button type="button" onClick={()=>{setTerm('');setMore(false);}}>초기화</button></div>
     <p aria-live="polite">{active?matches.length+'개 기록 검색됨':records.length+'개 '+(listen?'타이틀곡':'음반 기록')+'을 바로 찾아보세요.'}</p>
     {active&&<div className="v3-music-results">{shown.length?shown.map(item=><a key={item.id} href={'#'+item.id}><span>{item.year}</span><strong>{item.title}</strong><span aria-hidden="true">↗</span></a>):<p>검색 결과가 없습니다. 다른 검색어를 입력하세요.</p>}
       {matches.length>6&&<button type="button" className="v3-music-more" onClick={()=>setMore(value=>!value)}>{more?'접기':'검색 결과 더 보기'} · {matches.length}개</button>}
     </div>}
   </div>
   <div className="v3-music-quick-years"><span className="section-kicker">JUMP TO YEAR</span><nav aria-label="연도별 바로 이동">{years.map(item=><a key={item.year} href={'#'+item.id}>{item.year}</a>)}</nav><p>연도를 클릭하면 해당 기록이 펼쳐집니다.</p></div>
 </section>;
}
