import {useEffect,useRef,useState} from 'react';

export function FeverVideo() {
  const player=useRef(null);
  const [started,setStarted]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const pauseOthers=event=>{
      if(!(event.target instanceof HTMLMediaElement)) return;
      document.querySelectorAll('audio,video').forEach(media=>{
        if(media!==event.target && !media.paused) media.pause();
      });
    };
    document.addEventListener('play',pauseOthers,true);
    return ()=>document.removeEventListener('play',pauseOthers,true);
  },[]);
  function start(){
    const video=player.current;
    if(failed) video.load();
    setFailed(false);
    setStarted(true);
    video.play().catch(error=>{if(error.name!=='AbortError') setFailed(true);});
    video.focus();
  }
  return <>
    <div className="mv-frame">
      <video ref={player} controls={started} controlsList="nodownload" playsInline preload="none" poster="assets/images/fever/097.webp"
        aria-label="NIGHT – Bad Manners 공식 뮤직비디오" src="assets/video/bad-manners-1080p.mp4"
        onContextMenu={event=>event.preventDefault()}
        onPlay={()=>{setStarted(true);setFailed(false);}} onError={()=>setFailed(true)}/>
      {!started && <button type="button" className="mv-start" aria-label="Bad Manners 뮤직비디오 재생" onClick={start}>
        <span><svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M9 4L28 16L9 28Z"/></svg></span>
      </button>}
    </div>
    {failed && <div role="status"><p>영상을 재생할 수 없습니다. 연결 상태를 확인해 주세요.</p>
      <button className="mv-retry" type="button" onClick={start}>다시 재생</button></div>}
  </>;
}
