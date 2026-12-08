
let works = [];
let lang = 'ko';
let filter = 'All';

const $ = id => document.getElementById(id);

const cats = [
  'All',
  'Painting',
  'Printmaking',
  'Media Art',
  'Interactive Art'
];

// 캡션 및 작품 설명 스타일
const style = document.createElement('style');

style.textContent = `
  .art-caption {
    margin-top: 18px;
    text-align: left;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.55;
    color: #171717;
  }

  .art-artist {
    margin-bottom: 5px;
  }

  .art-title {
    margin-bottom: 5px;
    font-weight: 700;
    letter-spacing: -0.04em;
  }

  .detail-caption {
    margin: 10px 0 25px;
    font-size: 20px;
    line-height: 1.5;
  }

  #dd {
    white-space: pre-wrap !important;
    overflow-wrap: break-word;
    font-size: 15px;
    line-height: 1.9;
    margin-top: 25px;
  }

  .thumb video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }

  .experience-link {
    display: block;
    padding: 16px;
    margin-top: 20px;
    background: #171717;
    color: #fff;
    text-align: center;
  }

  .experience-link:hover {
    background: #444;
  }
`;

document.head.append(style);

// 작품 캡션 만들기
function createCaption(w, detail = false) {

  const caption = document.createElement('div');

  caption.className = detail
    ? 'art-caption detail-caption'
    : 'art-caption';

  const artist = lang === 'ko'
    ? '박한주'
    : 'Hanju Park';

  const title = `〈${w.ko} ${w.en}〉`;

  const medium = lang === 'en'
    ? (w.mediumEn || w.medium)
    : w.medium;

  const fields = [
    [w.placeholder ? '' : artist, 'art-artist'],
    [title, 'art-title'],
    [w.year, 'art-year'],
    [medium, 'art-medium'],
    [w.size, 'art-size']
  ];

  fields.forEach(([value, className]) => {

    if (!value) return;

    const line = document.createElement('div');

    line.className = className;
    line.textContent = value;

    caption.append(line);

  });

  return caption;
}

// 홈페이지 작품 목록
function render() {

  document.documentElement.lang = lang;

  $('lang').textContent =
    lang === 'ko' ? 'EN' : 'KO';

  document.querySelectorAll('[data-ko]').forEach(e => {
    e.textContent = e.dataset[lang];
  });

  $('filters').replaceChildren();

  cats.forEach(c => {

    const b = document.createElement('button');

    b.textContent = c;
    b.className = c === filter ? 'active' : '';

    b.onclick = () => {
      filter = c;
      render();
    };

    $('filters').append(b);

  });

  $('gallery').replaceChildren();

  works
    .filter(w =>
      filter === 'All' || w.cat === filter
    )
    .forEach(w => {

      const b = document.createElement('button');

      b.className = 'work';
      b.type = 'button';

      const t = document.createElement('div');

      t.className = 'thumb';

      if (w.video) {

        const v = document.createElement('video');

        v.src = w.video;
        v.autoplay = true;
        v.muted = true;
        v.defaultMuted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'metadata';

        if (w.image) {
          v.poster = w.image;
        }

        t.append(v);

      } else if (w.image) {

        const im = document.createElement('img');

        im.src = w.image;
        im.alt = w[lang] || w.ko;

        t.append(im);

      } else {

        const s = document.createElement('span');

        s.textContent =
          w.cat === 'Interactive Art'
            ? '07'
            : String(
                works.indexOf(w) + 1
              ).padStart(2, '0');

        const n = document.createElement('small');

        n.textContent = 'IMAGE PENDING';

        t.append(s, n);

      }

const title = document.createElement('h3');

title.textContent = w[lang] || w.ko;
title.style.fontSize = '20px';
title.style.fontWeight = '600';
title.style.margin = '15px 0 0';
title.style.letterSpacing = '-0.04em';

b.append(t, title);
      b.onclick = () => openWork(w);

      $('gallery').append(b);

    });
}

// 작품 상세보기
function openWork(w) {

  $('dt').textContent = '';
  $('dt').style.display = 'none';

  $('dm').textContent = '';
  $('dm').style.display = 'none';

  const oldCaption =
    document.querySelector('#detail .detail-caption');

  if (oldCaption) {
    oldCaption.remove();
  }

  const caption = createCaption(w, true);

  $('media').before(caption);

  // 작품 설명 및 줄바꿈
  $('dd').textContent =
    (lang === 'ko' ? w.descKo : w.descEn) ||
    (lang === 'ko'
      ? '작품 등록 예정입니다.'
      : 'Artwork coming soon.');

  $('dd').style.whiteSpace = 'pre-wrap';

  const m = $('media');

  m.replaceChildren();

  document.querySelectorAll('#gallery video')
    .forEach(v => v.pause());

  // 이미지, 영상, 오디오
  for (const type of ['image', 'video', 'audio']) {

    if (!w[type]) continue;

    const e = document.createElement(
      type === 'image' ? 'img' : type
    );

    e.src = w[type];

    if (type === 'image') {

      e.alt = w[lang] || w.ko;
      e.style.width = '100%';
      e.style.objectFit = 'contain';

    } else {

      e.controls = true;

      if (type === 'video') {

        e.autoplay = true;
        e.muted = true;
        e.defaultMuted = true;
        e.loop = true;
        e.playsInline = true;

        e.style.width = '100%';
        e.style.maxHeight = '70vh';
        e.style.objectFit = 'contain';
        e.style.background = '#000';

      }
    }

    m.append(e);

  }

  // 인터랙티브 작품 링크
  if (w.app) {

    const a = document.createElement('a');

    a.href = w.app;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = 'experience-link';

    a.textContent =
      lang === 'ko'
        ? '작품 직접 체험하기 ↗'
        : 'Experience the artwork ↗';

    m.append(a);

  }

  $('detail').showModal();

  m.querySelectorAll('video').forEach(v => {
    v.play().catch(() => {});
  });

}

// 한영 전환
$('lang').onclick = () => {

  lang = lang === 'ko' ? 'en' : 'ko';

  render();

};

// 상세보기 닫기
document.querySelector('.close').onclick = () => {

  $('detail').close();

};

$('detail').addEventListener('click', e => {

  if (e.target === $('detail')) {
    $('detail').close();
  }

});

$('detail').addEventListener('close', () => {

  $('media').querySelectorAll('video, audio')
    .forEach(e => {

      e.pause();
      e.removeAttribute('src');
      e.load();

    });

  $('media').replaceChildren();

  const caption =
    document.querySelector('#detail .detail-caption');

  if (caption) {
    caption.remove();
  }

  document.querySelectorAll('#gallery video')
    .forEach(v => {
      v.play().catch(() => {});
    });

});

// 메인 화면 움직임
document.querySelector('.hero')
  .addEventListener('pointermove', e => {

    if (
      !matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {

      const r = e.currentTarget.getBoundingClientRect();

      const x =
        (e.clientX - r.left - r.width / 2) * .12;

      const y =
        (e.clientY - r.top - r.height / 2) * .12;

      document.querySelector('.orb')
        .style.transform =
          `translate(${x}px, ${y}px)`;

    }

  });

// 작품 데이터 불러오기
fetch('./works.json', {
  cache: 'no-cache'
})
  .then(r => {

    if (!r.ok) {
      throw new Error('HTTP ' + r.status);
    }

    return r.json();

  })
  .then(data => {

    works = data;
    render();

  })
  .catch(err => {

    render();

    $('gallery').textContent =
      '작품 정보를 불러오지 못했습니다.';

    console.error(err);

  });
