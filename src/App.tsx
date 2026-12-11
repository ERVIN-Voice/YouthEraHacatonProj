import { useEffect, useState } from 'react';
import { APP_CONFIG } from './config';
import { PATHWAYS, SCENARIO_OPTIONS, UI, text } from './content';
import {
  ACTION_COUNT_STORAGE_KEY,
  LANGUAGE_STORAGE_KEY,
  addActionCount,
  pathwayForChoice,
  readActionCount,
  type ChoiceId,
  type Language,
} from './domain';

type View = 'home' | 'challenge' | 'result';

type IconName = 'arrow' | 'check' | 'spark' | 'shield' | 'clock' | 'share' | 'copy' | 'back' | 'reset';

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = {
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
    case 'arrow':
      return <svg {...common}><path d="M4.5 12h14M13 5.5l6.5 6.5-6.5 6.5" /></svg>;
    case 'check':
      return <svg {...common}><path d="m5 12.5 4.2 4.2L19.5 6.5" /></svg>;
    case 'spark':
      return <svg {...common}><path d="m12 2 1.8 7.2L21 11l-7.2 1.8L12 20l-1.8-7.2L3 11l7.2-1.8L12 2Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></svg>;
    case 'shield':
      return <svg {...common}><path d="M12 3 20 6v5.5c0 4.4-3 7.7-8 9.5-5-1.8-8-5.1-8-9.5V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></svg>;
    case 'clock':
      return <svg {...common}><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.3 2" /></svg>;
    case 'share':
      return <svg {...common}><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>;
    case 'copy':
      return <svg {...common}><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" /></svg>;
    case 'back':
      return <svg {...common}><path d="M19.5 12h-14m0 0L12 5.5M5.5 12l6.5 6.5" /></svg>;
    case 'reset':
      return <svg {...common}><path d="M3.5 12a8.5 8.5 0 1 0 2.3-5.8L3.5 8.5" /><path d="M3.5 3.5v5h5M12 7v5l3 2" /></svg>;
  }
}

function getLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readLanguage(): Language {
  return getLocalStorage()?.getItem(LANGUAGE_STORAGE_KEY) === 'kk' ? 'kk' : 'ru';
}

