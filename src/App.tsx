import { useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from './config';
import { UI } from './content';
import {
  ACTION_COUNT_STORAGE_KEY,
  LANGUAGE_STORAGE_KEY,
  addActionCount,
  filterOpportunities,
  readActionCount,
  toggleInterest,
  type InterestId,
  type Language,
} from './domain';
import { INTERESTS, OPPORTUNITIES } from './opportunities';

const INTEREST_COPY: Record<Language, Record<InterestId, string>> = {
  ru: {
    build: 'собирать и разбираться',
    digital: 'кодить и проектировать',
    science: 'исследовать и наблюдать',
    create: 'создавать и выступать',
    communicate: 'общаться и объяснять',
    move: 'двигаться и играть',
  },
  kk: {
    build: 'құрастыру және түсіну',
    digital: 'код жазу және жобалау',
    science: 'зерттеу және бақылау',
    create: 'жасау және өнер көрсету',
    communicate: 'қарым-қатынас және түсіндіру',
    move: 'қозғалу және ойын',
  },
};

type IconName = 'arrow' | 'check' | 'spark' | 'shield' | 'clock' | 'share' | 'copy' | 'phone' | 'mail' | 'external' | 'pin' | 'reset';

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };
  switch (name) {
    case 'arrow': return <svg {...props}><path d="M4.5 12h14M13 5.5l6.5 6.5-6.5 6.5" /></svg>;
    case 'check': return <svg {...props}><path d="m5 12.5 4.2 4.2L19.5 6.5" /></svg>;
    case 'spark': return <svg {...props}><path d="m12 2 1.8 7.2L21 11l-7.2 1.8L12 20l-1.8-7.2L3 11l7.2-1.8L12 2Z" /></svg>;
    case 'shield': return <svg {...props}><path d="M12 3 20 6v5.5c0 4.4-3 7.7-8 9.5-5-1.8-8-5.1-8-9.5V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></svg>;
    case 'clock': return <svg {...props}><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.3 2" /></svg>;
    case 'share': return <svg {...props}><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>;
    case 'copy': return <svg {...props}><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" /></svg>;
    case 'phone': return <svg {...props}><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-4-2-2 2a12 12 0 0 1-6-6l2-2-2-4Z" /></svg>;
    case 'mail': return <svg {...props}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
    case 'external': return <svg {...props}><path d="M14 4h6v6m0-6-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></svg>;
    case 'pin': return <svg {...props}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case 'reset': return <svg {...props}><path d="M3.5 12a8.5 8.5 0 1 0 2.3-5.8L3.5 8.5" /><path d="M3.5 3.5v5h5" /></svg>;
  }
}

function storage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

function getLanguage(): Language {
  return storage()?.getItem(LANGUAGE_STORAGE_KEY) === 'kk' ? 'kk' : 'ru';
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Use the legacy selection fallback below.
  }
  try {
    const input = document.createElement('textarea');
    input.value = value;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    return copied;
  } catch {
    return false;
  }
}

function inquiryBody(language: Language, interests: InterestId[]): string {
  const interestNames = interests.length
    ? interests.map((id) => INTEREST_COPY[language][id]).join(', ')
    : (language === 'kk' ? 'жергілікті үйірмелер мен кәсіптік сынақтар' : 'местные кружки и профориентационные пробы');
  if (language === 'kk') {
    return `Сәлеметсіз бе! Біз — Қарағанды қаласының 7–11 сынып оқушыларының тобы. ${interestNames} бағыттарын байқағымыз келеді. Осы бағыттар бойынша қазір қандай үйірмелерге қабылдау ашық, жас шегі, оқу тілі, кестесі, құны және бос орын бар-жоғын айта аласыз ба? Ересек адам қатысатын қысқа топтық таныстыру немесе кәсіптік сынақ өткізуге бола ма? Жеке деректерді бұл хатта жібермейміз; жазылуды ата-ана/заңды өкіл ресми E-Daryn арқылы рәсімдейді. Рақмет!`;
  }
  return `Здравствуйте! Мы — группа школьников 7–11 классов из Караганды. Хотим попробовать направления: ${interestNames}. Подскажите, пожалуйста, какие занятия по этим направлениям сейчас набирают группы, каковы возрастные ограничения, язык, расписание, стоимость и наличие мест? Можно ли провести короткое групповое знакомство или профпробу в присутствии взрослого? Персональные данные в этом письме не передаём; запись через официальный E-Daryn оформит родитель/законный представитель. Спасибо!`;
}

