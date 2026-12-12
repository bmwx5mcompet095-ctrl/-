/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  BRAND_NAME,
  BRANDS,
  CASES,
  CONTACTS,
  FAQ_ITEMS,
  LOCATION,
  MASTERS,
  OFFER,
  PHOTOS,
  REVIEWS,
  SERVICES,
  STEPS,
} from './data.js';

interface MasterItem {
  name: string;
  role: string;
  experience: string;
  photo: string;
}

interface CaseItem {
  car: string;
  problem: string;
  works: string;
  term: string;
  price: string;
  photo: string;
}

interface PhotoItem {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  objectPosition?: string;
}

const MASTERS_LIST = MASTERS as MasterItem[];
const CASES_LIST = CASES as CaseItem[];
const PHOTOS_LIST = PHOTOS as PhotoItem[];

function findPhoto(id: string): PhotoItem | undefined {
  return PHOTOS_LIST.find((item) => item.id === id && Boolean(item.src));
}

const YM_ID =
  typeof import.meta.env.VITE_YM_ID === 'string'
    ? import.meta.env.VITE_YM_ID.trim()
    : '';

const TELEGRAM_URL = CONTACTS.telegram.trim();
const WHATSAPP_RAW = CONTACTS.whatsapp.trim();
const WHATSAPP_HREF = WHATSAPP_RAW
  ? WHATSAPP_RAW.startsWith('http')
    ? WHATSAPP_RAW
    : `https://wa.me/${WHATSAPP_RAW.replace(/\D/g, '')}`
  : '';

const COOLDOWN_SECONDS = 30;

type SectionId =
  | 'about'
  | 'brands'
  | 'calculator'
  | 'process'
  | 'works'
  | 'masters'
  | 'cases'
  | 'reviews'
  | 'faq'
  | 'booking';

declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
  }
}

function trackGoal(goalName: string) {
  try {
    if (!YM_ID) return;
    const id = Number(YM_ID);
    if (Number.isFinite(id) && id > 0 && typeof window.ym === 'function') {
      window.ym(id, 'reachGoal', goalName);
    }
  } catch {
    // Игнорируем сбои аналитики
  }
}

function formatPriceNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function extractNationalDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8') || digits.startsWith('7')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

function formatRuPhone(digits: string): string {
  if (!digits) return '';
  let result = `+7 (${digits.slice(0, 3)}`;
  if (digits.length > 3) {
    result += `) ${digits.slice(3, 6)}`;
  }
  if (digits.length > 6) {
    result += `-${digits.slice(6, 8)}`;
  }
  if (digits.length > 8) {
    result += `-${digits.slice(8, 10)}`;
  }
  return result;
}

