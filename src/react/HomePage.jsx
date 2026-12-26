import {useEffect} from 'react';

function PhotoBooks(){
  return <section id="photobooks" className="container home-books" aria-labelledby="books-heading">
    <header><h2 id="books-heading">Photo Books</h2><a href="gallery.html">갤러리 전체 보기 →</a></header>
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
    <section className="container home-release-feature" aria-labelledby="home-release-heading">
      <div className="home-release-copy">
        <p className="section-kicker">LATEST RELEASE · {update.date}</p>
        <h2 id="home-release-heading">{album}</h2>
        <p className="home-release-track">{track.toUpperCase()}</p>
        {isFever && <p className="home-release-subtitle">THE HOTEL SOUNDTRACK</p>}
        <nav className="home-release-actions" aria-label="최신 앨범 바로가기">
          <a className="btn" href={update.href}>ALBUM DETAILS</a>
          {isFever && <a className="btn secondary" href={update.href+'#music-video'}>WATCH MV</a>}
          <a className="btn secondary" href={listenHref}>LISTEN</a>
          {isFever && <a className="btn secondary" href={update.href+'#highlight-medley'}>HIGHLIGHT MEDLEY</a>}
        </nav>
      </div>
      {isFever && <a className="home-release-image" href={update.href} aria-label="FEVER 앨범 아카이브"><img src="assets/images/fever/008.webp" alt="NIGHT FEVER · HIGH CLASS 단체 콘셉트 사진" width="1536" height="1024" loading="lazy" decoding="async"/></a>}
    </section>
  );
}

function Hero() { return (<section className={"hero"}>{"\n"}<img alt={"NIGHT 단체 이미지"} className={"hero-image"} src={"assets/images/home-hero-night.webp"} width={"1672"} height={"941"} fetchPriority={"high"} decoding={"async"} />{"\n"}<div className={"hero-content"}>{"\n"}<p className={"eyebrow"}>{"Castle Entertainment · 5 Member Group"}</p>{"\n"}<h1 className={"hero-title"}>{"NIGHT"}</h1>{"\n"}<p className={"hero-debut"}>{"DEBUT · 2022.11.15"}</p>{"\n"}<p className={"hero-copy"}>{"강렬한 퍼포먼스와 도시적인 비주얼로 데뷔해, 앨범마다 새로운 음악과 무대를 선보여온 5인조 아이돌 그룹."}</p>{"\n"}<p className={"hero-slogan"}>{"WHEN THE NIGHT FALLS, WE SHINE."}</p>{"\n"}<div className={"cta-row"}>{"\n"}<a className={"btn"} href={"#members"}>{"MEET THE MEMBERS"}</a>{"\n"}<a className="btn secondary" href="#photobooks">PHOTO BOOKS</a><a className={"btn secondary"} href={"fanclub.html"}>{"OFFICIAL FANCLUB"}</a>{"\n"}</div>{"\n"}</div>{"\n"}</section>); }

function About() { return (<section className={"section"}>{"\n"}<div className={"container about-grid reveal"}>{"\n"}<div className={"about-visual"}><img alt={"NIGHT 멤버 프로필 이미지"} src={"assets/images/home-about-night.webp"} width={"512"} height={"341"} loading={"lazy"} decoding={"async"} /></div>{"\n"}<div className={"about-copy"}>{"\n"}<span className={"section-kicker"}>{"About NIGHT"}</span>{"\n"}<h2 className={"section-title"}>{"The irreplaceable idols."}</h2>{"\n"}<p>{"NIGHT는 CASTLE Entertainment 소속의 5인조 아이돌 그룹이다."}</p>{"\n"}<details className="home-about-more"><summary>그룹 이야기</summary><p>{"데뷔 초반 섹시 콘셉트와 강렬한 무대 장악력을 앞세워, 데뷔 약 10일 만에 Billboard Global Excl. U.S.에 처음 진입하며 빠르게 주목받았다."}</p>{"\n"}<p>{"이후 다양한 음악과 콘셉트를 선보이며, 서로 다른 다섯 멤버의 개성을 하나의 무대 위에서 NIGHT만의 스타일로 만들어왔다."}</p></details>{"\n"}<div style={{margin:"24px 0 30px"}}><a className={"btn secondary"} href={"about-night.html"}>{"ABOUT NIGHT →"}</a></div>{"\n"}<div className={"stats"}><div className={"stat"}><strong>{"5"}</strong><span>{"CURRENT MEMBERS"}</span></div><div className={"stat"}><strong>{"10D"}</strong><span>{"TO BILLBOARD ENTRY"}</span></div><div className={"stat"}><strong>{"2022—"}</strong><span>{"SINCE DEBUT"}</span></div></div>{"\n"}</div></div></section>); }

