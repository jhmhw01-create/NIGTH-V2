import {useEffect,useRef,useState} from 'react';

function PhotoBooks(){
  return <section id="photobooks" className="container home-books" aria-labelledby="books-heading">
    <header><div><span className="section-kicker">VISUAL ARCHIVE · 01</span><h2 id="books-heading">Photo Books</h2></div><a href="gallery.html">갤러리 전체 보기 →</a></header>
    <div className="book-grid">
      <article>
        <a href="code-night.html">
          <img src="assets/images/code-night/ch01-08.webp" width="1536" height="1024" alt="휘장 아래 계단에 선 다섯 멤버" loading="lazy" decoding="async"/>
          <h3>CODE : NIGHT</h3>
        </a>
        <div><a href="code-night.html">화보집 34쪽 →</a><a href="code-night-behind.html">비하인드 8컷 →</a></div>
      </article>
      <article>
        <a href="wolhaya.html">
          <img src="assets/images/wolhaya/01.webp" width="1800" height="1200" alt="달빛 아래 한복 차림의 NIGHT" loading="lazy" decoding="async"/>
          <h3>月下夜 <small>월하야</small></h3>
        </a>
        <div><a href="wolhaya.html">화보집 52쪽 →</a><a href="wolhaya-behind.html">비하인드 21컷 →</a></div>
      </article>
    </div>
  </section>;
}

function EditorialFeature(){return <section className="section home-editorial"><div className="container home-editorial-inner"><div><span className="section-kicker">NIGHT EDITORIAL</span><h2>FIVE VOICES</h2></div><div><p>다섯 멤버가 말하는 지금의 NIGHT. 무대 위의 모습과 무대 밖의 시간을 인터뷰에서 만나보세요.</p><a className="btn" href="five-voices.html">READ THE INTERVIEW →</a></div></div></section>;}

function ReleaseLinks({update}) {
  if (!update?.release) return null;
  const {album, track, listenHref} = update.release;
  const isFever = update.href === 'fever-2031.html';
  return (
    <nav className="container home-release home-release-feature" aria-label="최신 앨범">
      <a className="home-release-identity" href={update.href}><span>NEW ALBUM</span><strong>{album}</strong><span>{track}</span></a>
      <div className="home-release-actions">
        <a className="btn" href={update.href}>ALBUM DETAILS</a>
        {isFever && <a className="btn secondary" href={update.href+'#music-video'}>WATCH MV</a>}
        <a className="btn secondary" href={listenHref}>{track} 듣기</a>
        {isFever && <a className="btn secondary" href={update.href+'#highlight-medley'}>HIGHLIGHT MEDLEY</a>}
      </div>
    </nav>
  );
}

const v3Campaigns=[
  {id:'night',number:'01',label:'NIGHT',sub:'OFFICIAL ARTIST',src:'assets/images/home-hero-night.webp',width:1672,height:941,alt:'NIGHT 공식 단체 이미지',eyebrow:'CASTLE ENTERTAINMENT · 5 MEMBER GROUP',title:'WHEN THE NIGHT FALLS, WE SHINE.',description:'강렬한 퍼포먼스와 도시적인 비주얼로 데뷔해, 앨범마다 새로운 음악과 무대를 선보여온 5인조 아이돌 그룹.',href:'about-night.html',action:'DISCOVER NIGHT'},
  {id:'fever',number:'02',label:'FEVER',sub:'THE HOTEL SOUNDTRACK',src:'assets/images/fever/008.webp',width:1536,height:1024,alt:'FEVER HIGH CLASS NIGHT 단체 콘셉트 포토',eyebrow:'2031.05.19 · NEW ALBUM',title:'FEVER',description:'THE HOTEL SOUNDTRACK. 타이틀곡 Bad Manners와 여덟 곡으로 이어지는 NIGHT의 또 다른 밤.',href:'fever-2031.html',action:'VIEW THE ALBUM'},
  {id:'luna',number:'03',label:'LUNA',sub:'NIGHT FLIGHT',src:'assets/images/luna9/LUNA_9TH_NIGHT_FLIGHT_19_OFFICIAL_RECRUITMENT_POSTER.webp',width:1024,height:1536,alt:'LUNA 9기 NIGHT FLIGHT 공식 모집 포스터',eyebrow:'2031.11.20 · 9TH MEMBERSHIP',title:'NIGHT FLIGHT',description:'Beyond the dawn, we fly together. 새벽을 넘어, 우리는 함께 날아갑니다.',href:'luna9.html',action:'VIEW LUNA MEMBERSHIP'}
];

