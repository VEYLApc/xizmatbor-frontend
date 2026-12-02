import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import IMAGES, { getCategoryImage } from '../imageMap';


const ICONS = {
  clean: (
    <>
      <path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
      <path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    </>
  ),
  plumb: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  sofa: (
    <>
      <path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" />
      <path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z" />
      <path d="M6 18v2M18 18v2" />
    </>
  ),
  snow: <path d="M12 2v20M4.2 7l15.6 10M4.2 17L19.8 7" />,
  paint: (
    <>
      <rect x="4" y="3" width="14" height="5" rx="1" />
      <path d="M18 5.5h2v5h-8v3" />
      <rect x="10" y="13.5" width="4" height="7" rx="1" />
    </>
  ),
  truck: (
    <>
      <path d="M2 6h11v10H2zM13 9h4l3 3v4h-7z" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="16.5" cy="17.5" r="1.8" />
    </>
  ),
  leaf: <path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15zM5 19l8-8" />,
  home: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  work: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </>
  ),
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  design: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4-4-8-9-8z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="11" cy="7" r="1" />
      <circle cx="16" cy="8" r="1" />
    </>
  ),
  translate: <path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 7-7 8M13 21l4-10 4 10M14.5 18h5" />,
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name] || ICONS.work}
    </svg>
  );
}

// [nom ichidagi so'zlar (apostrofsiz), rasm kaliti, ikonka]
const SERVICE_MAP = [
  [['tozala'], 'tozalash', 'clean'],
  [['santex'], 'santexnika', 'plumb'],
  [['elektr'], 'elektrik', 'bolt'],
  [['mebel'], 'mebel', 'sofa'],
  [['konditsioner'], 'konditsioner', 'snow'],
  [['mirlash'], 'tamirlash', 'paint'],
  [['yuk', 'kochir'], 'yuk', 'truck'],
  [['hovli'], 'hovli', 'leaf'],
  [['dastur'], 'dasturlash', 'code'],
  [['dizayn'], 'hero', 'design'],
  [['tarjim'], 'tarjima', 'translate'],
];

// Ko'chirish / Ko'chirish kabi apostrofli yozuvlar ham mos kelishi uchun
const normalize = (s) => s.toLowerCase().replace(/['‘’`ʻʼ]/g, '');

const infoFor = (name) => {
  const n = normalize(name);
  const hit = SERVICE_MAP.find(([keys]) => keys.some((k) => n.includes(k)));
  return hit ? { imgKey: hit[1], icon: hit[2] } : { imgKey: null, icon: 'work' };
};

const FALLBACK = ['Uy tozalash', 'Santexnika xizmati', 'Elektrik xizmati',
  "Mebel yig'ish", "Ta'mirlash va bo'yoq", 'Yuk tashish'];

const STEPS = [
  ["E'lon joylang", 'Qanday xizmat kerakligini va byudjetni yozing.'],
  ['Takliflarni oling', 'Ijrochilar narx va izoh bilan taklif yuboradi.'],
  ['Ijrochini tanlang', "Eng ma'qul taklifni tanlang, qolganlari avtomatik rad etiladi."],
  ['Jarayonni kuzating', "Ish bosqichlarini bir joyda ko'rib boring."],
];

function Visual({ imgKey, icon, alt, tone = 0 }) {
  const url = imgKey ? IMAGES[imgKey] : '';
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return <img src={url} alt={alt} onError={() => setFailed(true)} />;
  }
  return (
    <div className={`icon-visual tone-${tone % 4}`}>
      <Icon name={icon} />
    </div>
  );
}

function ServiceCard({ name, index }) {
  const { imgKey, icon } = infoFor(name);
  return (
    <div className="service-card">
      <div className="service-photo">
        <Visual imgKey={imgKey} icon={icon} alt={name} tone={index} />
      </div>
      <div className="service-body">
        <h3>{name}</h3>
        <p>Tajribali ustalardan taklif oling</p>
        <Link to="/register?role=client" className="btn btn-sm">Buyurtma berish</Link>
      </div>
    </div>
  );
}

export default function Landing() {
  const [services, setServices] = useState([]);
  const [heroOk, setHeroOk] = useState(true);

  useEffect(() => {
    api.get('/categories/')
      .then((r) => setServices(r.data.map((c) => c.name)))
      .catch(() => {});
  }, []);

  const list = services.length ? services : FALLBACK;

  return (
    <>
      <Navbar />

      <section className="hero-wrap">
        <div className="hero">
          <div className="hero-text">
            <h1>Ishonchli ustalarni oson toping</h1>
            <p>Uy tozalash, santexnika, elektrik va boshqa xizmatlar. E'lon joylang,
              ijrochilardan takliflar oling va eng yaxshisini tanlang.</p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-lg">Boshlash</Link>
              <a href="#xizmatlar" className="btn btn-lg btn-soft">Xizmatlarni ko'rish</a>
            </div>
          </div>

          {IMAGES.hero && heroOk ? (
            <div className="hero-photo">
              <img src={IMAGES.hero} alt="Xizmatlar" onError={() => setHeroOk(false)} />
            </div>
          ) : (
            <div className="hero-tiles">
              {['clean', 'plumb', 'bolt', 'paint'].map((n, i) => (
                <div key={n} className={`tile tone-${i}`}><Icon name={n} /></div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="xizmatlar" className="section">
        <h2>Bizning xizmatlar</h2>
        <div className="service-grid">
          {list.map((name, i) => <ServiceCard key={name} name={name} index={i} />)}
        </div>
      </section>

      <section className="section">
        <h2>Qanday ishlaydi</h2>
        <div className="steps">
          {STEPS.map(([title, text], i) => (
            <div className="step" key={title}>
              <span className="step-num">{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Siz kimsiz?</h2>
        <div className="role-cards">
          <div className="role-card">
            <div className="role-photo">
              <Visual imgKey="buyurtmachi" icon="home" alt="Buyurtmachi" tone={0} />
            </div>
            <h3>Buyurtmachi</h3>
            <p>Xizmat kerak. E'lon joylang, takliflarni solishtiring va ijrochini tanlang.</p>
            <Link to="/register?role=client" className="btn">Buyurtmachi bo'lib kirish</Link>
          </div>
          <div className="role-card">
            <div className="role-photo">
              <Visual imgKey="ijrochi" icon="work" alt="Ijrochi" tone={2} />
            </div>
            <h3>Ijrochi</h3>
            <p>Ish qila olaman. E'lonlarni ko'ring, taklif yuboring va daromad qiling.</p>
            <Link to="/register?role=freelancer" className="btn">Ijrochi bo'lib kirish</Link>
          </div>
        </div>
      </section>

      <footer className="footer">© XizmatBor. Barcha huquqlar himoyalangan.</footer>
    </>
  );
}