function Members() { return (<section className={"section"} id={"members"}><div className={"container"}><div className={"section-head reveal"}><div><span className={"section-kicker"}>{"Current Line-up"}</span><h2 className={"section-title"}>{"Members"}</h2></div><p className={"section-desc"}>{"멤버 사진을 선택하면 프로필과 개인 활동을 볼 수 있어요."}</p></div><div className={"member-grid"}><a className={"member-card reveal"} href={"member-doha.html"}><img alt={"윤도하"} src={"assets/images/home-profile-doha.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Leader · Sub Rapper"}</div><h3 className={"member-name"}>{"윤도하"}</h3><div className={"member-eng"}>{"YOON DOHA"}</div></div></a><a className={"member-card reveal"} href={"member-woohyun.html"}><img alt={"성우현"} src={"assets/images/home-profile-woohyun.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Main Dancer"}</div><h3 className={"member-name"}>{"성우현"}</h3><div className={"member-eng"}>{"SUNG WOOHYUN"}</div></div></a><a className={"member-card reveal"} href={"member-jiwoo.html"}><img alt={"천지우"} src={"assets/images/home-profile-jiwoo.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Center · Main Rapper"}</div><h3 className={"member-name"}>{"천지우"}</h3><div className={"member-eng"}>{"CHEON JIWOO"}</div></div></a><a className={"member-card reveal"} href={"member-ihwan.html"}><img alt={"박이환"} src={"assets/images/home-profile-ihwan.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Main Vocal"}</div><h3 className={"member-name"}>{"박이환"}</h3><div className={"member-eng"}>{"PARK IHWAN"}</div></div></a><a className={"member-card reveal"} href={"member-taehoon.html"}><img alt={"유태훈"} src={"assets/images/home-profile-taehoon.webp"} width={"1122"} height={"1402"} loading={"lazy"} decoding={"async"} /><div className={"member-info"}><div className={"member-role"}>{"Lead Vocal · Maknae"}</div><h3 className={"member-name"}>{"유태훈"}</h3><div className={"member-eng"}>{"YOO TAEHOON"}</div></div></a></div></div></section>); }

