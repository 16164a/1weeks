
let works = [];
let lang = 'ko';
let filter = 'All';
let selected = null;

const cats = [
  'All',
  'Painting',
  'Printmaking',
  'Media Art',
  'Interactive Art'
];

const $ = id => document.getElementById(id);

function local(w) {
  return w[lang];
}

function render() {
  document.documentElement.lang = lang;
  $('lang').textContent = lang === 'ko' ? 'EN' : 'KO';

  document.querySelectorAll('[data-ko]').forEach(e => {
    e.textContent = e.dataset[lang];
  });

  $('filters').replaceChildren();

  cats.forEach(c => {
    let b = document.createElement('button');

    b.textContent = c;
    b.className = c === filter ? 'active' : '';
    b.setAttribute('aria-pressed', c === filter);

    b.onclick = () => {
      filter = c;
      render();
    };

    $('filters').append(b);
  });

  $('gallery').replaceChildren();

  works
    .filter(w => filter === 'All' || w.cat === filter)
    .forEach(w => {

      let b = document.createElement('button');
      b.className = 'work';
      b.type = 'button';

      let t = document.createElement('div');
      t.className = 'thumb';

      if (w.image) {
        let im = document.createElement('img');

        im.src = w.image;
        im.alt = local(w);

        t.append(im);

      } else if (w.video) {

        let v = document.createElement('video');

        v.src = w.video;
        v.autoplay = true;
        v.muted = true;
        v.defaultMuted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'metadata';
        v.style.width = '100%';
        v.style.height = '100%';
        v.style.objectFit = 'contain';
        v.style.pointerEvents = 'none';

        t.append(v);

      } else {

        let s = document.createElement('span');

        s.textContent =
          w.cat === 'Interactive Art'
            ? '07'
            : String(works.indexOf(w) + 1).padStart(2, '0');

        let n = document.createElement('small');
        n.textContent = 'IMAGE PENDING';

        t.append(s, n);
      }

      let h = document.createElement('h3');
      h.textContent = local(w);

      let p = document.createElement('p');

      p.textContent = [
        w.cat,
        w.year,
        w.medium
      ].filter(Boolean).join(' / ');

      b.append(t, h, p);

      b.onclick = event => {
        event.preventDefault();
        openWork(w);
      };

      $('gallery').append(b);
    });
}

function openWork(w) {

  selected = w;

  $('dt').textContent = local(w);

  $('dm').textContent = [
    w.year,
    w.medium
  ].filter(Boolean).join(' / ');

  $('dd').textContent =
    (lang === 'ko' ? w.descKo : w.descEn) ||
    (lang === 'ko'
      ? '작품 등록 예정입니다.'
      : 'Artwork coming soon.');

  let m = $('media');
  m.replaceChildren();

  document.querySelectorAll('#gallery video').forEach(v => {
    v.pause();
  });

  for (const type of ['image', 'video', 'audio']) {

    if (!w[type]) continue;

    let e = document.createElement(
      type === 'image' ? 'img' : type
    );

    e.src = w[type];

    if (type === 'image') {

      e.alt = local(w);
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
        e.preload = 'auto';

        e.style.width = '100%';
        e.style.maxHeight = '70vh';
        e.style.objectFit = 'contain';
        e.style.background = '#000';

      }
    }

    m.append(e);
  }

  if (w.app) {

    let a = document.createElement('a');

    a.href = w.app;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    a.textContent =
      lang === 'ko'
        ? '작품 직접 체험하기 ↗'
        : 'Experience the artwork ↗';

    a.style.display = 'block';
    a.style.padding = '16px';
    a.style.marginTop = '20px';
    a.style.border = '1px solid #171717';
    a.style.background = '#171717';
    a.style.color = '#ffffff';
    a.style.textAlign = 'center';
    a.style.textDecoration = 'none';

    m.append(a);
  }

  $('detail').showModal();

  m.querySelectorAll('video').forEach(v => {
    v.play().catch(() => {});
  });
}

$('lang').onclick = () => {
  lang = lang === 'ko' ? 'en' : 'ko';
  render();
};

document.querySelector('.close').onclick = () => {
  $('detail').close();
};

$('detail').addEventListener('click', e => {
  if (e.target === $('detail')) {
    $('detail').close();
  }
});

$('detail').addEventListener('close', () => {

  $('media').querySelectorAll('video, audio').forEach(e => {
    e.pause();
    e.removeAttribute('src');
    e.load();
  });

  $('media').replaceChildren();

  selected = null;

  document.querySelectorAll('#gallery video').forEach(v => {
    v.play().catch(() => {});
  });
});

document.querySelector('.hero').addEventListener(
  'pointermove',
  e => {

    if (
      !matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {

      let r = e.currentTarget.getBoundingClientRect();

      document.querySelector('.orb').style.transform =
        `translate(
          ${(e.clientX - r.left - r.width / 2) * .12}px,
          ${(e.clientY - r.top - r.height / 2) * .12}px
        )`;
    }
  }
);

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
      '작품 정보를 불러오지 못했습니다. / Unable to load artworks.';

    console.error(err);
  });
