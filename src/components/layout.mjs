export const navigation = [
  ['HOME', 'index.html'], ['ABOUT', 'about-night.html'], ['MEMBERS', 'about-night.html#members'],
  ['DISCOGRAPHY', 'discography.html'], ['HISTORY', 'history.html'],
  ['LISTEN', 'listen.html'], ['GALLERY', 'gallery.html'],
  ['CONTENTS', 'contents.html'], ['ARCHIVE', 'archive.html'],
  ['NOTICE', 'notice.html'], ['FANCLUB', 'fanclub.html']
];
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const siteUrl = 'https://jhmhw01-create.github.io/NIGTH-V2/';
const defaultDescription = 'NIGHT 공식 홈페이지. 그룹과 멤버, 음악, 공연, LUNA 및 공식 콘텐츠를 확인하세요.';
const defaultImage = siteUrl + 'assets/images/home-hero-night.webp';
const favicon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23080812'/%3E%3Ctext x='32' y='44' text-anchor='middle' font-family='Georgia,serif' font-size='42' fill='%23eeeae2'%3EN%3C/text%3E%3C/svg%3E";

const routeDescriptions = {
  'index.html': 'NIGHT 공식 홈페이지. 최신 음악과 소식, 다섯 멤버의 프로필과 공식 콘텐츠를 만나보세요.',
  'about-night.html': 'NIGHT의 그룹 프로필, 음악과 퍼포먼스, 현재 멤버와 주요 활동을 소개합니다.',
  'discography.html': 'NIGHT의 앨범, 발매일, 타이틀곡과 트랙리스트를 발매 순서대로 소개합니다.',
  'history.html': 'NIGHT의 데뷔부터 현재까지 주요 앨범, 공연, 팬클럽과 활동 기록을 연도별로 확인하세요.',
  'listen.html': 'NIGHT의 주요 타이틀곡과 공식 음원을 발매 순서대로 들어보세요.',
  'gallery.html': 'NIGHT의 공식 콘셉트 포토, 공연과 활동 사진을 모아볼 수 있는 갤러리입니다.',
  'contents.html': 'NIGHT의 공식 영상, 에디토리얼, 비하인드와 다양한 콘텐츠를 확인하세요.',
  'archive.html': 'NIGHT 공식 사이트의 음악, 공연, 콘텐츠와 활동 페이지를 한곳에서 찾아보세요.',
  'notice.html': 'NIGHT의 앨범 발매, 공연, 팬클럽과 공식 활동 소식을 확인하세요.',
  'fanclub.html': 'NIGHT 공식 팬클럽 LUNA의 멤버십, 시즌그리팅, 응원봉과 팬 콘텐츠를 소개합니다.',
  'store.html': 'NIGHT 공식 MD와 라이프스타일 컬렉션을 둘러보세요.',
  'member-doha.html': 'NIGHT의 리더이자 서브래퍼 DOHA 윤도하의 공식 프로필을 소개합니다.',
  'member-woohyun.html': 'NIGHT의 메인댄서 WOOHYUN 성우현의 공식 프로필과 퍼포먼스를 소개합니다.',
  'member-jiwoo.html': 'NIGHT의 센터이자 메인래퍼 JIWOO 천지우의 공식 프로필을 소개합니다.',
  'member-ihwan.html': 'NIGHT의 메인보컬 IHWAN 박이환의 공식 프로필과 음악적 특징을 소개합니다.',
  'member-taehoon.html': 'NIGHT의 리드보컬이자 막내 TAEHOON 유태훈의 공식 프로필을 소개합니다.'
};