function Hero(){
  const [selected,setSelected]=useState(0);
  const campaign=v3Campaigns[selected];
  const selectionTicket=useRef(0);
  useEffect(()=>{
    for(const item of v3Campaigns.slice(1)){const image=new Image();image.fetchPriority='low';image.src=item.src;image.decode().catch(()=>{});}
  },[]);
  function chooseCampaign(index){
    const ticket=++selectionTicket.current;
    if(index===selected)return;
    const image=new Image();image.src=v3Campaigns[index].src;
    image.decode().catch(()=>{}).then(()=>{if(ticket===selectionTicket.current)setSelected(index);});
  }
  return <section className="hero v3-hero" aria-label="NIGHT 공식 아티스트와 주요 활동" data-campaign={campaign.id}>
    <figure className="v3-hero-photo">
      <img alt={campaign.alt} className="hero-image" src={campaign.src} width={campaign.width} height={campaign.height} fetchPriority="high" decoding="async"/>
      <figcaption><span>CASTLE ENTERTAINMENT / NIGHT</span><span>{campaign.number} — 03</span></figcaption>
    </figure>
    <div className="hero-content" aria-live="polite">
      <p className="eyebrow">NIGHT · OFFICIAL WEBSITE</p>
      <h1 className="hero-title"><img className="hero-official-logo" src="assets/images/branding/NIGHT_OFFICIAL_LOGO_VER2_ORIGINAL_SILVER.png" width="2048" height="682" alt="" decoding="async"/><span className="night-logo-text">NIGHT</span></h1>
      <div className="v3-hero-editorial">
        <p className="v3-campaign-eyebrow">{campaign.eyebrow}</p>
        <h2 className="v3-campaign-title">{campaign.title}</h2>
        <p className="hero-copy">{campaign.description}</p>
        <a className="v3-campaign-link" href={campaign.href}>{campaign.action}<span aria-hidden="true">↗</span></a>
      </div>
      <p className="hero-debut">DEBUT · 2022.11.15</p>
      <div className="cta-row">
        <a className="btn" href="#members">MEET THE MEMBERS</a>
        <a className="btn secondary" href="#photobooks">PHOTO BOOKS</a><a className="btn secondary" href="fanclub.html">OFFICIAL FANCLUB</a>
      </div>
    </div>
    <div className="v3-campaign-controls" role="group" aria-label="공식 콘텐츠 선택">
      {v3Campaigns.map((item,i)=><button key={item.id} type="button" aria-pressed={selected===i} onClick={()=>chooseCampaign(i)}><span className="v3-campaign-num">{item.number}</span><span className="v3-campaign-label"><strong>{item.label}</strong><small>{item.sub}</small></span><span className="v3-campaign-indicator" aria-hidden="true">{selected===i?'●':'○'}</span></button>)}
    </div>
  </section>;
}

function About() { return (<section className={"section"}>{"\n"}<div className={"container about-grid reveal"}>{"\n"}<div className={"about-visual"}><img alt={"NIGHT 멤버 프로필 이미지"} src={"assets/images/home-about-night.webp"} width={"512"} height={"341"} loading={"lazy"} decoding={"async"} /></div>{"\n"}<div className={"about-copy"}>{"\n"}<span className={"section-kicker"}>{"About NIGHT"}</span>{"\n"}<h2 className={"section-title"}>{"The irreplaceable idols."}</h2>{"\n"}<p>{"NIGHT는 CASTLE Entertainment 소속의 5인조 아이돌 그룹이다."}</p>{"\n"}<details className="home-about-more"><summary>그룹 이야기</summary><p>{"데뷔 초반 섹시 콘셉트와 강렬한 무대 장악력을 앞세워, 데뷔 약 10일 만에 Billboard Global Excl. U.S.에 처음 진입하며 빠르게 주목받았다."}</p>{"\n"}<p>{"이후 다양한 음악과 콘셉트를 선보이며, 서로 다른 다섯 멤버의 개성을 하나의 무대 위에서 NIGHT만의 스타일로 만들어왔다."}</p></details>{"\n"}<div style={{margin:"24px 0 30px"}}><a className={"btn secondary"} href={"about-night.html"}>{"ABOUT NIGHT →"}</a></div>{"\n"}<div className={"stats"}><div className={"stat"}><strong>{"5"}</strong><span>{"CURRENT MEMBERS"}</span></div><div className={"stat"}><strong>{"10D"}</strong><span>{"TO BILLBOARD ENTRY"}</span></div><div className={"stat"}><strong>{"2022—"}</strong><span>{"SINCE DEBUT"}</span></div></div>{"\n"}</div></div></section>); }

