import {useEffect,useMemo,useRef,useState} from 'react';
import {archiveState,searchRecords} from './search.mjs';
import {imageProps} from './image-props.mjs';
import {ArchiveHubTabs} from './ArchiveHubTabs.jsx';

export function SearchArchive({catalog,dimensions={}}) {
  const [state,setState]=useState({query:'',category:'all',sort:'category'});
  const [opened,setOpened]=useState(false);
  const expanded=opened||!!state.query.trim()||state.category!=='all';
  const [limit,setLimit]=useState(18);
  const [ready,setReady]=useState(false);
  const grid=useRef(null);
  const focusIndex=useRef(null);
  useEffect(()=>{
    const restore=()=>{
      const params=new URLSearchParams(window.location.search);
      setOpened(params.get('category')==='all');
      setState(archiveState(window.location.search,catalog.labels));
      setLimit(18);
    };
    restore();setReady(true);
    window.addEventListener('popstate',restore);
    return ()=>window.removeEventListener('popstate',restore);
  },[]);
  useEffect(()=>{
    if(!ready)return;
    const params=new URLSearchParams();
    if(state.category!=='all'||opened)params.set('category',state.category);
    if(state.query.trim())params.set('q',state.query.trim());
    if(state.sort==='title')params.set('sort','title');
    window.history.replaceState(window.history.state,'',window.location.pathname+(params.size?'?'+params.toString():'')+window.location.hash);
  },[state,ready,opened]);
  useEffect(()=>{
    if(focusIndex.current!==null){grid.current?.children[focusIndex.current]?.focus();focusIndex.current=null;}
  },[limit]);
  const results=useMemo(()=>searchRecords(catalog,state),[catalog,state]);
  const totals={all:0};
  for(const record of searchRecords(catalog,{query:state.query})){
    totals.all++;
    totals[record.category]=(totals[record.category]||0)+1;
  }
  const visible=results.slice(0,limit);
  const change=patch=>{if(patch.category!==undefined)setOpened(patch.category==='all'&&patch.sort===undefined);focusIndex.current=null;setState(previous=>({...previous,...patch}));setLimit(18);};
  return <main>
    <section className="section archive-intro v3-search-intro"><div className="container v3-search-grid">
      <div className="v3-search-copy">
        <span className="v3-archive-number">04 / COMPLETE ARCHIVE</span>
        <span className="section-kicker">The Complete NIGHT Archive</span>
        <h1 className="section-title">Find your NIGHT.</h1>
        <p className="search-scope">앨범·공연·멤버·콘텐츠 등 {catalog.records.length}개 아카이브 항목을 검색합니다. 개별 사진 검색은 제공하지 않습니다.</p>
        <p className="section-desc">사진은 갤러리에서, 자체 콘텐츠와 인터뷰는 콘텐츠에서 바로 찾아보세요.</p>
        <ArchiveHubTabs current="archive"/>
        <div className="archive-shortcuts"><a href="gallery.html">GALLERY ↗</a><a href="contents.html">CONTENTS ↗</a><a href="discography.html">DISCOGRAPHY ↗</a><a href="listen.html">LISTEN ↗</a><a href="fanclub.html">LUNA ↗</a><a href="notice.html">NOTICE ↗</a></div>
      </div>
      <aside className="v3-search-console" aria-label="NIGHT 통합 검색 도구">
        <span className="section-kicker">SEARCH THE RECORDS</span><h2>{catalog.records.length} ARCHIVES.</h2>
        <p>검색어를 입력하거나 바로 검색을 선택해 원하는 기록으로 이동하세요.</p>
      <form id="archive-search-form" role="search" onSubmit={event=>{event.preventDefault();document.getElementById("archive-results")?.scrollIntoView({block:"start"});}} onReset={event=>{event.preventDefault();change({query:'',category:'all',sort:'category'});}}>
        <label htmlFor="archive-query">전체 아카이브 검색</label>
        <div className="archive-search-row"><input id="archive-query" type="search" placeholder="앨범, 멤버 이름 또는 콘텐츠" autoComplete="off" value={state.query} disabled={!ready} onChange={event=>change({query:event.target.value})}/><button type="reset" disabled={!ready}>초기화</button></div>
      </form>
      <div className="search-suggestions" role="group" aria-label="바로 검색"><span>바로 검색</span>{[...(catalog.suggestions??[]),'CODE NIGHT','월하야','LUNA','BEHIND','DOHA','WOOHYUN','JIWOO','IHWAN','TAEHOON'].map(query=><button key={query} type="button" disabled={!ready} onClick={()=>change({query,category:'all'})}>{query}</button>)}</div>

        {expanded&&<p role="status" aria-live="polite">{results.length}개 기록 검색됨</p>}
        <a className="v3-search-results-jump" href="#archive-results">VIEW RESULTS ↓</a>
      </aside>
    </div></section>
    <section className="section-tight v3-archive-results" id="archive-results"><div className="container">
      <div className="v3-results-heading"><div><span className="section-kicker">FILTER · EXPLORE</span><h2>Discover the archive.</h2></div><p>원하는 분류를 선택하면 해당 기록 목록을 펼쳐볼 수 있어요.</p></div>
      {(state.query.trim()||state.category!=='all')&&<div className="search-conditions" aria-label="선택한 검색 조건"><span>검색어: {state.query.trim()||'없음'}</span><span>분류: {state.category==='all'?'전체':catalog.labels[state.category]}</span><button type="button" onClick={()=>change({query:'',category:'all',sort:'category'})}>조건 모두 해제</button></div>}
      <div id="archive-filters" role="group" aria-label="아카이브 분류">{['all',...Object.keys(catalog.labels)].map(category=><button key={category} type="button" data-category={category} aria-pressed={expanded&&state.category===category} disabled={!ready} onClick={()=>change({category})}>{category==='all'?'전체':catalog.labels[category]} · {totals[category]??0}</button>)}</div>
      {!expanded&&<p role="status">분류를 선택하거나 검색어를 입력해 주세요.</p>}
      {expanded&&<button className="archive-close" type="button" onClick={()=>change({query:'',category:'all',sort:'category'})}>목록 닫기 ↑</button>}
      <div data-folded={expanded?'false':ready?'true':'pending'} className="archive-results-head"><p id="archive-status" role="status" aria-live="polite">{state.category==='all'?'전체':catalog.labels[state.category]} · {results.length}개 기록 · {visible.length}개 표시</p><label>정렬<select id="archive-sort" value={state.sort} disabled={!ready} onChange={event=>change({sort:event.target.value})}><option value="category">분류순</option><option value="title">이름순</option></select></label></div>
      <div data-folded={expanded?'false':ready?'true':'pending'} id="archive-grid" ref={grid}>{visible.map(record=><a key={record.id} className="archive-result-card" href={record.href}><div className="archive-result-image">{record.image?<img src={record.image} alt={record.title} loading="lazy" decoding="async" {...imageProps(dimensions,record.image)}/>:<span className="archive-result-placeholder">NIGHT</span>}</div><div className="archive-result-copy"><small>{catalog.labels[record.category]}</small><h2>{record.title}</h2><p>{record.summary}</p><span>OPEN ARCHIVE →</span></div></a>)}</div>
      <button id="archive-more" type="button" hidden={!expanded||visible.length===results.length} disabled={!ready} onClick={()=>{focusIndex.current=visible.length;setLimit(previous=>previous+18);}}>더 보기 · 남은 {results.length-visible.length}개</button>
      <p id="archive-empty" hidden={results.length!==0}>검색 결과가 없습니다. 다른 검색어나 분류를 선택해 주세요.</p>
      {results.length===0&&<div className="search-empty-actions">{state.category!=='all'&&<button type="button" onClick={()=>change({category:'all'})}>전체 분류에서 검색</button>}<button type="button" onClick={()=>change({query:'',category:'all'})}>전체 기록 보기</button></div>}
    </div></section>
  </main>;
}
