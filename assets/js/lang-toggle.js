// =============================================================================
//  Language Toggle (KO / EN)
//  data-i18n="key" 속성을 가진 요소를 i18n 사전에 따라 텍스트 교체
// =============================================================================

const I18N = {
  ko: {
    "nav.home": "홈",
    "nav.research": "연구",
    "nav.publications": "논문",
    "nav.members": "구성원",
    "nav.news": "소식",
    "nav.activities": "활동사진",
    "nav.share": "자료실",
    "nav.contact": "오시는 길",

    "hero.cta_research": "연구 분야 보기",

    "home.about_title": "연구실 소개",
    "home.about_body": "전남대학교 빅데이터융합학과 구은호 교수 연구실은 딥러닝과 수학적 모델링을 바탕으로 인공지능과 데이터 사이언스를 연구합니다. 그래프의 연결 구조와 물리 법칙을 신경망에 반영하고, 금융 시장의 변동성과 기상 현상을 예측하는 모델을 설계합니다. 이론 분석과 실험을 통해 모델이 어떤 조건에서 신뢰할 만한 결과를 내는지 검증합니다.",
    "home.interests_title": "주요 연구 분야",
    "home.news_title": "최근 소식",
    "interests.gnn": "노드 간의 연결과 고차 상호작용을 학습하는 그래프 모델",
    "interests.financial-ai": "금융 시계열 분석과 시장 변동성 예측을 위한 딥러닝",
    "interests.pinn": "물리 법칙과 관측 데이터를 함께 활용하는 신경망",
    "interests.ai-applications": "위성 강수 추정, 이상 거래 탐지와 통계적 매칭",

    "research.title": "연구 분야",
    "research.intro": "관심 있는 분야를 선택하면 해당 프로젝트와 관련 논문으로 이동합니다.",

    "members.title": "구성원",
    "members.intro": "다양한 배경과 관심사를 가진 연구자들이 함께하고 있습니다.",

    "news.title": "소식",
    "news.intro": "연구실 공지사항과 세미나 일정을 확인하세요.",
    "contact.title": "오시는 길",
    "members.phd": "박사과정",
    "members.integrated": "석박통합과정",
    "members.ms": "석사과정",
    "members.undergrad": "학석사 연계과정",
    "members.undergrad_researcher": "학부연구생",
    "members.alumni": "졸업생",

    "pub.title": "논문",
    "pub.intro": "연구실에서 발표한 논문을 연도별로 모았습니다.",

    "footer.contact": "연락처",
    "footer.links": "바로가기"
  },

  en: {
    "nav.home": "Home",
    "nav.research": "Research",
    "nav.publications": "Publications",
    "nav.members": "Members",
    "nav.news": "News",
    "nav.activities": "Gallery",
    "nav.share": "Resources",
    "nav.contact": "Contact",

    "hero.cta_research": "Research",

    "home.about_title": "About the Lab",
    "home.about_body": "Led by Prof. Eun-Ho Koo, our group in the Department of Big Data Convergence at Chonnam National University studies deep learning and mathematical modeling. We explore how graph structure and physical laws can inform neural networks, with applications in financial forecasting and weather prediction. We use theory and experiments to test when these models can be trusted.",
    "home.interests_title": "Research areas",
    "home.news_title": "Latest news",
    "interests.gnn": "Learning from edges and higher-order interactions in graphs.",
    "interests.financial-ai": "Modeling financial time series and forecasting market volatility.",
    "interests.pinn": "Combining physical laws with observations to solve equations.",
    "interests.ai-applications": "Satellite rainfall estimates, illicit transaction detection and statistical matching.",

    "research.title": "Research",
    "research.intro": "Choose a research area to explore its projects and papers.",

    "members.title": "Members",
    "members.intro": "Researchers from diverse backgrounds and interests.",

    "news.title": "News",
    "news.intro": "Lab announcements, seminars and reading groups.",
    "contact.title": "Contact",
    "members.phd": "PhD Students",
    "members.integrated": "Integrated MS-PhD",
    "members.ms": "MS Students",
    "members.undergrad": "BS–MS Track",
    "members.undergrad_researcher": "Undergraduate Researchers",
    "members.alumni": "Alumni",

    "pub.title": "Publications",
    "pub.intro": "Selected publications by year.",

    "footer.contact": "Contact",
    "footer.links": "Links"
  }
};

(() => {
  const key = 'gulab.lang';
  const html = document.documentElement;
  const toggle = document.querySelector('.lang-toggle');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const header = document.querySelector('.site-header');
  let lang = 'ko';
  try {
    if (localStorage.getItem(key) === 'en') lang = 'en';
  } catch { /* Language switching still works when storage is disabled. */ }

  function applyLanguage() {
    html.lang = html.dataset.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const value = I18N[lang][el.dataset.i18n];
      if (value !== undefined) el.textContent = value;
    });
    document.querySelectorAll('[data-ko][data-en]').forEach(el => {
      el.textContent = el.dataset[lang] || el.dataset.ko;
    });
    toggle.setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 전환');
    menu.setAttribute('aria-label', lang === 'ko' ? '메뉴' : 'Menu');
    document.dispatchEvent(new CustomEvent('lab:language', { detail: lang }));
  }

  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  toggle.addEventListener('click', () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    try { localStorage.setItem(key, lang); } catch { /* Optional preference. */ }
    applyLanguage();
  });
  menu.addEventListener('click', () => showMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', () => showMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      showMenu(false);
      menu.focus();
    }
  });
  for (const event of ['click', 'focusin']) {
    document.addEventListener(event, e => {
      if (!header.contains(e.target)) showMenu(false);
    });
  }
  html.classList.add('js');
  applyLanguage();
})();
