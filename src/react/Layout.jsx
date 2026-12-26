import {useState, useRef, useEffect} from 'react';
import {navigation} from '../components/layout.mjs';

const menuSections = [
  {label:'HOME', names:['HOME']},
  {label:'PROFILE', names:['ABOUT','MEMBERS']},
  {label:'MUSIC', names:['DISCOGRAPHY','LISTEN']},
  {label:'ARCHIVE', names:['HISTORY','GALLERY','CONTENTS','ARCHIVE']},
  {label:'NOTICE', names:['NOTICE']},
  {label:'FANCLUB', names:['FANCLUB']}
];

export function Header({activeNav = 'HOME'}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const header = useRef(null);
  const menu = useRef(null);
  const closeGroups = except => menu.current?.querySelectorAll('details[open]').forEach(group=>{if(group!==except)group.open=false});
  useEffect(() => {
    const onOutside = event => {if(!header.current?.contains(event.target))closeGroups()};
    const onEscape = event => {
      if(event.key!=='Escape')return;
      const group=menu.current?.querySelector('details[open]');
      if(group&&!document.body.classList.contains('mobile-menu-open')){
        event.preventDefault();group.open=false;group.querySelector('summary')?.focus();
      }
    };
    const width=window.matchMedia('(max-width: 980px)');
    const onWidth = event => {if(!event.matches){setOpen(false);closeGroups()}};
    document.addEventListener('pointerdown',onOutside);
    document.addEventListener('keydown',onEscape);
    width.addEventListener('change',onWidth);
    return()=>{document.removeEventListener('pointerdown',onOutside);document.removeEventListener('keydown',onEscape);width.removeEventListener('change',onWidth)};
  }, []);
  useEffect(() => {
    if (!open) return;
    const navigationElement=menu.current;
    const background=[document.getElementById('night-main-content'),...document.querySelectorAll('.detail-navigation'),document.querySelector('.site-footer')].filter(Boolean);
    background.forEach(element=>{element.inert=true;});
    document.body.classList.add('mobile-menu-open');
    navigationElement?.querySelector('a')?.focus();
    const close = event => {
      if (event.key === 'Escape') {event.preventDefault();setOpen(false);closeGroups();toggle.current?.focus();return;}
      if(event.key!=='Tab')return;
      const controls=[toggle.current,...(navigationElement?.querySelectorAll('a, summary')??[])].filter(el=>el&&el.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.addEventListener('keydown',close);
    return () => {
      document.removeEventListener('keydown',close);
      document.body.classList.remove('mobile-menu-open');
      background.forEach(element=>{element.inert=false;});
    };
  },[open]);
  const linkFor = label => {
    const [,href]=navigation.find(entry=>entry[0]===label);
    return <a key={label} href={href} aria-current={label===activeNav?'page':undefined}
      onClick={()=>{setOpen(false);closeGroups()}}>{label}</a>;
  };
  return <header ref={header} className="site-header"><nav className="nav container" aria-label="주 메뉴">
    <a className="brand night-brand-logo" href="index.html" aria-label="NIGHT 공식 홈페이지"><img src="assets/images/branding/NIGHT_OFFICIAL_LOGO_VER2_ORIGINAL_SILVER.png" width="2048" height="682" alt="NIGHT" loading="lazy" decoding="async"/></a>
    <button ref={toggle} className="menu-toggle" type="button" aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open} aria-controls="night-navigation" onClick={() => {if(open)closeGroups();setOpen(!open)}}>{open?'×':'☰'}</button>
    <div ref={menu} id="night-navigation" className={'nav-links night-grouped-nav' + (open ? ' open' : '')}>
      {menuSections.map(({label,names}) => names.length===1 ? linkFor(names[0]) :
        <details className="night-nav-group" key={label} data-active={names.includes(activeNav)?'true':undefined}
          onToggle={event=>{if(event.currentTarget.open)closeGroups(event.currentTarget)}}>
          <summary>{label}<span aria-hidden="true" className="night-nav-chevron"></span></summary>
          <div className="night-nav-dropdown">{names.map(linkFor)}</div>
        </details>)}
    </div>
  </nav></header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="footer-inner container"><span>© CASTLE ENTERTAINMENT. ALL RIGHTS RESERVED.</span><a href="index.html">BACK TO HOME</a></div></footer>;
}