function Members() { return (<section className={"section"} id={"members"}><div className={"container"}><div className={"section-head reveal"}><div><span className={"section-kicker"}>{"Current Line-up"}</span><h2 className={"section-title"}>{"Members"}</h2></div><div className="v3-roster-intro"><p className={"section-desc"}>{"멤버 사진을 선택하면 프로필과 개인 활동을 볼 수 있어요."}</p><a className="v3-campaign-link" href="about-night.html#members">VIEW ALL PROFILES <span aria-hidden="true">↗</span></a></div></div><div className={"member-grid"}><a className={"member-card reveal"} href={"member-doha.html"}><img alt={"윤도하"} src={"assets/images/home-profile-doha.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Leader · Sub Rapper"}</div><h3 className={"member-name"}>{"윤도하"}</h3><div className={"member-eng"}>{"YOON DOHA"}</div></div></a><a className={"member-card reveal"} href={"member-woohyun.html"}><img alt={"성우현"} src={"assets/images/home-profile-woohyun.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Main Dancer"}</div><h3 className={"member-name"}>{"성우현"}</h3><div className={"member-eng"}>{"SUNG WOOHYUN"}</div></div></a><a className={"member-card reveal"} href={"member-jiwoo.html"}><img alt={"천지우"} src={"assets/images/home-profile-jiwoo.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Center · Main Rapper"}</div><h3 className={"member-name"}>{"천지우"}</h3><div className={"member-eng"}>{"CHEON JIWOO"}</div></div></a><a className={"member-card reveal"} href={"member-ihwan.html"}><img alt={"박이환"} src={"assets/images/home-profile-ihwan.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Main Vocal"}</div><h3 className={"member-name"}>{"박이환"}</h3><div className={"member-eng"}>{"PARK IHWAN"}</div></div></a><a className={"member-card reveal"} href={"member-taehoon.html"}><img alt={"유태훈"} src={"assets/images/home-profile-taehoon.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Lead Vocal · Maknae"}</div><h3 className={"member-name"}>{"유태훈"}</h3><div className={"member-eng"}>{"YOO TAEHOON"}</div></div></a></div></div></section>); }

function ArchiveLinks() { return (<section className={"section home-archive"}><div className={"container"}><div className={"section-head reveal"}><div><span className={"section-kicker"}>{"Explore NIGHT"}</span><h2 className={"section-title"}>{"Archive"}</h2></div><p className={"section-desc"}>{"앨범과 무대부터 멤버들의 일상까지, 주제별로 둘러보세요."}</p></div><div className={"home-archive-grid"}><a className={"home-archive-card reveal"} href={"discography.html"}><img className="v3-archive-image" src="assets/images/fever/008.webp" alt="FEVER 앨범 콘셉트 사진" loading="lazy" decoding="async" width="1536" height="1024"/><span className={"archive-no"}>{"01"}</span><small>{"MUSIC"}</small><h3>{"Discography"}</h3><p>{"발매일, 타이틀곡과 트랙리스트를 포함한 NIGHT의 앨범을 만나보세요."}</p><strong>{"VIEW DISCOGRAPHY →"}</strong></a><a className={"home-archive-card reveal"} href={"history.html"}><img className="v3-archive-image" src="assets/images/home-about-night.webp" alt="NIGHT 공식 그룹 이미지" loading="lazy" decoding="async" width="512" height="341"/><span className={"archive-no"}>{"02"}</span><small>{"TIMELINE"}</small><h3>{"History"}</h3><p>{"데뷔부터 앨범, 공연, 팬클럽 활동까지 NIGHT의 주요 순간을 시간순으로 확인하세요."}</p><strong>{"VIEW HISTORY →"}</strong></a><a className={"home-archive-card reveal"} href={"listen.html"}><img className="v3-archive-image" src="assets/images/fever/097.webp" alt="BAD MANNERS 뮤직비디오 스틸컷" loading="lazy" decoding="async" width="1600" height="669"/><span className={"archive-no"}>{"03"}</span><small>{"TITLE TRACKS"}</small><h3>{"Listen"}</h3><p>{"발매 순서대로 NIGHT의 타이틀곡을 듣고 각 음원의 정보를 확인하세요."}</p><strong>{"LISTEN NOW →"}</strong></a><a className={"home-archive-card reveal"} href={"gallery.html"}><img className="v3-archive-image" src="assets/images/code-night/ch01-08.webp" alt="CODE : NIGHT 화보" loading="lazy" decoding="async" width="1536" height="1024"/><span className={"archive-no"}>{"04"}</span><small>{"OFFICIAL PHOTOS"}</small><h3>{"Gallery"}</h3><p>{"콘셉트 포토와 활동 사진, 다양한 공식 비주얼을 모아보세요."}</p><strong>{"VIEW GALLERY →"}</strong></a><a className={"home-archive-card home-contents-card reveal"} href={"contents.html"}><img className="v3-archive-image" src="assets/images/five-voices/after-interview.webp" alt="FIVE VOICES 인터뷰 후 단체 사진" loading="lazy" decoding="async"/><span className={"archive-no"}>{"05"}</span><small>{"ORIGINALS · VLOG · TRAVEL · BEHIND"}</small><h3>{"Contents"}</h3><p>{"자체 콘텐츠와 브이로그, 여행, 비하인드, 팬미팅까지 무대 밖 NIGHT의 이야기를 만나보세요."}</p><strong>{"EXPLORE CONTENTS →"}</strong></a><a className={"home-archive-card reveal"} href={"notice.html"}><img className="v3-archive-image" src="assets/images/luna9/LUNA_9TH_NIGHT_FLIGHT_19_OFFICIAL_RECRUITMENT_POSTER.webp" alt="LUNA 9기 NIGHT FLIGHT 공식 모집 포스터" loading="lazy" decoding="async" width="1024" height="1536"/><span className={"archive-no"}>{"06"}</span><small>{"OFFICIAL UPDATES"}</small><h3>{"Notice"}</h3><p>{"앨범, 공연, 팬클럽과 사이트 업데이트 등 NIGHT의 공식 소식을 확인하세요."}</p><strong>{"VIEW NOTICE →"}</strong></a></div><div className={"home-archive-shortcuts"}><a className={"home-era-shortcut reveal"} href={"era-archive.html"}><span><small>{"NIGHT TIMELINE"}</small><strong>{"Every era. One continuous night."}</strong></span><b>{"EXPLORE THE TIMELINE →"}</b></a><a className={"home-era-shortcut home-awards-shortcut reveal"} href={"awards.html"}><span><small>{"CAREER · 2022—2029"}</small><strong>{"Awards & Achievements"}</strong></span><b>{"VIEW ACHIEVEMENTS →"}</b></a></div></div></section>); }