function ArchiveLinks() { return (<section className={"section home-archive"}><div className={"container"}><div className={"section-head reveal"}><div><span className={"section-kicker"}>{"Explore NIGHT"}</span><h2 className={"section-title"}>{"Archive"}</h2></div><p className={"section-desc"}>{"앨범과 무대부터 멤버들의 일상까지, 주제별로 둘러보세요."}</p></div><div className={"home-archive-grid"}><a className={"home-archive-card reveal"} href={"discography.html"}><span className={"archive-no"}>{"01"}</span><small>{"MUSIC"}</small><h3>{"Discography"}</h3><p>{"발매일, 타이틀곡과 트랙리스트를 포함한 NIGHT의 앨범을 만나보세요."}</p><strong>{"VIEW DISCOGRAPHY →"}</strong></a><a className={"home-archive-card reveal"} href={"history.html"}><span className={"archive-no"}>{"02"}</span><small>{"TIMELINE"}</small><h3>{"History"}</h3><p>{"데뷔부터 앨범, 공연, 팬클럽 활동까지 NIGHT의 주요 순간을 시간순으로 확인하세요."}</p><strong>{"VIEW HISTORY →"}</strong></a><a className={"home-archive-card reveal"} href={"listen.html"}><span className={"archive-no"}>{"03"}</span><small>{"TITLE TRACKS"}</small><h3>{"Listen"}</h3><p>{"발매 순서대로 NIGHT의 타이틀곡을 듣고 각 음원의 정보를 확인하세요."}</p><strong>{"LISTEN NOW →"}</strong></a><a className={"home-archive-card reveal"} href={"gallery.html"}><span className={"archive-no"}>{"04"}</span><small>{"OFFICIAL PHOTOS"}</small><h3>{"Gallery"}</h3><p>{"콘셉트 포토와 활동 사진, 다양한 공식 비주얼을 모아보세요."}</p><strong>{"VIEW GALLERY →"}</strong></a><a className={"home-archive-card home-contents-card reveal"} href={"contents.html"}><span className={"archive-no"}>{"05"}</span><small>{"ORIGINALS · VLOG · TRAVEL · BEHIND"}</small><h3>{"Contents"}</h3><p>{"자체 콘텐츠와 브이로그, 여행, 비하인드, 팬미팅까지 무대 밖 NIGHT의 이야기를 만나보세요."}</p><strong>{"EXPLORE CONTENTS →"}</strong></a><a className={"home-archive-card reveal"} href={"notice.html"}><span className={"archive-no"}>{"06"}</span><small>{"OFFICIAL UPDATES"}</small><h3>{"Notice"}</h3><p>{"앨범, 공연, 팬클럽과 사이트 업데이트 등 NIGHT의 공식 소식을 확인하세요."}</p><strong>{"VIEW NOTICE →"}</strong></a></div><div className={"home-archive-shortcuts"}><a className={"home-era-shortcut reveal"} href={"era-archive.html"}><span><small>{"NIGHT TIMELINE"}</small><strong>{"Every era. One continuous night."}</strong></span><b>{"EXPLORE THE TIMELINE →"}</b></a><a className={"home-era-shortcut home-awards-shortcut reveal"} href={"awards.html"}><span><small>{"CAREER · 2022—2029"}</small><strong>{"Awards & Achievements"}</strong></span><b>{"VIEW ACHIEVEMENTS →"}</b></a></div></div></section>); }

function Fanclub() { return (<section className={"section-tight home-fanclub"}><div className={"container fanclub-banner fanclub-evolution reveal"}><img alt={"NIGHT 공식 응원봉 Ver.1에서 Ver.2 LUNA ORBIT으로 이어지는 디자인 변화"} src={"assets/images/md/lightstick-v2/night-lightstick-v2-07-design-evolution.webp"} width={"1792"} height={"1024"} loading={"lazy"} decoding={"async"} /><div className={"fanclub-copy"}><span className={"section-kicker"}>{"Official Fanclub · LUNA"}</span><h3>{"Under the same night."}</h3><p>{"NIGHT와 LUNA가 함께해온 시간 속에서 공식 응원봉도 새로운 모습으로 이어졌다. Ver.1에서 Ver.2 LUNA ORBIT으로 이어지는 디자인의 변화를 만나보세요."}</p><a className={"btn"} href={"fanclub.html"}>{"ENTER FANCLUB"}</a></div></div></section>); }

function HomeGuide({updates}){return <section className="section-tight home-guide"><div className="container"><div className="home-guide-intro"><span className="section-kicker">SEARCH NIGHT</span><h2>아카이브 검색</h2><form action="archive.html" role="search"><label htmlFor="home-query">사이트 검색</label><div><input id="home-query" type="search" name="q" placeholder="앨범·멤버·콘텐츠 이름"/><button type="submit">검색 →</button></div></form></div><div className="home-updates"><div className="section-head"><div><span className="section-kicker">LATEST UPDATES</span><h2>최근 공식 공지</h2></div><a href="notice.html">전체 공지 →</a></div><ul>{updates.map(item=><li key={item.id}><a href={item.href}><span>{item.date}</span><strong>{item.title}</strong><span aria-hidden="true">↗</span></a></li>)}</ul></div></div></section>;}
export function HomePage({updates=[]}) {
  useEffect(() => {
    const elements = document.querySelectorAll("#night-react-root .reveal");
    if (!("IntersectionObserver" in window)) { elements.forEach(el => el.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), {threshold:0.12});
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return <main><Hero/><ReleaseLinks update={updates.find(item=>item.release)}/><About/><Members/><HomeGuide updates={updates}/><ArchiveLinks/><PhotoBooks/><EditorialFeature/><Fanclub/></main>;
}