function getInvitation(language: Language, pathwayName: string): string {
  if (language === 'kk') {
    return `Сәлеметсіз бе! Біз — Шахтинск қаласының 7–11 сынып оқушылары. «${pathwayName}» бағытын зерттеп жүрміз. Мұғалімнің немесе ата-ананың қатысуымен 15 минуттық топтық әңгіме не қауіпсіз таныстыру кездесуін өткізуге бола ма? Бұл еңбек тапсырмасы да, жұмысқа орналасу өтініші де емес. Оқушылардың жеке деректерін жібермейміз. Рақмет!`;
  }
  return `Здравствуйте! Мы — школьники 7–11 классов из Шахтинска, изучаем направление «${pathwayName}». Можно ли вместе с учителем или родителем договориться о 15-минутной групповой беседе или безопасном знакомстве с профессией? Это не трудовое задание и не заявка на работу. Мы не передаём персональные данные школьников. Спасибо!`;
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the manual copy method for older browsers / insecure origins.
  }

  try {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  } catch {
    return false;
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(readLanguage);
  const [view, setView] = useState<View>('home');
  const [selectedChoice, setSelectedChoice] = useState<ChoiceId | null>(null);
  const [actionCount, setActionCount] = useState(() => {
    try {
      return readActionCount(getLocalStorage()?.getItem(ACTION_COUNT_STORAGE_KEY) ?? null);
    } catch {
      return 0;
    }
  });
  const [actionRecorded, setActionRecorded] = useState(false);
  const [toast, setToast] = useState('');
  const copy = UI[language];

  useEffect(() => {
    document.documentElement.lang = language === 'kk' ? 'kk' : 'ru';
  }, [language]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (view === 'home') return;
    const timer = window.setTimeout(() => {
      document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [view]);

  const chosenPathwayId = selectedChoice ? pathwayForChoice(selectedChoice) : null;
  const chosenPathway = chosenPathwayId ? PATHWAYS[chosenPathwayId] : null;
  const pathwayName = chosenPathway ? text(chosenPathway.title, language) : '';
  const inviteText = chosenPathway ? getInvitation(language, pathwayName) : '';

  function startExperiment() {
    setSelectedChoice(null);
    setActionRecorded(false);
    setView('challenge');
  }

  function returnHome() {
    setView('home');
    setSelectedChoice(null);
    setActionRecorded(false);
  }

  function showResult() {
    if (!selectedChoice || !pathwayForChoice(selectedChoice)) {
      setToast(copy.chooseFirst);
      return;
    }
    setView('result');
  }

  async function shareInvitation() {
    if (!inviteText) return;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'QADAM', text: inviteText });
        setToast(copy.toastShared);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    const copied = await copyText(inviteText);
    setToast(copied ? copy.toastCopied : copy.toastShareError);
  }

  async function copyInvitation() {
    if (!inviteText) return;
    const copied = await copyText(inviteText);
    setToast(copied ? copy.toastCopied : copy.toastShareError);
  }

  function recordSelfReport() {
    const nextCount = addActionCount(actionCount);
    setActionCount(nextCount);
    setActionRecorded(true);
    try {
      getLocalStorage()?.setItem(ACTION_COUNT_STORAGE_KEY, String(nextCount));
    } catch {
      // The in-memory demo counter still updates; nothing is sent to a server.
    }
    setToast(copy.toastRecorded);
  }

  function clearLocalData() {
    try {
      const storage = getLocalStorage();
      storage?.removeItem(ACTION_COUNT_STORAGE_KEY);
      storage?.removeItem(LANGUAGE_STORAGE_KEY);
    } catch {
      // Continue with a clean in-memory state.
    }
    setActionCount(0);
    setActionRecorded(false);
    setToast(copy.cleared);
  }

  function selectLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    try {
      getLocalStorage()?.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // Language remains usable for this session if storage is disabled.
    }
    if (toast) setToast('');
  }

  const actionCounterValue = actionCount.toLocaleString(language === 'kk' ? 'kk-KZ' : 'ru-KZ');

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{language === 'kk' ? 'Негізгі мазмұнға өту' : 'К основному содержанию'}</a>
      <header className="site-header">
        <a className="brand-lockup" href="#top" onClick={returnHome} aria-label={language === 'kk' ? 'QADAM — басты бетке' : 'QADAM — на главную'}>
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span className="brand-copy">
            <span className="brand-name">QADAM<span className="brand-dot">.</span></span>
            <span className="brand-note">{copy.brandNote}</span>
          </span>
        </a>
        <nav className="header-nav" aria-label={language === 'kk' ? 'Негізгі навигация' : 'Основная навигация'}>
          <a href="#how-it-works">{copy.navHow}</a>
          <a href="#safety">{copy.navSafety}</a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={copy.langLabel}>
            <button type="button" className={language === 'kk' ? 'language-option active' : 'language-option'} onClick={() => selectLanguage('kk')} aria-pressed={language === 'kk'}>ҚАЗ</button>
            <span aria-hidden="true" />
            <button type="button" className={language === 'ru' ? 'language-option active' : 'language-option'} onClick={() => selectLanguage('ru')} aria-pressed={language === 'ru'}>РУС</button>
          </div>
          <a className="header-cta" href="#experience" onClick={startExperiment}>
            {copy.primaryCta}<Icon name="arrow" size={16} />
          </a>
        </div>
      </header>

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" />{copy.heroEyebrow}</div>
            <h1 id="hero-title">{copy.heroTitle}</h1>
            <p className="hero-body">{copy.heroBody}</p>
            <p className="hero-values"><Icon name="shield" size={18} />{copy.heroValues}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#experience" onClick={startExperiment}>
                {copy.primaryCta}<Icon name="arrow" size={18} />
              </a>
              <span className="hero-small-note"><Icon name="clock" size={15} />{copy.primaryCtaNote}</span>
            </div>
          </div>
          <div className="hero-art" aria-label={copy.visualTitle}>
            <div className="art-glow" />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <svg className="route-line" viewBox="0 0 520 390" fill="none" aria-hidden="true">
              <path d="M57 309C128 309 103 222 185 222s49-109 130-109 46 80 138 80" stroke="currentColor" strokeWidth="2" strokeDasharray="5 8" />
              <path d="M438 193 425 185m13 8-12 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="57" cy="309" r="8" fill="#d6ec81" stroke="#173b31" strokeWidth="3" />
              <circle cx="185" cy="222" r="8" fill="#e8f3c2" stroke="#173b31" strokeWidth="3" />
              <circle cx="315" cy="113" r="8" fill="#ef9d61" stroke="#173b31" strokeWidth="3" />
              <circle cx="438" cy="193" r="8" fill="#d6ec81" stroke="#173b31" strokeWidth="3" />
            </svg>
            <div className="art-label art-label-top"><span className="art-label-number">01</span><span>{copy.visualStep1}</span></div>
            <div className="art-label art-label-middle"><span className="art-label-number">02</span><span>{copy.visualStep2}</span></div>
            <div className="art-label art-label-bottom"><span className="art-label-number">03</span><span>{copy.visualStep3}</span></div>
            <div className="route-card">
              <div className="route-card-top"><span className="route-card-kicker">{copy.visualLabel}</span><span className="route-card-sticker"><Icon name="spark" size={13} />{copy.visualPill}</span></div>
              <h2>{copy.visualTitle}</h2>
              <p>{copy.visualText}</p>
              <div className="route-card-progress"><span /><span /><span /></div>
            </div>
            <span className="art-caption">{APP_CONFIG.ageBand} · {APP_CONFIG.city[language]}</span>
          </div>
        </section>

        <section className="trust-strip" aria-label={language === 'kk' ? 'Қолжетімділік' : 'Доступность'}>
          <span><span className="trust-check">✓</span>{copy.stripOne}</span>
          <span><span className="trust-check">✓</span>{copy.stripTwo}</span>
          <span><span className="trust-check">✓</span>{copy.stripThree}</span>
          <span><span className="trust-check">✓</span>{copy.stripFour}</span>
        </section>

        <section className="how-section section-wrap" id="how-it-works">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="section-number">01</span>{copy.howEyebrow}</div>
              <h2>{copy.howTitle}</h2>
            </div>
            <p>{copy.howBody}</p>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-card-index">01 <Icon name="spark" size={17} /></span>
              <div className="step-icon step-icon-lime"><span>?</span></div>
              <h3>{copy.stepOneTitle}</h3>
              <p>{copy.stepOneBody}</p>
            </article>
            <article className="step-card">
              <span className="step-card-index">02 <Icon name="arrow" size={17} /></span>
              <div className="step-icon step-icon-peach"><span>↗</span></div>
              <h3>{copy.stepTwoTitle}</h3>
              <p>{copy.stepTwoBody}</p>
            </article>
            <article className="step-card step-card-last">
              <span className="step-card-index">03 <Icon name="check" size={17} /></span>
              <div className="step-icon step-icon-dark"><span>→</span></div>
              <h3>{copy.stepThreeTitle}</h3>
              <p>{copy.stepThreeBody}</p>
            </article>
          </div>
        </section>

        <section className="experience-section section-wrap" id="experience" aria-live="polite">
          {view === 'home' && (
            <div className="experience-intro">
              <div className="experience-copy">
                <div className="eyebrow"><span className="section-number">02</span>{copy.challengeEyebrow}</div>
                <h2>{language === 'kk' ? 'Бір жағдай. Үш түрлі қызығушылық.' : 'Одна ситуация. Три разных интереса.'}</h2>
                <p>{language === 'kk' ? 'Қысқа оқу сценарийін қарап, өзіңе жақын сұрақты таңда. Әр жауап басқа бағытқа апарады.' : 'Разбери короткий учебный сценарий и выбери вопрос, который тебе ближе. Каждый ответ приведёт к своему направлению.'}</p>
                <button type="button" className="button button-primary" onClick={startExperiment}>
                  {copy.primaryCta}<Icon name="arrow" size={18} />
                </button>
                <span className="micro-note"><Icon name="clock" size={15} />{copy.primaryCtaNote}</span>
              </div>
              <div className="preflight-card">
                <div className="preflight-card-top"><span className="preflight-icon"><Icon name="spark" size={19} /></span><span className="demo-pill">{language === 'kk' ? 'ОҚУ СЦЕНАРИЙІ' : 'УЧЕБНЫЙ СЦЕНАРИЙ'}</span></div>
                <p className="preflight-label">{language === 'kk' ? 'ЖАҒДАЙ' : 'СИТУАЦИЯ'}</p>
                <h3>{copy.challengeTitle}</h3>
                <div className="preflight-foot"><span>01 / 03</span><span className="preflight-arrow"><Icon name="arrow" size={19} /></span></div>
              </div>
            </div>
          )}

          {view === 'challenge' && (
            <div className="challenge-panel">
              <div className="challenge-main">
                <div className="challenge-topline">
                  <button type="button" className="text-button back-button" onClick={returnHome}><Icon name="back" size={17} />{copy.backHome}</button>
                  <span className="eyebrow"><span className="section-number">01</span>{copy.challengeEyebrow}</span>
                  <span className="progress-label">01 <span>/</span> 03</span>
                </div>
                <div className="progress-track" aria-hidden="true"><span style={{ width: '36%' }} /></div>
                <h2>{copy.challengeTitle}</h2>
                <p className="challenge-description">{copy.challengeBody}</p>
                <div className="choice-list" role="radiogroup" aria-label={language === 'kk' ? 'Зерттейтін бағытты таңда' : 'Выберите, что хотите изучить'}>
                  {SCENARIO_OPTIONS.map((option, index) => {
                    const isSelected = selectedChoice === option.id;
                    return (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        key={option.id}
                        className={`choice-card${isSelected ? ' selected' : ''}`}
                        onClick={() => setSelectedChoice(option.id)}
                      >
                        <span className="choice-number">0{index + 1}</span>
                        <span className="choice-copy"><strong>{text(option.label, language)}</strong><small>{text(option.note, language)}</small></span>
                        <span className="choice-radio">{isSelected && <Icon name="check" size={14} />}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="challenge-bottom">
                  <span className="challenge-reassurance"><Icon name="shield" size={17} />{language === 'kk' ? 'Бұл емтихан емес — дұрыс жауап жоқ.' : 'Это не экзамен — правильного ответа нет.'}</span>
                  <button type="button" className="button button-primary" onClick={showResult} disabled={!selectedChoice}>
                    {copy.continue}<Icon name="arrow" size={18} />
                  </button>
                </div>
              </div>
              <aside className="challenge-aside">
                <div className="aside-number">Q<span>.</span></div>
                <span className="aside-kicker">{language === 'kk' ? 'СЕНІҢ ТАҢДАУЫҢ' : 'ТВОЙ ВЫБОР'}</span>
                <p>{language === 'kk' ? 'Қызығушылық — дайын шешім емес. Бұл тек неден бастағың келетінін көрсетеді.' : 'Интерес — не готовое решение. Он лишь подсказывает, с чего тебе хочется начать.'}</p>
                <div className="aside-route-line"><span /><span /><span /></div>
                <span className="aside-foot">Шахтинск · QADAM</span>
              </aside>
            </div>
          )}

          {view === 'result' && chosenPathway && (
            <div className="result-view">
              <div className="result-header">
                <div>
                  <button type="button" className="text-button back-button" onClick={() => setView('challenge')}><Icon name="back" size={17} />{copy.backHome}</button>
                  <div className="eyebrow result-eyebrow"><span className="section-number">02</span>{copy.resultEyebrow}</div>
                  <h2>{copy.resultTitle}</h2>
                  <p>{copy.resultBody}</p>
                </div>
                <div className="result-stamp"><span className="stamp-icon">{chosenPathway.icon}</span><span>{language === 'kk' ? 'ЗЕРТТЕУГЕ БОЛАДЫ' : 'МОЖНО ИЗУЧИТЬ'}</span></div>
              </div>
              <div className="result-grid">
                <article className="pathway-card">
                  <div className="pathway-card-top"><span className="pathway-icon">{chosenPathway.icon}</span><span className="demo-pill">{copy.routeTag}</span></div>
                  <h3>{pathwayName}</h3>
                  <p>{text(chosenPathway.description, language)}</p>
                  <div className="pathway-divider" />
                  <div className="pathway-detail"><span className="detail-symbol">↗</span><div><strong>{copy.safeTryLabel}</strong><p>{copy.safeTryText}</p></div></div>
                  <div className="pathway-detail question-detail"><span className="detail-symbol">?</span><div><strong>{copy.questionLabel}</strong><p>{copy.questionText}</p></div></div>
                  <div className="demo-footnote"><Icon name="shield" size={15} />{copy.demoBody}</div>
                </article>
                <aside className="action-card">
                  <div className="action-card-heading">
                    <span className="action-step">03</span>
                    <span className="eyebrow">{copy.actionEyebrow}</span>
                  </div>
                  <h3>{copy.actionTitle}</h3>
                  <p className="action-body">{APP_CONFIG.verifiedPartner ? copy.actionBodyVerified : copy.actionBody}</p>
                  {APP_CONFIG.verifiedPartner && (
                    <a className="partner-contact-link" href={APP_CONFIG.verifiedPartner.publicContactUrl} target="_blank" rel="noopener noreferrer">
                      <span>{copy.partnerContactLabel}</span><strong>{APP_CONFIG.verifiedPartner.name}<Icon name="arrow" size={14} /></strong>
                    </a>
                  )}
                  <div className="invitation-preview">
                    <span>{language === 'kk' ? 'ДАЙЫН МӘТІН' : 'ТЕКСТ ПРИГЛАШЕНИЯ'}</span>
                    <p>{inviteText}</p>
                  </div>
                  <div className="action-buttons">
                    <button type="button" className="button button-light" onClick={shareInvitation}><Icon name="share" size={17} />{copy.shareButton}</button>
                    <button type="button" className="button button-outline-light" onClick={copyInvitation}><Icon name="copy" size={17} />{copy.copyButton}</button>
                  </div>
                  <p className="share-hint">{copy.shareHint}</p>
                  <div className="adult-note"><Icon name="shield" size={17} /><span>{copy.actionSafety}</span></div>
                  <div className="self-report">
                    <button type="button" className={`self-report-button${actionRecorded ? ' is-recorded' : ''}`} onClick={recordSelfReport} disabled={actionRecorded}>
                      <span className="self-report-check"><Icon name={actionRecorded ? 'check' : 'arrow'} size={16} /></span>
                      <span>{actionRecorded ? copy.sentDone : copy.sentButton}</span>
                    </button>
                    <div className="self-report-count"><strong>{actionCounterValue}</strong><span>{copy.localCounter}</span></div>
                    <p>{copy.counterNote}</p>
                  </div>
                </aside>
              </div>
              <div className="result-bottom">
                <span><Icon name="shield" size={16} />{copy.demoBody}</span>
                <button type="button" className="text-button" onClick={startExperiment}><Icon name="reset" size={16} />{copy.restart}</button>
              </div>
            </div>
          )}
        </section>

        <section className="source-section section-wrap" aria-label={copy.sourceLabel}>
          <div className="source-mark"><span>i</span></div>
          <div><span className="source-kicker">{copy.sourceLabel}</span><p>{copy.sourceText}</p></div>
          <span className="source-page">05 / CASE</span>
        </section>

        <section className="safety-section" id="safety">
          <div className="safety-inner section-wrap">
            <div className="safety-graphic" aria-hidden="true">
              <div className="safety-ring ring-a" /><div className="safety-ring ring-b" />
              <div className="safety-shield"><Icon name="shield" size={40} /></div>
              <span className="safety-orb orb-a" /><span className="safety-orb orb-b" />
              <span className="safety-number">01</span>
            </div>
            <div className="safety-copy">
              <div className="eyebrow"><span className="section-number">03</span>{copy.privacyEyebrow}</div>
              <h2>{copy.privacyTitle}</h2>
              <p>{copy.privacyBody}</p>
              <div className="privacy-tags"><span><Icon name="check" size={15} />{language === 'kk' ? 'Аты-жөнсіз' : 'Без имени'}</span><span><Icon name="check" size={15} />{language === 'kk' ? 'Тіркелусіз' : 'Без регистрации'}</span><span><Icon name="check" size={15} />{language === 'kk' ? 'Дерек серверге жіберілмейді' : 'Данные не уходят на сервер'}</span></div>
              <button type="button" className="text-button clear-button" onClick={clearLocalData}><Icon name="reset" size={16} />{copy.clearData}</button>
            </div>
          </div>
        </section>

        <section className="honesty-section section-wrap">
          <div className="honesty-card">
            <div className="honesty-icon"><Icon name="shield" size={23} /></div>
            <div><div className="eyebrow">{copy.demoEyebrow}</div><h2>{copy.demoTitle}</h2><p>{copy.demoBody}</p></div>
            <span className="honesty-label">{language === 'kk' ? <>ДЕМО<br />НҰСҚА</> : <>ДЕМО<br />РЕЖИМ</>}</span>
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a className="footer-brand" href="#top" onClick={returnHome}>QADAM<span>.</span></a>
        <p>{copy.footerNote}</p>
        <span className="footer-city">{APP_CONFIG.city[language]} · 2026</span>
      </footer>

      {toast && <div className="toast" role="status" aria-live="polite"><span className="toast-check"><Icon name="check" size={16} /></span>{toast}</div>}
    </div>
  );
}