export default function App() {
  const [language, setLanguage] = useState<Language>(getLanguage);
  const [interests, setInterests] = useState<InterestId[]>([]);
  const [openCard, setOpenCard] = useState<string | null>(null);
  const [actionCount, setActionCount] = useState(() => {
    try { return readActionCount(storage()?.getItem(ACTION_COUNT_STORAGE_KEY) ?? null); } catch { return 0; }
  });
  const [actionRecorded, setActionRecorded] = useState(false);
  const [toast, setToast] = useState('');
  const copy = UI[language];
  const filteredOpportunities = useMemo(() => filterOpportunities(OPPORTUNITIES, interests), [interests]);
  const mailto = useMemo(() => {
    const subject = language === 'kk'
      ? 'Қарағандыдағы топтық кәсіптік таныстыру туралы сұрақ'
      : 'Вопрос о групповой профориентационной встрече в Караганде';
    return `mailto:${APP_CONFIG.institution.publicEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(inquiryBody(language, interests))}`;
  }, [interests, language]);
  const shareContent = useMemo(() => {
    const chosen = interests.length ? interests.map((id) => INTEREST_COPY[language][id]).join(', ') : copy.allInterests.toLowerCase();
    return language === 'kk'
      ? `Қарағандыда байқап көруге болатын бағыттар: ${chosen}. QADAM таңдауларды №2 Оқушылар сарайының ашық бағыттарымен байланыстырады. Жас шегін және қабылдауды E-Daryn-нен ересек адаммен бірге тексер: ${window.location.href}`
      : `Что можно попробовать в Караганде: ${chosen}. QADAM связывает интересы с открытыми направлениями Дворца школьников №2. Проверь возраст и набор в E-Daryn вместе со взрослым: ${window.location.href}`;
  }, [copy.allInterests, interests, language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function changeLanguage(next: Language) {
    setLanguage(next);
    try { storage()?.setItem(LANGUAGE_STORAGE_KEY, next); } catch { /* Session still works. */ }
  }

  function toggle(id: InterestId) {
    setInterests((current) => toggleInterest(current, id));
    setOpenCard(null);
  }

  function clearLocalData() {
    try {
      storage()?.removeItem(LANGUAGE_STORAGE_KEY);
      storage()?.removeItem(ACTION_COUNT_STORAGE_KEY);
    } catch { /* Continue with in-memory reset. */ }
    setActionCount(0);
    setActionRecorded(false);
    setToast(copy.toastCleared);
  }

  function recordSelfReport() {
    if (actionRecorded) return;
    const next = addActionCount(actionCount);
    setActionCount(next);
    setActionRecorded(true);
    try { storage()?.setItem(ACTION_COUNT_STORAGE_KEY, String(next)); } catch { /* Local-only fallback. */ }
    setToast(copy.toastRecorded);
  }

  async function shareSelection() {
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: 'QADAM · Karaganda', text: shareContent });
        setToast(copy.toastShared);
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
    const copied = await copyText(shareContent);
    setToast(copied ? copy.toastCopied : copy.toastShareError);
  }

  const actionNumber = actionCount.toLocaleString(language === 'kk' ? 'kk-KZ' : 'ru-KZ');

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{copy.skipLink}</a>
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label={copy.brandHome}>
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span className="brand-copy"><strong>QADAM<span>.</span></strong><small>{copy.brandNote}</small></span>
        </a>
        <nav className="header-nav" aria-label={language === 'kk' ? 'Негізгі навигация' : 'Основная навигация'}>
          <a href="#matcher">{copy.navExplore}</a>
          <a href="#how-it-works">{copy.navHow}</a>
          <a href="#safety">{copy.navSafety}</a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={copy.langLabel}>
            <button type="button" onClick={() => changeLanguage('kk')} aria-pressed={language === 'kk'} className={language === 'kk' ? 'active' : ''}>ҚАЗ</button>
            <span aria-hidden="true" />
            <button type="button" onClick={() => changeLanguage('ru')} aria-pressed={language === 'ru'} className={language === 'ru' ? 'active' : ''}>РУС</button>
          </div>
          <a className="header-cta" href="#matcher">{copy.navExplore}<Icon name="arrow" size={15} /></a>
        </div>
      </header>

      <main id="main-content">
        <section className="hero" id="top">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="live-dot" />{copy.heroEyebrow}</div>
            <h1>{copy.heroTitle}</h1>
            <p className="hero-body">{copy.heroBody}</p>
            <p className="hero-values"><Icon name="shield" size={18} />{copy.heroValues}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#matcher">{copy.heroCta}<Icon name="arrow" size={18} /></a>
              <span className="hero-note"><Icon name="clock" size={15} />{copy.heroCtaNote}</span>
            </div>
          </div>
          <div className="hero-visual" aria-label={copy.heroCardTitle}>
            <div className="visual-orbit orbit-a" /><div className="visual-orbit orbit-b" />
            <svg className="visual-route" viewBox="0 0 520 365" fill="none" aria-hidden="true">
              <path d="M38 285c83 0 84-91 165-91 70 0 66-100 143-100 62 0 64 76 136 76" stroke="currentColor" strokeWidth="2" strokeDasharray="5 8" />
              <circle cx="38" cy="285" r="8" fill="#d7ed8d" stroke="#1a4b3d" strokeWidth="3" />
              <circle cx="203" cy="194" r="8" fill="#f2a477" stroke="#1a4b3d" strokeWidth="3" />
              <circle cx="346" cy="94" r="8" fill="#d7ed8d" stroke="#1a4b3d" strokeWidth="3" />
              <circle cx="482" cy="170" r="8" fill="#f2a477" stroke="#1a4b3d" strokeWidth="3" />
            </svg>
            <div className="visual-float float-a"><span>01</span>{language === 'kk' ? 'Қызығушылық' : 'Интерес'}</div>
            <div className="visual-float float-b"><span>02</span>{language === 'kk' ? 'E-Daryn' : 'E-Daryn'}</div>
            <div className="visual-float float-c"><span>03</span>{language === 'kk' ? 'Ересек адаммен қадам' : 'Шаг со взрослым'}</div>
            <article className="hero-opportunity-card">
              <div className="hero-card-top"><span className="hero-card-mark"><Icon name="spark" size={16} /></span><span className="public-tag">{copy.heroCardChip}</span></div>
              <p>{copy.heroCardEyebrow}</p>
              <h2>{copy.heroCardTitle}</h2>
              <span className="hero-card-body">{copy.heroCardBody}</span>
              <div className="hero-card-footer"><span>{APP_CONFIG.institution.name[language]}</span><Icon name="arrow" size={16} /></div>
            </article>
          </div>
        </section>

        <section className="trust-strip" aria-label={language === 'kk' ? 'Қолжетімділік пен қауіпсіздік' : 'Доступность и безопасность'}>
          <span><i>01</i>ҚАЗ · РУС</span>
          <span><i>02</i>{copy.statOne}</span>
          <span><i>03</i>{copy.statTwo}</span>
          <span><i>04</i>{copy.statThree}</span>
        </section>

        <section className="how-section section-wrap" id="how-it-works">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="section-number">01</span>{copy.howEyebrow}</div><h2>{copy.howTitle}</h2></div>
            <p>{copy.howBody}</p>
          </div>
          <div className="steps-grid">
            <article><span>01 / STEP</span><div className="step-symbol symbol-lime">↗</div><h3>{copy.stepOneTitle}</h3><p>{copy.stepOneBody}</p></article>
            <article><span>02 / MATCH</span><div className="step-symbol symbol-peach">⌕</div><h3>{copy.stepTwoTitle}</h3><p>{copy.stepTwoBody}</p></article>
            <article><span>03 / ACTION</span><div className="step-symbol symbol-green"><Icon name="check" size={20} /></div><h3>{copy.stepThreeTitle}</h3><p>{copy.stepThreeBody}</p></article>
          </div>
        </section>

        <section className="matcher-section section-wrap" id="matcher">
          <div className="matcher-heading">
            <div><div className="eyebrow"><span className="section-number">02</span>{copy.matcherEyebrow}</div><h2>{copy.matcherTitle}</h2><p>{copy.matcherBody}</p></div>
            <div className="matcher-score"><strong>{filteredOpportunities.length}</strong><span>{copy.resultCount}</span><small>{language === 'kk' ? 'ресми бағыттарға негізделген' : 'по опубликованным направлениям'}</small></div>
          </div>
          <div className="interest-bar">
            <button type="button" className={`interest-chip all-chip${interests.length === 0 ? ' selected' : ''}`} aria-pressed={interests.length === 0} onClick={() => { setInterests([]); setOpenCard(null); }}>
              <span className="chip-glyph">⌂</span><span>{copy.allInterests}</span>
            </button>
            {INTERESTS.map((interest) => {
              const active = interests.includes(interest.id);
              return (
                <button type="button" key={interest.id} className={`interest-chip${active ? ' selected' : ''}`} aria-pressed={active} onClick={() => toggle(interest.id)}>
                  <span className="chip-glyph">{interest.glyph}</span><span className="chip-text"><strong>{interest.label[language]}</strong><small>{interest.note[language]}</small></span>
                  {active && <span className="chip-check"><Icon name="check" size={12} /></span>}
                </button>
              );
            })}
          </div>

          <div className="catalog-topline"><div><span className="eyebrow"><span className="catalog-dot" />{copy.resultTitle}</span><span className="catalog-count">{filteredOpportunities.length} {copy.resultCount}</span></div><span className="catalog-source-note"><Icon name="shield" size={15} />{copy.sourceDate}</span></div>
          <div className="opportunity-grid">
            {filteredOpportunities.map((opportunity, index) => {
              const expanded = openCard === opportunity.id;
              return (
                <article className={`opportunity-card${opportunity.featured ? ' featured' : ''}${expanded ? ' expanded' : ''}`} key={opportunity.id}>
                  <div className="opportunity-card-top"><span className="opportunity-number">{String(index + 1).padStart(2, '0')}</span><span className={opportunity.kind === 'event' ? 'source-badge event-badge' : 'source-badge'}>{opportunity.kind === 'event' ? copy.eventSourceBadge : copy.officialSourceBadge}</span></div>
                  <h3>{opportunity.title[language]}</h3>
                  <p className="opportunity-description">{opportunity.description[language]}</p>
                  <div className="evidence-line"><Icon name="check" size={14} /><span>{opportunity.evidence[language]}</span></div>
                  {expanded && (
                    <div className="card-next-step">
                      <strong>{copy.nextStepTitle}</strong>
                      <ol><li>{copy.nextStepOne}</li><li>{copy.nextStepTwo}</li><li>{copy.nextStepThree}</li></ol>
                      <div className="card-links"><a href={APP_CONFIG.institution.eDarynUrl} target="_blank" rel="noopener noreferrer">{copy.openCatalog}<Icon name="external" size={14} /></a><a href={APP_CONFIG.institution.publicWebsite} target="_blank" rel="noopener noreferrer">{copy.openInstitution}<Icon name="external" size={14} /></a></div>
                    </div>
                  )}
                  <button type="button" className="card-expand-button" onClick={() => setOpenCard(expanded ? null : opportunity.id)} aria-expanded={expanded}>
                    {expanded ? copy.detailsClose : copy.detailsButton}<Icon name={expanded ? 'reset' : 'arrow'} size={15} />
                  </button>
                </article>
              );
            })}
          </div>

          <aside className="source-note">
            <span className="source-note-icon"><Icon name="pin" size={18} /></span>
            <div><strong>{copy.sourceContextLabel}</strong><p>{copy.sourceContext}</p><a href={APP_CONFIG.institution.publicWebsite} target="_blank" rel="noopener noreferrer">{copy.openInstitution}<Icon name="external" size={13} /></a></div>
          </aside>
        </section>

        <section className="proficenter-section">
          <div className="proficenter-inner section-wrap">
            <div className="profi-visual" aria-hidden="true"><span className="profi-orbit" /><span className="profi-letter">P<span>.</span></span><span className="profi-caption">KRG · CAREER TRIAL</span></div>
            <div className="profi-copy"><div className="eyebrow"><span className="section-number">03</span>{language === 'kk' ? 'ЖЕРГІЛІКТІ ТӘЖІРИБЕ' : 'МЕСТНЫЙ ПРЕЦЕДЕНТ'}</div><h2>{copy.eventProofTitle}</h2><p>{copy.eventProofBody}</p><a href={APP_CONFIG.proficenterSource} target="_blank" rel="noopener noreferrer" className="text-link">{copy.eventSourceLink}<Icon name="external" size={14} /></a></div>
          </div>
        </section>

        <section className="action-section section-wrap" id="action">
          <div className="action-intro"><div className="eyebrow"><span className="section-number">04</span>{copy.actionEyebrow}</div><h2>{copy.actionTitle}</h2><p>{copy.actionBody}</p></div>
          <div className="action-card">
            <div className="action-contact"><span className="contact-icon"><Icon name="pin" size={20} /></span><div><strong>{APP_CONFIG.institution.name[language]}</strong><a href={APP_CONFIG.institution.publicMapUrl} target="_blank" rel="noopener noreferrer">{language === 'kk' ? '141-есептік орам, 690-ғимарат · Қарағанды' : `г. Караганда, ${APP_CONFIG.institution.publicAddress}`}<Icon name="external" size={12} /></a></div></div>
            <div className="action-public-details"><a href={`tel:${APP_CONFIG.institution.publicPhone}`}><Icon name="phone" size={16} />{APP_CONFIG.institution.publicPhoneLabel}</a><a href={`mailto:${APP_CONFIG.institution.publicEmail}`}><Icon name="mail" size={16} />{APP_CONFIG.institution.publicEmail}</a></div>
            <p className="contact-note"><Icon name="shield" size={15} />{copy.demoLimit}</p>
            <div className="action-buttons"><a className="button button-primary" href={mailto}><Icon name="mail" size={16} />{copy.emailButton}</a><a className="button button-outline" href={`tel:${APP_CONFIG.institution.publicPhone}`}><Icon name="phone" size={16} />{copy.callButton}</a></div>
            <a className="portal-link" href={APP_CONFIG.institution.eDarynUrl} target="_blank" rel="noopener noreferrer">{copy.openCatalog}<Icon name="external" size={15} /></a>
            <div className="share-row"><button type="button" className="text-button" onClick={shareSelection}><Icon name="share" size={16} />{copy.shareButton}</button><button type="button" className={`self-report${actionRecorded ? ' done' : ''}`} disabled={actionRecorded} onClick={recordSelfReport}><span>{actionRecorded ? <Icon name="check" size={14} /> : '↗'}</span>{actionRecorded ? copy.sentDone : copy.sentButton}</button></div>
            <div className="local-counter"><strong>{actionNumber}</strong><span>{copy.localActionCount}</span></div><p className="counter-note">{copy.counterNote}</p>
          </div>
          <div className="metric-card"><span>{copy.metricLabel}</span><strong>{copy.metricGoal}</strong><small>{copy.metricBaseline}</small></div>
        </section>

        <section className="safety-section" id="safety">
          <div className="safety-inner section-wrap">
            <div className="safety-art"><div className="safety-ring ring-one" /><div className="safety-ring ring-two" /><div className="safety-shield"><Icon name="shield" size={38} /></div><span className="safety-orb" /></div>
            <div className="safety-copy"><div className="eyebrow"><span className="section-number">05</span>{copy.privacyEyebrow}</div><h2>{copy.privacyTitle}</h2><p>{copy.privacyBody}</p><div className="privacy-tags"><span><Icon name="check" size={14} />{copy.privacyTagOne}</span><span><Icon name="check" size={14} />{copy.privacyTagTwo}</span><span><Icon name="check" size={14} />{copy.privacyTagThree}</span></div><button type="button" className="text-button clear-button" onClick={clearLocalData}><Icon name="reset" size={15} />{copy.clearData}</button></div>
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap"><a href="#top" className="footer-brand">QADAM<span>.</span></a><p>{copy.footerNote}</p><span>{copy.sourceDate}</span></footer>
      {toast && <div role="status" aria-live="polite" className="toast"><span><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  );
}