function Fanclub() { return (<section className={"section-tight home-fanclub"}><div className={"container fanclub-banner fanclub-evolution reveal"}><img alt={"NIGHT 공식 응원봉 Ver.1에서 Ver.2 LUNA ORBIT으로 이어지는 디자인 변화"} src={"assets/images/md/lightstick-v2/night-lightstick-v2-07-design-evolution.webp"} width={"1792"} height={"1024"} loading={"lazy"} decoding={"async"} /><div className={"fanclub-copy"}><span className={"section-kicker"}>{"Official Fanclub · LUNA"}</span><img className="v3-luna-logo" src="assets/images/branding/LUNA_OFFICIAL_LOGO_PRIMARY_TRANSPARENT.png" alt="LUNA 공식 팬클럽" width="1254" height="1254" loading="lazy" decoding="async"/><h3>{"Under the same night."}</h3><p>{"NIGHT와 LUNA가 함께해온 시간 속에서 공식 응원봉도 새로운 모습으로 이어졌다. Ver.1에서 Ver.2 LUNA ORBIT으로 이어지는 디자인의 변화를 만나보세요."}</p><div className="v3-luna-actions"><a className={"btn"} href={"fanclub.html"}>{"ENTER FANCLUB"}</a><a className="btn secondary" href="luna9.html">NIGHT FLIGHT ↗</a></div></div></div></section>); }

function HomeGuide({updates}){return <section className="section-tight home-guide"><div className="container"><div className="home-guide-intro"><span className="section-kicker">SEARCH NIGHT</span><h2>아카이브 검색</h2><form action="archive.html" role="search"><label htmlFor="home-query">사이트 검색</label><div><input id="home-query" type="search" name="q" placeholder="앨범·멤버·콘텐츠 이름"/><button type="submit">검색 →</button></div></form></div><div className="home-updates"><div className="section-head"><div><span className="section-kicker">LATEST UPDATES</span><h2>최근 공식 공지</h2></div><a href="notice.html">전체 공지 →</a></div><ul>{updates.map(item=><li key={item.id}><a href={item.href}><span>{item.date}</span><strong>{item.title}</strong><span aria-hidden="true">↗</span></a></li>)}</ul></div></div></section>;}
export function HomePage({updates=[]}) {
  useEffect(() => {
    const elements = document.querySelectorAll("#night-react-root .reveal");
    if (!("IntersectionObserver" in window)) { elements.forEach(el => el.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), {threshold:0.12});
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return <main><ReleaseLinks update={updates.find(item=>item.release)}/><Hero/><HomeGuide updates={updates}/><PhotoBooks/><About/><Members/><EditorialFeature/><ArchiveLinks/><Fanclub/></main>;
}
