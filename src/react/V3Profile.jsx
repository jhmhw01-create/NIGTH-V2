import {jiwooFilmography} from '../data/jiwooFilmography.mjs';
import memberSignatures from '../data/member-signatures.json';

const profiles=[
 {slug:'doha',number:'01',name:'DOHA',activities:[{title:'PLAY ON',kind:'VARIETY · SPORTS',href:'doha-play-on.html',src:'assets/images/DOHA-PLAY-ON/01-doha-play-on-temporary-member.webp',alt:'도하 PLAY ON 공식 기록'}]},
 {slug:'woohyun',number:'02',name:'WOOHYUN',activities:[{title:'NIGHT OFF',kind:'RADIO · 2027–2029',href:'woohyun-night-off.html',src:'assets/images/woohyun/radio/woohyun-night-off-01-on-air.webp',alt:'우현 NIGHT OFF 라디오 공식 기록'}]},
 {slug:'jiwoo',number:'03',name:'JIWOO',activities:[{title:'ACTING ARCHIVE',kind:'DRAMA · FILM',href:'jiwoo-acting.html',src:jiwooFilmography[0].images[0],alt:'지우 필모그래피 공식 이미지'}]},
 {slug:'ihwan',number:'04',name:'IHWAN',activities:[{title:'MUSICAL',kind:'STAGE · PHOTO',href:'ihwan-musical.html',src:'assets/images/ihwan/musical/ihwan-musical-01.webp',alt:'이환 뮤지컬 공식 기록'},{title:'GRADUATION',kind:'PERSONAL PHOTO',href:'ihwan-graduation.html',src:'assets/images/IHWAN_graduation/ihwan-graduation-photo.webp',alt:'이환 졸업 공식 사진'}]},
 {slug:'taehoon',number:'05',name:'TAEHOON',activities:[{title:'오늘의 풍경',kind:'1ST SOLO SINGLE · 3 TRACKS',href:'taehoon-todays-scenery.html',src:'assets/images/TAEHOON_solo_single/taehoon solo single album cover.webp',alt:'태훈 첫 솔로 싱글 오늘의 풍경 공식 커버'},{title:'CAMERA ON/OFF',kind:'EPISODE · 01–06',href:'taehoon-camera-on-off.html',src:'assets/images/taehoon-camera-on-off/ep-01/taehoon-camera-on-off-ep-01-01.webp',alt:'태훈의 카메라 ON/OFF 공식 기록'}]}
];
export function v3ProfileFor(route){return profiles.find(item=>route==='member-'+item.slug+'.html');}
export function V3ProfileTabs({member}){
 return <nav className="profile-member-tabs container v3-profile-tabs" aria-label="멤버 프로필 바로가기">
    <a className="profile-member-hub" href="about-night.html#members">ALL MEMBERS</a>
    {profiles.map(item=><a key={item.slug} href={'member-'+item.slug+'.html'} aria-current={member.slug===item.slug?'page':undefined}><img src={'assets/images/home-profile-'+item.slug+'.webp'} alt="" width="1122" height="1402" loading="lazy" decoding="async"/><span>{item.name}</span></a>)}
 </nav>;
}
export function V3PersonalHighlights({member}){
 return <section className="section-tight v3-personal-highlights" id="v3-personal-archive" aria-labelledby="v3-personal-heading"><div className="container">
   <header className="v3-personal-head"><div><span className="section-kicker">{member.name} · PERSONAL ARCHIVE</span><h2 id="v3-personal-heading">Beyond the Stage.</h2></div><p className="section-desc">멤버의 개인 활동과 공식 기록을 바로 만나보세요.</p></header>
   <div className={'v3-personal-grid'+(member.activities.length===1?' v3-single-highlight':'')}>
     {member.activities.map(activity=><a className="v3-personal-card" key={activity.href} href={activity.href}>
       <img src={activity.src} alt={activity.alt} loading="lazy" decoding="async"/>
       <div><span>{activity.kind}</span><h3>{activity.title}</h3><strong>VIEW ARCHIVE ↗</strong></div>
     </a>)}
   </div>
   <div className="v3-personal-more"><a href="luxury-brand-ambassador-2030.html">2030 LUXURY BRAND AMBASSADOR ↗</a><a href="five-voices.html">FIVE VOICES · INTERVIEW ↗</a></div>
 </div></section>;
}

export function V3MemberSignature({member}){
 const signature=memberSignatures[member.name];
 if(!signature)return null;
 return <figure className="v3-member-signature"><figcaption><span>OFFICIAL SIGNATURE</span><strong>{member.name}</strong></figcaption><img src={signature.white} alt={member.name+' 공식 사인'} width={signature.width} height={signature.height} decoding="async"/></figure>;
}