const metaTag = (head, key, attribute = 'name') => {
  const attributeName = String(attribute).toLowerCase();
  const target = String(key).toLowerCase();
  return (head.match(/<meta\b[^>]*>/gi) || []).find(item => {
    const normalized = item.toLowerCase();
    return normalized.includes(attributeName + '="' + target + '"') || normalized.includes(attributeName + "='" + target + "'");
  });
};
const metaContent = (head, key, attribute = 'name') => {
  const match = metaTag(head, key, attribute)?.match(/\bcontent=(["'])(.*?)\1/i);
  return match?.[2] || '';
};
const hasMeta = (head, key, attribute = 'name') => Boolean(metaTag(head, key, attribute));
const cleanTitle = title => String(title)
  .replace(/\s+[—|-]\s+NIGHT(?:\s+Official(?:\s+Website)?)?$/i, '')
  .replace(/\s+[—|-]\s+NIGHT\s+Official\s+Fanclub$/i, '')
  .trim();
const descriptionFor = (page, title) => {
  const route = page.route || 'index.html';
  if (routeDescriptions[route]) return routeDescriptions[route];
  const subject = cleanTitle(title);
  if (subject && subject.toUpperCase() !== 'NIGHT') return subject + '에 관한 NIGHT 공식 페이지입니다. 관련 정보와 공식 콘텐츠를 확인하세요.';
  return defaultDescription;
};

export function enhanceHead(page) {
  const head = page.headHtml || '';
  const route = page.route === 'index.html' ? '' : page.route;
  const canonical = new URL(route, siteUrl).href;
  const title = (head.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || 'NIGHT — Official Website').replace(/<[^>]*>/g, '').trim();
  const authoredDescription = metaContent(head, 'description');
  const description = authoredDescription || descriptionFor(page, title);
  const tags = [];

  if (!authoredDescription) tags.push('<meta name="description" content="' + escape(description) + '"/>');
  if (!/<link\b[^>]*rel=["'][^"']*\bcanonical\b[^"']*["']/i.test(head)) tags.push('<link rel="canonical" href="' + escape(canonical) + '"/>');
  if (!hasMeta(head, 'og:type', 'property')) tags.push('<meta property="og:type" content="website"/>');
  if (!hasMeta(head, 'og:locale', 'property')) tags.push('<meta property="og:locale" content="ko_KR"/>');
  if (!hasMeta(head, 'og:site_name', 'property')) tags.push('<meta property="og:site_name" content="NIGHT"/>');
  if (!hasMeta(head, 'og:title', 'property')) tags.push('<meta property="og:title" content="' + escape(title) + '"/>');
  if (!hasMeta(head, 'og:description', 'property')) tags.push('<meta property="og:description" content="' + escape(description) + '"/>');
  if (!hasMeta(head, 'og:url', 'property')) tags.push('<meta property="og:url" content="' + escape(canonical) + '"/>');
  if (!hasMeta(head, 'og:image', 'property')) tags.push('<meta property="og:image" content="' + escape(defaultImage) + '"/>');
  if (!hasMeta(head, 'og:image:type', 'property')) tags.push('<meta property="og:image:type" content="image/webp"/>');
  if (!hasMeta(head, 'og:image:width', 'property')) tags.push('<meta property="og:image:width" content="1672"/>');
  if (!hasMeta(head, 'og:image:height', 'property')) tags.push('<meta property="og:image:height" content="941"/>');
  if (!hasMeta(head, 'og:image:alt', 'property')) tags.push('<meta property="og:image:alt" content="NIGHT 공식 단체 이미지"/>');
  if (!hasMeta(head, 'twitter:card')) tags.push('<meta name="twitter:card" content="summary_large_image"/>');
  if (!hasMeta(head, 'twitter:title')) tags.push('<meta name="twitter:title" content="' + escape(title) + '"/>');
  if (!hasMeta(head, 'twitter:description')) tags.push('<meta name="twitter:description" content="' + escape(description) + '"/>');
  if (!hasMeta(head, 'twitter:image')) tags.push('<meta name="twitter:image" content="' + escape(defaultImage) + '"/>');
  if (!hasMeta(head, 'theme-color')) tags.push('<meta name="theme-color" content="#080812"/>');
  if (!hasMeta(head, 'color-scheme')) tags.push('<meta name="color-scheme" content="dark"/>');
  if (!/<link\b[^>]*rel=["'][^"']*\bicon\b[^"']*["']/i.test(head)) tags.push('<link rel="icon" href="' + favicon + '"/>');

  if (!tags.length) return head;
  const block = '\n' + tags.join('\n') + '\n';
  const stylesheet = head.search(/<link\b[^>]*rel=["']stylesheet["']/i);
  return stylesheet >= 0 ? head.slice(0, stylesheet) + block + head.slice(stylesheet) : head + block;
}

export function Header({route, activeNav}) {
  const links = navigation.map(([title, href]) => {
    const active = activeNav === title || (!activeNav && route === href);
    return '<a href="' + escape(href) + '"' + (active ? ' aria-current="page"' : '') + '>' + title + '</a>';
  }).join('\n');
  return '<header class="site-header"><nav class="nav container"><a class="brand night-brand-logo" href="index.html" aria-label="NIGHT 공식 홈페이지"><img src="assets/images/branding/NIGHT_OFFICIAL_LOGO_VER2_ORIGINAL_SILVER.png" width="2048" height="682" alt="NIGHT" loading="lazy" decoding="async"/></a><button class="menu-toggle" aria-label="메뉴 열기" type="button">☰</button><div class="nav-links">' + links + '</div></nav></header>';
}
export function Footer() {
  return '<footer class="site-footer"><div class="footer-inner container"><span>© CASTLE ENTERTAINMENT. ALL RIGHTS RESERVED.</span><a href="index.html">BACK TO HOME</a></div></footer>';
}
export function PageLayout(page) {
  return '<!DOCTYPE html>\n<html ' + page.htmlAttributes + '>\n<head>' + enhanceHead(page) + '</head>\n<body ' + page.bodyAttributes + '>' + page.beforeHeaderHtml + Header(page) + page.contentHtml + Footer() + page.afterFooterHtml + '</body>\n</html>\n';
}