function FadeBlock({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.06 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-opacity duration-[600ms] ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function SectionLabel({
  num,
  title,
  dark = false,
}: {
  num: string;
  title: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`border-b pb-4 mb-[32px] text-[15px] ${
        dark
          ? 'border-[#26282C] text-[#B2B6BE]'
          : 'border-[#D2D4D7] text-[#575A60]'
      }`}
    >
      <span className="text-[#C8421E] font-medium tabular-nums">{num}</span>
      <span> / {title}</span>
    </div>
  );
}

export default function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [isCalcVisible, setIsCalcVisible] = useState(false);
  const [isBookingVisible, setIsBookingVisible] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#privacy' : false
  );

  const heroPhoto = findPhoto('hero');
  const boxPhoto = findPhoto('box');
  const work1Photo = findPhoto('work1');
  const work2Photo = findPhoto('work2');

  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>({});
  const markPhotoFailed = (id: string) => {
    setFailedPhotoIds((prev) => ({ ...prev, [id]: true }));
  };

  const heroRef = useRef<HTMLElement | null>(null);
  const calcRef = useRef<HTMLElement | null>(null);
  const bookingRef = useRef<HTMLElement | null>(null);

  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // Поля формы заявки
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [carModel, setCarModel] = useState('');
  const [comment, setComment] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [website, setWebsite] = useState('');

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [agreedError, setAgreedError] = useState('');
  const [rateLimitError, setRateLimitError] = useState('');
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const lastAutoCarRef = useRef('');
  const lastAutoCommentRef = useRef('');

  // Синхронизация маршрута #privacy
  useEffect(() => {
    const syncHash = () => {
      const privacyActive = window.location.hash === '#privacy';
      setShowPrivacy(privacyActive);
      if (privacyActive) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // Подключение Яндекс Метрики только при заданной VITE_YM_ID
  useEffect(() => {
    if (!YM_ID) return;
    try {
      const id = Number(YM_ID);
      if (!Number.isFinite(id) || id <= 0) return;
      if (document.querySelector('script[data-ym-tag="true"]')) return;

      window.ym =
        window.ym ||
        function (...args: unknown[]) {
          const fn = window.ym as unknown as { a?: unknown[] };
          fn.a = fn.a || [];
          fn.a.push(args);
        };
      (window.ym as unknown as { l?: number }).l = Date.now();

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://mc.yandex.ru/metrika/tag.js';
      script.dataset.ymTag = 'true';
      document.head.appendChild(script);

      window.ym(id, 'init', {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: false,
      });
    } catch {
      // Игнорируем сбои подключения Метрики
    }
  }, []);

  // Наблюдение за первым экраном, калькулятором и формой записи
  useEffect(() => {
    if (showPrivacy) return;

    const heroEl = heroRef.current;
    const calcEl = calcRef.current;
    const bookingEl = bookingRef.current;

    const heroObserver = heroEl
      ? new IntersectionObserver(
          ([entry]) => {
            setIsHeroVisible(entry.isIntersecting);
          },
          { threshold: 0.05 }
        )
      : null;

    const calcObserver = calcEl
      ? new IntersectionObserver(
          ([entry]) => {
            setIsCalcVisible(entry.isIntersecting);
          },
          { threshold: 0.05 }
        )
      : null;

    const bookingObserver = bookingEl
      ? new IntersectionObserver(
          ([entry]) => {
            setIsBookingVisible(entry.isIntersecting);
          },
          { threshold: 0.05 }
        )
      : null;

    if (heroEl && heroObserver) heroObserver.observe(heroEl);
    if (calcEl && calcObserver) calcObserver.observe(calcEl);
    if (bookingEl && bookingObserver) bookingObserver.observe(bookingEl);

    return () => {
      heroObserver?.disconnect();
      calcObserver?.disconnect();
      bookingObserver?.disconnect();
    };
  }, [showPrivacy]);

  // Обратный отсчёт ограничения 30 секунд между отправками
  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  const numericTotal = SERVICES.reduce((sum, item) => {
    if (selectedServices.includes(item.name) && item.amount !== null) {
      return sum + item.amount;
    }
    return sum;
  }, 0);

  const hasSelectedServices = selectedServices.length > 0;
  const summaryText =
    !hasSelectedServices
      ? ''
      : numericTotal === 0
        ? 'по запросу'
        : `от ${formatPriceNumber(numericTotal)} ₽`;

  // Автоматическая подстановка выбранной марки и услуг в форму записи
  useEffect(() => {
    const nextAutoCar = selectedBrand ?? '';
    if (carModel === '' || carModel === lastAutoCarRef.current) {
      setCarModel(nextAutoCar);
    }
    lastAutoCarRef.current = nextAutoCar;

    const parts: string[] = [];
    if (selectedBrand) {
      parts.push(`Марка: ${selectedBrand}`);
    }
    if (hasSelectedServices) {
      parts.push(`Услуги: ${selectedServices.join(', ')} (${summaryText})`);
    }
    const nextAutoComment = parts.join('. ');

    if (comment === '' || comment === lastAutoCommentRef.current) {
      setComment(nextAutoComment);
    }
    lastAutoCommentRef.current = nextAutoComment;
  }, [selectedBrand, selectedServices, hasSelectedServices, summaryText, carModel, comment]);

  const toggleService = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  };

  const selectBrand = (brand: string) => {
    setSelectedBrand((prev) => (prev === brand ? null : brand));
  };

  const handlePhoneChange = (value: string) => {
    setPhoneError('');
    if (formStatus === 'error') setFormStatus('idle');
    const digits = extractNationalDigits(value);
    setPhone(formatRuPhone(digits));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRateLimitError('');

    if (website.trim().length > 0) {
      setFormStatus('success');
      return;
    }

    if (cooldownLeft > 0) {
      setRateLimitError(`Повторная отправка доступна через ${cooldownLeft} сек.`);
      return;
    }

    let hasError = false;
    if (!name.trim()) {
      setNameError('Укажите имя');
      hasError = true;
    } else {
      setNameError('');
    }

    const digits = extractNationalDigits(phone);
    if (digits.length < 10) {
      setPhoneError('Введите номер телефона полностью');
      hasError = true;
    } else {
      setPhoneError('');
    }

    if (!agreed) {
      setAgreedError('Отметьте согласие на обработку данных');
      hasError = true;
    } else {
      setAgreedError('');
    }

    if (hasError) return;

    setFormStatus('submitting');

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          car: carModel.trim() || selectedBrand || '',
          carModel: carModel.trim(),
          comment: comment.trim(),
          brand: selectedBrand ?? '',
          services: selectedServices,
          total: numericTotal,
          website,
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.status === 429) {
        setCooldownLeft(COOLDOWN_SECONDS);
        setRateLimitError('Отправлять заявку можно раз в 30 секунд');
        setFormStatus('idle');
        return;
      }

      if (response.ok && data && data.ok) {
        setFormStatus('success');
        setCooldownLeft(COOLDOWN_SECONDS);
        trackGoal('lead_submit');
      } else {
        setFormStatus('error');
      }
    } catch {
      setFormStatus('error');
    }
  };

  const openPrivacy = () => {
    window.location.hash = 'privacy';
    setShowPrivacy(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closePrivacy = () => {
    if (window.location.hash === '#privacy') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setShowPrivacy(false);
  };

  const isHeroPhotoShown = Boolean(heroPhoto && !failedPhotoIds.hero);
  const isBoxPhotoShown = Boolean(boxPhoto && !failedPhotoIds.box);
  const isWork1Shown = Boolean(work1Photo && !failedPhotoIds.work1);
  const isWork2Shown = Boolean(work2Photo && !failedPhotoIds.work2);

  // Условные секции: нумерация и чередование пересчитываются без пропусков
  const showWorksSection = isWork1Shown || isWork2Shown;
  const showMastersSection =
    MASTERS_LIST.length > 0 &&
    MASTERS_LIST.every((m) => Boolean(m.photo) && !failedPhotoIds[`master-${m.name}`]);
  const showCasesSection = CASES_LIST.length > 0;
  const showReviewsSection = REVIEWS.length > 0;

  const activeSections: SectionId[] = ['about', 'brands', 'calculator', 'process'];
  if (showWorksSection) activeSections.push('works');
  if (showMastersSection) activeSections.push('masters');
  if (showCasesSection) activeSections.push('cases');
  if (showReviewsSection) activeSections.push('reviews');
  activeSections.push('faq', 'booking');

  const sectionMeta = Object.fromEntries(
    activeSections.map((id, index) => [
      id,
      {
        num: String(index + 2).padStart(2, '0'),
        dark: index % 2 === 1,
      },
    ])
  ) as Record<SectionId, { num: string; dark: boolean }>;

  // Одна нижняя панель: скрывается при форме записи; в блоке калькулятора превращается в итог
  const showBottomBar = !isBookingVisible && (isCalcVisible || !isHeroVisible);

  // Страница #privacy
  if (showPrivacy) {
    return (
      <div className="min-h-dvh bg-[#ECEDEE] text-[#111214] font-sans flex flex-col justify-between">
        <main className="w-full max-w-[1180px] mx-auto px-6 sm:px-10 py-[72px] lg:py-[96px]">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              closePrivacy();
            }}
            className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-medium text-[#111214] underline underline-offset-4 decoration-[#C8421E]"
          >
            <span aria-hidden="true" className="text-[#C8421E]">
              ←
            </span>
            <span>Вернуться на сайт</span>
          </a>

          <div className="border-b border-[#D2D4D7] pb-4 mt-8 mb-[32px] text-[15px] text-[#575A60]">
            <span className="text-[#C8421E] font-medium">{BRAND_NAME}</span>
            <span> / Политика конфиденциальности</span>
          </div>

          <h1 className="text-[40px] min-[380px]:text-[48px] sm:text-[64px] lg:text-[84px] font-medium leading-[1.05] tracking-[-0.03em] text-[#111214] max-w-[16ch]">
            Политика обработки персональных данных
          </h1>

          <div className="mt-[32px] space-y-6 text-[17px] sm:text-[20px] leading-[1.55] tracking-[-0.01em] text-[#111214] max-w-[58ch]">
            <p>
              Какие данные собираем: имя, телефон, марку и модель автомобиля, а также комментарий из формы заявки.
            </p>
            <p>
              Зачем собираем: только для того, чтобы перезвонить или ответить вам по заявке на ремонт и диагностику. Данные передаются владельцу сервиса через Telegram и не используются для рассылок.
            </p>
            <p>
              Как удалить данные: позвоните по телефону{' '}
              <a
                href={CONTACTS.phoneHref}
                onClick={() => trackGoal('phone_click')}
                className="inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap tabular-nums"
              >
                {CONTACTS.phone}
              </a>
              {TELEGRAM_URL && (
                <>
                  {' '}
                  или напишите в{' '}
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGoal('telegram_click')}
                    className="inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-[#C8421E]"
                  >
                    Telegram
                  </a>
                </>
              )}
              .
            </p>
          </div>
        </main>

        <footer className="bg-[#111214] text-[#B2B6BE] py-8">
          <div className="max-w-[1180px] mx-auto px-6 sm:px-10 text-[15px]">
            {BRAND_NAME} · {new Date().getFullYear()} · {LOCATION.city}, {LOCATION.address}
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#ECEDEE] text-[#111214] font-sans">
      {/* 01 Первый экран: сверху вниз — маленькая шапка, выровненное фото вывески, затем текст и кнопка */}
      <section
        ref={heroRef}
        className="min-h-[100svh] w-full bg-[#111214] text-[#F2F2F0] flex flex-col justify-between"
      >
        {/* Маленькая шапка */}
        <header className="w-full max-w-[1180px] mx-auto px-6 sm:px-10 py-4 sm:py-5 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="text-[15px] font-semibold tracking-[0.18em] text-[#F2F2F0] whitespace-nowrap">
              {BRAND_NAME}
            </span>
            <span className="text-[15px] text-[#D8DAE0] whitespace-nowrap truncate">
              Автосервис, {LOCATION.city}
            </span>
          </div>

          <nav aria-label="Навигация" className="shrink-0">
            <a
              href={CONTACTS.phoneHref}
              onClick={() => trackGoal('phone_click')}
              className="inline-flex items-center min-h-[44px] px-1 text-[15px] font-medium text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] hover:text-[#D8DAE0] whitespace-nowrap"
            >
              Позвонить
            </a>
          </nav>
        </header>

        {/* Выровненное фото вывески VAG: overflow-hidden, scale 1.12, rotate 2deg, сплошное тёмное затемнение */}
        {isHeroPhotoShown && heroPhoto && (
          <div className="relative w-full aspect-[4/3] sm:aspect-auto sm:flex-1 sm:min-h-[280px] overflow-hidden">
            <img
              src={heroPhoto.src}
              alt={heroPhoto.alt}
              width={heroPhoto.width}
              height={heroPhoto.height}
              onError={() => markPhotoFailed('hero')}
              className={`w-full h-full object-cover ${
                heroPhoto.objectPosition || 'object-[48%_44%]'
              } scale-[1.12] rotate-[2deg] origin-center saturate-[0.9] contrast-[1.05]`}
            />
            <div aria-hidden="true" className="absolute inset-0 bg-[#111214]/45" />
          </div>
        )}

        {/* Текст и действия под фото */}
        <div className="w-full max-w-[1180px] mx-auto px-6 sm:px-10 py-6 sm:py-8">
          <h1 className="font-semibold text-[clamp(48px,10.5vw,116px)] leading-[0.95] tracking-[-0.03em] text-[#F2F2F0] select-none">
            {BRAND_NAME}
          </h1>

          <p className="mt-3 text-[20px] sm:text-[24px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F2F2F0]">
            Называем цену до начала ремонта
          </p>

          <p className="mt-2 text-[15px] leading-[1.45] text-[#D8DAE0]">
            Диагностика за {OFFER.diagnosticTime}. Гарантия{' '}
            <span className="whitespace-nowrap">12{'\u00A0'}месяцев</span> в письменном виде
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-6">
            <a
              href="#booking"
              className="inline-flex items-center justify-center min-h-[56px] px-9 rounded-[2px] bg-[#F2F2F0] hover:opacity-90 text-[#111214] font-medium text-[15px] whitespace-nowrap"
            >
              Записаться
            </a>
            <a
              href={CONTACTS.phoneHref}
              onClick={() => trackGoal('phone_click')}
              className="inline-flex items-center min-h-[44px] px-1 text-[15px] font-medium text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] hover:text-[#D8DAE0] whitespace-nowrap"
            >
              Позвонить
            </a>
          </div>
        </div>
      </section>

      {/* 02 О нас + Фото 2 */}
      <section
        id="about"
        className={
          sectionMeta.about.dark
            ? 'bg-[#111214] text-[#F2F2F0]'
            : 'bg-[#ECEDEE] text-[#111214]'
        }
      >
        <div className="py-[72px] lg:py-[96px]">
          <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
            <SectionLabel num={sectionMeta.about.num} title="О нас" dark={sectionMeta.about.dark} />

            <h2 className="text-[42px] min-[380px]:text-[52px] sm:text-[72px] lg:text-[96px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em]">
              Работаем с VAG.
              <br />
              Знаем, где они ломаются
            </h2>

            <div className="mt-[32px] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
              <div className="lg:col-span-7">
                <p className="text-[20px] sm:text-[22px] leading-[1.4] tracking-[-0.02em]">
                  Обслуживаем Skoda, Volkswagen, Audi и SEAT. Клиенты пишут, что в боксах чисто, а сроки и цена совпадают с тем, что назвали до ремонта.
                </p>
              </div>
              <div className="lg:col-span-5">
                <p
                  className={`text-[15px] leading-[1.6] ${
                    sectionMeta.about.dark ? 'text-[#B2B6BE]' : 'text-[#575A60]'
                  }`}
                >
                  {LOCATION.address}. {LOCATION.schedule}.
                </p>
              </div>
            </div>
          </FadeBlock>
        </div>

        {isBoxPhotoShown && boxPhoto && (
          <div className="w-full h-[65svh] sm:h-[78svh] overflow-hidden">
            <img
              src={boxPhoto.src}
              alt={boxPhoto.alt}
              width={boxPhoto.width}
              height={boxPhoto.height}
              loading="lazy"
              onError={() => markPhotoFailed('box')}
              className={`w-full h-full object-cover ${
                boxPhoto.objectPosition || 'object-center'
              } saturate-[0.9] contrast-[1.05]`}
            />
          </div>
        )}
      </section>

      {/* 03 Что обслуживаем */}
      <section
        id="brands"
        className={`py-[72px] lg:py-[96px] ${
          sectionMeta.brands.dark
            ? 'bg-[#111214] text-[#F2F2F0]'
            : 'bg-[#ECEDEE] text-[#111214]'
        }`}
      >
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel
            num={sectionMeta.brands.num}
            title="Что обслуживаем"
            dark={sectionMeta.brands.dark}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <ul className="space-y-1 sm:space-y-2">
                {BRANDS.map((brand) => (
                  <li
                    key={brand}
                    className="text-[48px] min-[380px]:text-[56px] sm:text-[78px] lg:text-[98px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em]"
                  >
                    {brand}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 lg:pt-4">
              <p
                className={`text-[15px] leading-[1.6] ${
                  sectionMeta.brands.dark ? 'text-[#B2B6BE]' : 'text-[#575A60]'
                }`}
              >
                Знаем особенности моделей, подбираем детали под конкретный двигатель
              </p>
            </div>
          </div>
        </FadeBlock>
      </section>

      {/* 04 Услуги и расчёт (единый блок) */}
      {(() => {
        const isDark = sectionMeta.calculator.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';
        const btnColor = isDark
          ? 'bg-[#F2F2F0] text-[#111214]'
          : 'bg-[#111214] text-[#F2F2F0]';

        return (
          <section
            id="calculator"
            ref={calcRef}
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <div className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.calculator.num}
                title="Услуги и расчёт"
                dark={isDark}
              />

              {/* Выбор марки */}
              <div>
                <p className={`text-[15px] mb-3 ${mutedText}`}>Марка</p>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-10 gap-y-2">
                  {BRANDS.map((brand) => {
                    const isSelected = selectedBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => selectBrand(brand)}
                        className={`min-h-[56px] inline-flex items-center text-left text-[22px] sm:text-[28px] tracking-[-0.02em] cursor-pointer ${
                          isSelected
                            ? 'font-semibold underline underline-offset-8 decoration-2 decoration-[#C8421E]'
                            : `font-medium ${mutedText} hover:opacity-80`
                        }`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Чекбоксы услуг */}
              <div className="mt-[32px]">
                <p className={`text-[15px] mb-4 ${mutedText}`}>Что нужно сделать</p>

                <div className={`border-t ${lineColor}`}>
                  {SERVICES.map((service) => {
                    const isChecked = selectedServices.includes(service.name);
                    return (
                      <button
                        key={service.name}
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        onClick={() => toggleService(service.name)}
                        className={`w-full min-h-[56px] py-4 sm:py-5 border-b ${lineColor} flex items-center justify-between gap-6 text-left cursor-pointer`}
                      >
                        <span className="flex items-center gap-4 sm:gap-5 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`w-[18px] h-[18px] rounded-[2px] shrink-0 border ${
                              isChecked
                                ? 'bg-[#C8421E] border-[#C8421E]'
                                : isDark
                                  ? 'bg-transparent border-[#B2B6BE]'
                                  : 'bg-transparent border-[#575A60]'
                            }`}
                          />
                          <span className="text-[18px] sm:text-[26px] font-medium leading-[1.2] tracking-[-0.02em]">
                            {service.name}
                          </span>
                        </span>

                        <span
                          className={`text-[15px] whitespace-nowrap shrink-0 tabular-nums ${mutedText}`}
                        >
                          {service.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Итог в секции */}
              <div className="mt-[32px] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
                <div>
                  {hasSelectedServices ? (
                    <>
                      <div
                        key={summaryText}
                        className="calc-value-fade text-[44px] min-[380px]:text-[56px] lg:text-[96px] font-medium leading-[1.05] tracking-[-0.03em] tabular-nums"
                      >
                        {summaryText}
                      </div>
                      <p className={`mt-3 text-[15px] ${mutedText}`}>
                        Цена после диагностики
                      </p>
                    </>
                  ) : (
                    <p className={`text-[15px] ${mutedText}`}>
                      Отметьте услуги, чтобы увидеть сумму
                    </p>
                  )}
                </div>

                <a
                  href="#booking"
                  className={`inline-flex items-center justify-center w-full sm:w-auto min-h-[56px] px-9 rounded-[2px] font-medium text-[15px] whitespace-nowrap shrink-0 hover:opacity-85 ${btnColor}`}
                >
                  Оставить заявку
                </a>
              </div>
            </div>
          </section>
        );
      })()}

      {/* 05 Как проходит запись */}
      {(() => {
        const isDark = sectionMeta.process.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';

        return (
          <section
            id="process"
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.process.num}
                title="Как проходит запись"
                dark={isDark}
              />

              <div className={`border-t ${lineColor}`}>
                {STEPS.map((step) => (
                  <div
                    key={step.num}
                    className={`py-6 sm:py-8 border-b ${lineColor} grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-baseline`}
                  >
                    <div className="lg:col-span-7 flex items-baseline gap-5 sm:gap-8">
                      <span className="text-[32px] sm:text-[44px] font-medium leading-none tracking-[-0.03em] text-[#C8421E] tabular-nums shrink-0">
                        {step.num}
                      </span>
                      <span className="text-[20px] sm:text-[26px] font-medium leading-[1.2] tracking-[-0.02em]">
                        {step.title}
                      </span>
                    </div>

                    <p className={`lg:col-span-5 text-[15px] leading-[1.5] lg:text-right ${mutedText}`}>
                      {step.note}
                    </p>
                  </div>
                ))}
              </div>
            </FadeBlock>
          </section>
        );
      })()}

      {/* 06 Работы */}
      {showWorksSection && (() => {
        const isDark = sectionMeta.works.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';

        return (
          <section
            id="works"
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <div className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.works.num}
                title="Работы"
                dark={isDark}
              />

              <div className="flex flex-col gap-[24px]">
                {isWork1Shown && work1Photo && (
                  <div className="w-full">
                    <div className="w-full aspect-[4/3] overflow-hidden rounded-[2px]">
                      <img
                        src={work1Photo.src}
                        alt={work1Photo.alt}
                        width={work1Photo.width}
                        height={work1Photo.height}
                        loading="lazy"
                        onError={() => markPhotoFailed('work1')}
                        className={`w-full h-full object-cover ${
                          work1Photo.objectPosition || 'object-[50%_30%]'
                        } saturate-[0.9] contrast-[1.05]`}
                      />
                    </div>
                    {work1Photo.caption && (
                      <p className={`mt-3 text-[15px] ${mutedText}`}>
                        {work1Photo.caption}
                      </p>
                    )}
                  </div>
                )}

                {isWork2Shown && work2Photo && (
                  <div className="w-full">
                    <div className="w-full aspect-[4/3] overflow-hidden rounded-[2px]">
                      <img
                        src={work2Photo.src}
                        alt={work2Photo.alt}
                        width={work2Photo.width}
                        height={work2Photo.height}
                        loading="lazy"
                        onError={() => markPhotoFailed('work2')}
                        className={`w-full h-full object-cover ${
                          work2Photo.objectPosition || 'object-[50%_30%]'
                        } saturate-[0.9] contrast-[1.05]`}
                      />
                    </div>
                    {work2Photo.caption && (
                      <p className={`mt-3 text-[15px] ${mutedText}`}>
                        {work2Photo.caption}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Мастера (скрыты пока MASTERS пуст) */}
      {showMastersSection && (() => {
        const isDark = sectionMeta.masters.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';

        return (
          <section
            id="masters"
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.masters.num}
                title="Мастера"
                dark={isDark}
              />

              <h2 className="text-[42px] min-[380px]:text-[52px] sm:text-[72px] lg:text-[96px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] max-w-[16ch]">
                Кто будет работать с вашей машиной
              </h2>

              <div className={`mt-[32px] border-t ${lineColor}`}>
                {MASTERS_LIST.map((master) => {
                  const photoKey = `master-${master.name}`;
                  return (
                    <div
                      key={master.name}
                      className={`py-6 sm:py-8 border-b ${lineColor} grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center`}
                    >
                      <div className="w-40 sm:w-48 lg:w-full lg:col-span-3 aspect-[4/5] overflow-hidden rounded-[2px]">
                        <img
                          src={master.photo}
                          alt={master.name}
                          width={400}
                          height={500}
                          loading="lazy"
                          onError={() => markPhotoFailed(photoKey)}
                          className="w-full h-full object-cover object-center grayscale contrast-[1.05]"
                        />
                      </div>

                      <div className="lg:col-span-9 grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-8 items-baseline">
                        <span className="lg:col-span-5 text-[28px] sm:text-[36px] font-medium leading-[1.15] tracking-[-0.02em]">
                          {master.name}
                        </span>
                        <span className={`lg:col-span-7 text-[15px] lg:text-right ${mutedText}`}>
                          {master.role} · {master.experience}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </FadeBlock>
          </section>
        );
      })()}

      {/* Примеры работ (скрыты пока CASES пуст) */}
      {showCasesSection && (() => {
        const isDark = sectionMeta.cases.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';

        return (
          <section
            id="cases"
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.cases.num}
                title="Примеры работ"
                dark={isDark}
              />

              <h2 className="text-[42px] min-[380px]:text-[52px] sm:text-[72px] lg:text-[96px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] max-w-[16ch]">
                Что нашли и сколько стоило
              </h2>

              <div className={`mt-[32px] border-t ${lineColor}`}>
                {CASES_LIST.map((item) => {
                  const photoKey = `case-${item.car}`;
                  const hasPhoto = Boolean(item.photo) && !failedPhotoIds[photoKey];
                  return (
                    <article
                      key={item.car}
                      className={`py-8 sm:py-10 border-b ${lineColor}`}
                    >
                      {hasPhoto && (
                        <div className="mb-6 w-full lg:w-2/3 aspect-[16/10] overflow-hidden rounded-[2px]">
                          <img
                            src={item.photo}
                            alt={item.car}
                            width={960}
                            height={600}
                            loading="lazy"
                            onError={() => markPhotoFailed(photoKey)}
                            className="w-full h-full object-cover object-center saturate-[0.9] contrast-[1.05]"
                          />
                        </div>
                      )}

                      <h3 className="text-[24px] sm:text-[32px] font-medium leading-[1.15] tracking-[-0.02em]">
                        {item.car}
                      </h3>

                      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
                        <div className="lg:col-span-4">
                          <p className={`text-[15px] mb-1 ${mutedText}`}>Проблема</p>
                          <p className="text-[15px] leading-[1.5]">{item.problem}</p>
                        </div>

                        <div className="lg:col-span-5">
                          <p className={`text-[15px] mb-1 ${mutedText}`}>Что сделали</p>
                          <p className="text-[15px] leading-[1.5]">{item.works}</p>
                        </div>

                        <div className="lg:col-span-3 lg:text-right">
                          <p className={`text-[15px] ${mutedText}`}>{item.term}</p>
                          <p className="mt-1 text-[24px] sm:text-[28px] font-medium leading-[1.15] tracking-[-0.02em] tabular-nums">
                            {item.price}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <p className={`mt-8 text-[15px] ${mutedText}`}>
                Опубликовано с согласия клиента
              </p>
            </FadeBlock>
          </section>
        );
      })()}

      {/* 07 Отзывы */}
      {showReviewsSection && (() => {
        const isDark = sectionMeta.reviews.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';

        return (
          <section
            id="reviews"
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.reviews.num}
                title="Отзывы"
                dark={isDark}
              />

              <p className={`text-[18px] sm:text-[24px] font-medium tracking-[-0.02em] ${mutedText}`}>
                Отзывы клиентов с Яндекс Карт
              </p>

              <div className={`mt-[32px] border-t ${lineColor}`}>
                {REVIEWS.map((review) => (
                  <article
                    key={review.author}
                    className={`py-8 sm:py-10 border-b ${lineColor}`}
                  >
                    <p className="text-[20px] sm:text-[26px] font-medium leading-[1.35] tracking-[-0.02em] max-w-[46ch]">
                      {review.text}
                    </p>
                    <p className={`mt-4 text-[15px] ${mutedText}`}>{review.author}</p>
                  </article>
                ))}
              </div>
            </FadeBlock>
          </section>
        );
      })()}

      {/* 08 Вопросы */}
      {(() => {
        const isDark = sectionMeta.faq.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';

        return (
          <section
            id="faq"
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.faq.num}
                title="Вопросы"
                dark={isDark}
              />

              <div className={`border-t ${lineColor}`}>
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className={`border-b ${lineColor}`}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full min-h-[56px] py-5 flex items-center justify-between gap-6 text-left cursor-pointer"
                      >
                        <span className="text-[20px] sm:text-[24px] font-medium leading-[1.2] tracking-[-0.02em]">
                          {item.q}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`text-[22px] leading-none shrink-0 select-none ${
                            isOpen ? 'text-[#C8421E]' : mutedText
                          }`}
                        >
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="pb-6 pr-8">
                          <p className={`text-[15px] leading-[1.6] max-w-[58ch] ${mutedText}`}>
                            {item.a}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </FadeBlock>
          </section>
        );
      })()}

      {/* 09 Запись и контакты */}
      {(() => {
        const isDark = sectionMeta.booking.dark;
        const mutedText = isDark ? 'text-[#B2B6BE]' : 'text-[#575A60]';
        const lineColor = isDark ? 'border-[#26282C]' : 'border-[#D2D4D7]';
        const btnColor = isDark
          ? 'bg-[#F2F2F0] text-[#111214]'
          : 'bg-[#111214] text-[#F2F2F0]';
        const inputClass = isDark
          ? 'w-full min-h-[48px] bg-transparent border-0 border-b border-[#26282C] focus:border-[#F2F2F0] focus:outline-none py-3 text-[16px] text-[#F2F2F0] placeholder:text-[#B2B6BE] rounded-none'
          : 'w-full min-h-[48px] bg-transparent border-0 border-b border-[#D2D4D7] focus:border-[#111214] focus:outline-none py-3 text-[16px] text-[#111214] placeholder:text-[#575A60] rounded-none';

        return (
          <section
            id="booking"
            ref={bookingRef}
            className={`py-[72px] lg:py-[96px] ${
              isDark ? 'bg-[#111214] text-[#F2F2F0]' : 'bg-[#ECEDEE] text-[#111214]'
            }`}
          >
            <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
              <SectionLabel
                num={sectionMeta.booking.num}
                title="Запись"
                dark={isDark}
              />

              <h2 className="text-[46px] min-[380px]:text-[52px] sm:text-[72px] lg:text-[96px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] max-w-[13ch]">
                Запишитесь на диагностику
              </h2>

              <div className="mt-[32px] grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Левая колонка: форма */}
                <div className="lg:col-span-7">
                  {formStatus === 'success' ? (
                    <div className={`py-6 border-t border-b ${lineColor}`}>
                      <p className="text-[20px] sm:text-[24px] font-medium tracking-[-0.02em]">
                        Заявка отправлена, перезвоним в рабочее время
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      {/* Ловушка для ботов */}
                      <div className="sr-only" aria-hidden="true">
                        <label htmlFor="booking-website">Website</label>
                        <input
                          id="booking-website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                        />
                      </div>

                      <div>
                        <label htmlFor="booking-name" className="block text-[15px] mb-1">
                          Имя
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          required
                          maxLength={120}
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            setNameError('');
                            if (formStatus === 'error') setFormStatus('idle');
                          }}
                          placeholder="Как к вам обращаться"
                          autoComplete="name"
                          aria-invalid={Boolean(nameError)}
                          className={inputClass}
                        />
                        {nameError && (
                          <p className="mt-2 text-[15px] text-[#C8421E]">{nameError}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-phone" className="block text-[15px] mb-1">
                          Телефон
                        </label>
                        <input
                          id="booking-phone"
                          type="tel"
                          required
                          inputMode="tel"
                          maxLength={32}
                          value={phone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="+7 (___) ___-__-__"
                          autoComplete="tel"
                          aria-invalid={Boolean(phoneError)}
                          className={inputClass}
                        />
                        {phoneError && (
                          <p className="mt-2 text-[15px] text-[#C8421E]">{phoneError}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-car" className="block text-[15px] mb-1">
                          Марка и модель
                        </label>
                        <input
                          id="booking-car"
                          type="text"
                          maxLength={120}
                          value={carModel}
                          onChange={(e) => {
                            setCarModel(e.target.value);
                            if (formStatus === 'error') setFormStatus('idle');
                          }}
                          placeholder="Например, Skoda Octavia A7"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="booking-comment" className="block text-[15px] mb-1">
                          Комментарий
                        </label>
                        <textarea
                          id="booking-comment"
                          rows={2}
                          maxLength={500}
                          value={comment}
                          onChange={(e) => {
                            setComment(e.target.value);
                            if (formStatus === 'error') setFormStatus('idle');
                          }}
                          placeholder="Что беспокоит или какие работы нужны"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            role="checkbox"
                            id="booking-agreed"
                            aria-checked={agreed}
                            aria-labelledby="booking-agreed-label"
                            onClick={() => {
                              setAgreed((prev) => !prev);
                              setAgreedError('');
                            }}
                            className="min-w-[44px] min-h-[44px] -ml-3 flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <span
                              aria-hidden="true"
                              className={`w-[18px] h-[18px] rounded-[2px] border ${
                                agreed
                                  ? 'bg-[#C8421E] border-[#C8421E]'
                                  : isDark
                                    ? 'bg-transparent border-[#B2B6BE]'
                                    : 'bg-transparent border-[#575A60]'
                              }`}
                            />
                          </button>

                          <div
                            id="booking-agreed-label"
                            className={`pt-2.5 text-[15px] leading-[1.45] ${mutedText}`}
                          >
                            <span
                              onClick={() => {
                                setAgreed((prev) => !prev);
                                setAgreedError('');
                              }}
                              className="cursor-pointer"
                            >
                              Согласен на обработку данных для ответа на заявку.
                            </span>{' '}
                            <a
                              href="#privacy"
                              onClick={openPrivacy}
                              className={`inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-[#C8421E] ${
                                isDark ? 'text-[#F2F2F0]' : 'text-[#111214]'
                              }`}
                            >
                              Политика конфиденциальности
                            </a>
                          </div>
                        </div>

                        {agreedError && (
                          <p className="mt-1 text-[15px] text-[#C8421E]">{agreedError}</p>
                        )}
                      </div>

                      {rateLimitError && (
                        <p className="text-[15px] text-[#C8421E]">{rateLimitError}</p>
                      )}

                      {formStatus === 'error' && (
                        <p className="text-[15px] leading-[1.5]">
                          Не получилось отправить, позвоните{' '}
                          <a
                            href={CONTACTS.phoneHref}
                            onClick={() => trackGoal('phone_click')}
                            className="inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-[#C8421E] tabular-nums whitespace-nowrap"
                          >
                            {CONTACTS.phone}
                          </a>
                        </p>
                      )}

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={formStatus === 'submitting' || cooldownLeft > 0}
                          className={`inline-flex items-center justify-center w-full sm:w-auto min-h-[56px] px-9 rounded-[2px] font-medium text-[15px] whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${btnColor}`}
                        >
                          {formStatus === 'submitting'
                            ? 'Отправляем…'
                            : cooldownLeft > 0
                              ? `Отправить заявку (${cooldownLeft} с)`
                              : 'Отправить заявку'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Правая колонка: контакты и адрес */}
                <div className="lg:col-span-5">
                  <div className={`border-t ${lineColor}`}>
                    {TELEGRAM_URL && (
                      <a
                        href={TELEGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackGoal('telegram_click')}
                        className={`min-h-[56px] py-4 border-b ${lineColor} flex items-center justify-between gap-6 text-[18px] sm:text-[22px] font-medium tracking-[-0.02em]`}
                      >
                        <span>Написать в Telegram</span>
                        <span aria-hidden="true" className="text-[#C8421E]">
                          →
                        </span>
                      </a>
                    )}

                    <a
                      href={CONTACTS.phoneHref}
                      onClick={() => trackGoal('phone_click')}
                      className={`min-h-[56px] py-4 border-b ${lineColor} flex items-center justify-between gap-6 text-[18px] sm:text-[22px] font-medium tracking-[-0.02em] tabular-nums`}
                    >
                      <span>Позвонить {CONTACTS.phone}</span>
                      <span aria-hidden="true" className="text-[#C8421E]">
                        →
                      </span>
                    </a>

                    {WHATSAPP_HREF && (
                      <a
                        href={WHATSAPP_HREF}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`min-h-[56px] py-4 border-b ${lineColor} flex items-center justify-between gap-6 text-[18px] sm:text-[22px] font-medium tracking-[-0.02em]`}
                      >
                        <span>Написать в WhatsApp</span>
                        <span aria-hidden="true" className="text-[#C8421E]">
                          →
                        </span>
                      </a>
                    )}
                  </div>

                  <div className="mt-10 space-y-5">
                    <div>
                      <p className={`text-[15px] ${mutedText}`}>Адрес</p>
                      <p className="mt-1.5 text-[24px] sm:text-[30px] font-medium leading-[1.15] tracking-[-0.02em]">
                        {LOCATION.city}, {LOCATION.address}
                      </p>
                    </div>

                    <div>
                      <p className={`text-[15px] ${mutedText}`}>Часы работы</p>
                      <p className="mt-1.5 text-[18px] sm:text-[22px] font-medium leading-[1.25] tracking-[-0.02em]">
                        {LOCATION.schedule}
                      </p>
                      <p className={`mt-1 text-[15px] ${mutedText}`}>{LOCATION.dayOff}</p>
                    </div>

                    <div className="pt-1">
                      <a
                        href={LOCATION.yandexMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center min-h-[48px] px-6 rounded-[2px] font-medium text-[15px] whitespace-nowrap hover:opacity-85 ${btnColor}`}
                      >
                        Открыть в Яндекс Картах
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </FadeBlock>
          </section>
        );
      })()}

      {/* 10 Подвал + нижний отступ под закреплённую нижнюю панель */}
      <footer
        className={`bg-[#111214] text-[#B2B6BE] pt-10 pb-[calc(88px+env(safe-area-inset-bottom))] ${
          sectionMeta.booking.dark ? 'border-t border-[#26282C]' : ''
        }`}
      >
        <div className="max-w-[1180px] mx-auto px-6 sm:px-10 text-[15px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p>
            {BRAND_NAME} · {new Date().getFullYear()} · {LOCATION.city}, {LOCATION.address} ·{' '}
            {LOCATION.schedule}, {LOCATION.dayOff}
          </p>
          <a
            href="#privacy"
            onClick={openPrivacy}
            className="inline-flex items-center min-h-[44px] text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap self-start sm:self-auto"
          >
            Политика конфиденциальности
          </a>
        </div>
      </footer>

      {/* Одна нижняя панель: в блоке «Услуги и расчёт» превращается в итог, иначе Позвонить / Записаться */}
      {showBottomBar && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#111214] text-[#F2F2F0] border-t border-[#26282C] px-6 sm:px-10 pb-[env(safe-area-inset-bottom)]">
          {isCalcVisible ? (
            hasSelectedServices ? (
              <div className="max-w-[1180px] mx-auto min-h-[64px] py-2 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[18px] sm:text-[20px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F2F2F0] tabular-nums">
                    {summaryText}
                  </div>
                  <p className="text-[15px] leading-[1.3] text-[#B2B6BE]">
                    Цена после диагностики
                  </p>
                </div>

                <a
                  href="#booking"
                  className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap shrink-0"
                >
                  Оставить заявку
                </a>
              </div>
            ) : (
              <div className="max-w-[1180px] mx-auto min-h-[56px] py-2 flex items-center">
                <p className="text-[15px] leading-[1.35] text-[#B2B6BE]">
                  Отметьте услуги, чтобы увидеть сумму
                </p>
              </div>
            )
          ) : (
            <div className="max-w-[1180px] mx-auto h-[56px] flex items-center justify-between gap-4">
              <a
                href={CONTACTS.phoneHref}
                onClick={() => trackGoal('phone_click')}
                className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap"
              >
                Позвонить
              </a>
              <a
                href="#booking"
                className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap"
              >
                Записаться
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
