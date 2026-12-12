/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/react';

const TELEGRAM_URL = 'https://t.me/username';
const WHATSAPP_URL = 'https://wa.me/79922223939';
const PHONE_DISPLAY = '+7 992 222-39-39';
const PHONE_HREF = 'tel:+79922223939';
const ADDRESS = 'Краснофлотская ул., 15Б';
const CITY = 'Пермь';
const SCHEDULE = 'Пн–Пт 10:00–19:00, Сб 10:00–15:00, Вс выходной';
const YANDEX_ORG_URL =
  'https://yandex.ru/maps/org/otvaga/144906512732?si=g9hvgwt435uv8qa1mf93zdvjrm';

const LOGO_PHOTO = '/assets/aistudio/IMG_8845_5455ea2f.jpeg';
const HERO_PHOTO = '/assets/aistudio/IMG_8842_fd4e76d9.jpeg';
const WORK_PHOTO_1 = '/assets/aistudio/IMG_8844_3aff0692.jpeg';
const WORK_PHOTO_2 = '/assets/aistudio/IMG_8843_7a88d657.jpeg';

const BRANDS = ['Skoda', 'Volkswagen', 'Audi', 'SEAT'] as const;

const SERVICES = [
  { name: 'Диагностика', price: 'от 900 ₽', amount: 900 },
  { name: 'Замена масла и ТО', price: 'от 1 200 ₽', amount: 1200 },
  { name: 'Тормоза', price: 'от 1 500 ₽', amount: 1500 },
  { name: 'Подвеска', price: 'от 900 ₽', amount: 900 },
  { name: 'Двигатель', price: 'от 3 500 ₽', amount: 3500 },
  { name: 'Электрика', price: 'от 1 500 ₽', amount: 1500 },
  { name: 'Шиномонтаж', price: 'по запросу', amount: null },
] as const;

const STEPS = [
  {
    num: '01',
    title: 'Оставляете заявку',
    note: 'Пишете в мессенджер или звоните — выбираем удобное время.',
  },
  {
    num: '02',
    title: 'Привозите авто, осмотр и диагностика',
    note: 'Принимаем машину в бокс и проверяем узлы по регламенту.',
  },
  {
    num: '03',
    title: 'Называем цену, вы решаете',
    note: 'Фиксируем смету и сроки до начала работ.',
  },
  {
    num: '04',
    title: 'Ремонт и выдача с гарантией',
    note: 'Выполняем работы и выдаём письменную гарантию.',
  },
] as const;

const REVIEWS = [
  {
    text: 'Обслуживаю здесь Skoda уже не первый раз. Мастера хорошо знают особенности VAG, в боксах чисто, по срокам и цене всё совпало с тем, что назвали до начала ремонта.',
    author: 'Владелец Skoda · Яндекс Карты',
  },
  {
    text: 'Заезжал на плановое ТО и диагностику подвески. Пока ждал в комнате отдыха с кофе, попутно заметили перегоревшую лампу и сразу заменили без лишних споров.',
    author: 'Владелец Volkswagen · Яндекс Карты',
  },
  {
    text: 'Приятное отношение, своя парковка во дворе и понятная смета. Перед работой всё показали и объяснили, что нужно менять сейчас, а что ещё походит.',
    author: 'Владелец Audi · Яндекс Карты',
  },
] as const;

const FAQ_ITEMS = [
  {
    q: 'Сколько стоит диагностика?',
    a: 'От 900 ₽. При дальнейшем ремонте у нас или отказе от ремонта оплачивать диагностику не нужно — цену работ называем сразу после осмотра.',
  },
  {
    q: 'Что если я откажусь от ремонта?',
    a: 'Просто забираете автомобиль. Без вашего согласия к работам не приступаем и за отказ денег не берём.',
  },
  {
    q: 'Какая гарантия?',
    a: 'Письменная гарантия 12 месяцев на выполненные работы. Условия фиксируются в заказ-наряде при выдаче машины.',
  },
  {
    q: 'Нужна ли запись?',
    a: 'Да, лучше записаться заранее через Telegram, WhatsApp или по телефону, чтобы подъёмник и мастер были свободны ко времени.',
  },
] as const;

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
      className={`border-b pb-4 mb-10 lg:mb-14 text-[14px] ${
        dark
          ? 'border-[#26282C] text-[#8C8F94]'
          : 'border-[#D2D4D7] text-[#6B6E73]'
      }`}
    >
      <span className="text-[#C8421E] font-medium tabular-nums">{num}</span>
      <span> / {title}</span>
    </div>
  );
}

function formatPriceNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export default function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);

  // Состояние калькулятора (без localStorage)
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowMobileBar(!entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  const toggleService = (serviceName: string) => {
    setCopiedNotice(false);
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  };

  const selectBrand = (brand: string) => {
    setCopiedNotice(false);
    setSelectedBrand((prev) => (prev === brand ? null : brand));
  };

  const numericTotal = SERVICES.reduce((sum, item) => {
    if (selectedServices.includes(item.name) && item.amount !== null) {
      return sum + item.amount;
    }
    return sum;
  }, 0);

  const summaryText = (() => {
    if (selectedServices.length === 0) {
      return 'Выберите услуги';
    }
    if (numericTotal === 0) {
      return 'по запросу';
    }
    return `от ${formatPriceNumber(numericTotal)} ₽`;
  })();

  const handleCalcTelegramClick = async () => {
    if (!selectedBrand || selectedServices.length === 0) {
      return;
    }

    const estimatePart =
      numericTotal > 0 ? `от ${formatPriceNumber(numericTotal)} ₽` : 'по запросу';
    const message = `Здравствуйте! Марка: ${selectedBrand}. Нужно: ${selectedServices.join(', ')}. Ориентир: ${estimatePart}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = message;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedNotice(true);
    } catch {
      setCopiedNotice(true);
    }
  };

  return (
    <div className="min-h-dvh bg-[#111214] text-[#F2F2F0] font-sans">
      {/* 01 Первый экран (тёмный #111214) */}
      <section
        ref={heroRef}
        className="relative h-[100svh] min-h-[620px] w-full bg-[#111214] text-[#F2F2F0] overflow-hidden flex flex-col justify-between"
      >
        <img
          src={HERO_PHOTO}
          alt="Автосервис OTVAGA в Перми"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#111214]/35 via-transparent via-55% to-[#111214]/85"
        />

        {/* Шапка */}
        <header className="relative z-10 w-full max-w-[1180px] mx-auto px-6 sm:px-10 pt-6 sm:pt-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#"
              aria-label="OTVAGA — в начало"
              className="block w-12 h-6 rounded-[2px] overflow-hidden bg-white shrink-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F2F2F0]"
            >
              <img
                src={LOGO_PHOTO}
                alt="Логотип OTVAGA"
                className="w-full h-full object-cover object-[50%_38%]"
              />
            </a>
            <span className="text-[13px] text-[#F2F2F0]/85 whitespace-nowrap">
              Автосервис, {CITY}
            </span>
          </div>

          <nav aria-label="Навигация" className="flex items-center gap-5 sm:gap-7">
            <a
              href="#services"
              className="hidden md:inline text-[14px] text-[#F2F2F0] hover:text-[#8C8F94] transition-colors duration-200 whitespace-nowrap"
            >
              Услуги
            </a>
            <a
              href="#works"
              className="hidden md:inline text-[14px] text-[#F2F2F0] hover:text-[#8C8F94] transition-colors duration-200 whitespace-nowrap"
            >
              Работы
            </a>
            <a
              href="#contacts"
              className="hidden md:inline text-[14px] text-[#F2F2F0] hover:text-[#8C8F94] transition-colors duration-200 whitespace-nowrap"
            >
              Контакты
            </a>
            <a
              href={PHONE_HREF}
              className="md:hidden text-[14px] text-[#F2F2F0] whitespace-nowrap"
            >
              Позвонить
            </a>
            <a
              href="#booking"
              className="text-[14px] text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] hover:text-[#8C8F94] transition-colors duration-200 whitespace-nowrap"
            >
              Записаться
            </a>
          </nav>
        </header>

        {/* Нижняя часть первого экрана */}
        <div className="relative z-10 w-full max-w-[1180px] mx-auto px-6 sm:px-10 pb-6 sm:pb-8">
          <div className="mb-7 sm:mb-8">
            <a
              href="#booking"
              className="inline-flex items-center justify-center w-full sm:w-auto h-[56px] px-9 rounded-[2px] bg-[#F2F2F0] hover:opacity-90 text-[#111214] font-medium text-[15px] transition-opacity duration-200 whitespace-nowrap focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F2F2F0]"
            >
              Записаться
            </a>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 sm:gap-8 mb-3 sm:mb-4">
            <p className="text-[20px] sm:text-[24px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F2F2F0]">
              Называем цену до начала ремонта
            </p>
            <p className="text-[14px] leading-[1.45] text-[#F2F2F0]/80">
              Диагностика за 30 минут. Гарантия{' '}
              <span className="whitespace-nowrap">12{'\u00A0'}месяцев</span> в письменном виде
            </p>
          </div>

          <h1 className="font-semibold text-[clamp(64px,20.5vw,240px)] leading-[0.9] tracking-[-0.04em] text-[#F2F2F0] select-none pb-1">
            OTVAGA
          </h1>
        </div>
      </section>

      {/* 02 О нас (светлый #ECEDEE) */}
      <section id="about" className="bg-[#ECEDEE] text-[#111214] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="02" title="О нас" />

          <h2 className="text-[42px] min-[380px]:text-[52px] sm:text-[72px] lg:text-[96px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] text-[#111214]">
            Работаем с VAG.
            <br />
            Знаем, где они ломаются
          </h2>

          <div className="mt-12 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-[20px] sm:text-[22px] leading-[1.4] tracking-[-0.02em] text-[#111214]">
                Обслуживаем Skoda, Volkswagen, Audi и SEAT. Клиенты пишут, что в боксах чисто, а сроки и цена совпадают с тем, что назвали до ремонта.
              </p>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-[1.6] text-[#6B6E73]">
                Краснофлотская ул., 15Б. Пн-Пт 10:00-19:00, Сб 10:00-15:00. 5,0 на Яндекс Картах, более 200 оценок.
              </p>
            </div>
          </div>

          <div className="mt-10 lg:mt-12">
            <a
              href="#booking"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-[#111214] underline underline-offset-4 decoration-[#C8421E] hover:opacity-70 transition-opacity duration-200"
            >
              <span>Записаться</span>
              <span aria-hidden="true" className="text-[#C8421E]">
                →
              </span>
            </a>
          </div>
        </FadeBlock>
      </section>

      {/* 03 Что обслуживаем (тёмный #111214) */}
      <section id="brands" className="bg-[#111214] text-[#F2F2F0] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="03" title="Что обслуживаем" dark />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <ul className="space-y-1 sm:space-y-2">
                {BRANDS.map((brand) => (
                  <li
                    key={brand}
                    className="text-[48px] min-[380px]:text-[54px] sm:text-[78px] lg:text-[98px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] text-[#F2F2F0]"
                  >
                    {brand}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 lg:pt-4">
              <p className="text-[15px] leading-[1.6] text-[#8C8F94]">
                Знаем особенности моделей, подбираем детали под конкретный двигатель
              </p>
            </div>
          </div>
        </FadeBlock>
      </section>

      {/* 04 Услуги (светлый #ECEDEE) */}
      <section id="services" className="bg-[#ECEDEE] text-[#111214] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="04" title="Услуги" />

          <div className="border-t border-[#D2D4D7]">
            {SERVICES.map((service) => (
              <div
                key={service.name}
                className="py-5 sm:py-6 border-b border-[#D2D4D7] flex items-baseline justify-between gap-6"
              >
                <span className="text-[20px] sm:text-[26px] font-medium leading-[1.2] tracking-[-0.02em] text-[#111214]">
                  {service.name}
                </span>
                <span className="text-[15px] text-[#6B6E73] whitespace-nowrap shrink-0 tabular-nums">
                  {service.price}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-10 lg:mt-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <p className="text-[15px] text-[#6B6E73] max-w-[44ch]">
              Точную цену называем после диагностики, до начала работ
            </p>

            <a
              href="#booking"
              className="inline-flex items-center justify-center w-full sm:w-auto h-[56px] px-9 rounded-[2px] bg-[#111214] hover:opacity-85 text-[#F2F2F0] font-medium text-[15px] transition-opacity duration-200 whitespace-nowrap shrink-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#111214]"
            >
              Записаться
            </a>
          </div>
        </FadeBlock>
      </section>

      {/* 05 Рассчитать стоимость (тёмный #111214) */}
      <section id="calculator" className="bg-[#111214] text-[#F2F2F0] py-[90px] lg:py-[140px]">
        <div className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="05" title="Рассчитать стоимость" dark />

          {/* Шаг 1: Марка */}
          <div>
            <p className="text-[14px] text-[#8C8F94] mb-5">Марка</p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-10 gap-y-2">
              {BRANDS.map((brand) => {
                const isSelected = selectedBrand === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectBrand(brand)}
                    className={`min-h-[56px] inline-flex items-center text-left text-[22px] sm:text-[28px] tracking-[-0.02em] cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F2F2F0] ${
                      isSelected
                        ? 'font-semibold text-[#F2F2F0] underline underline-offset-8 decoration-2 decoration-[#C8421E]'
                        : 'font-medium text-[#8C8F94] hover:text-[#F2F2F0]'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Шаг 2: Что нужно сделать */}
          <div className="mt-12 lg:mt-16">
            <p className="text-[14px] text-[#8C8F94] mb-5">Что нужно сделать</p>

            <div className="border-t border-[#26282C]">
              {SERVICES.map((service) => {
                const isChecked = selectedServices.includes(service.name);
                return (
                  <button
                    key={service.name}
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => toggleService(service.name)}
                    className="w-full min-h-[56px] py-4 sm:py-5 border-b border-[#26282C] flex items-center justify-between gap-6 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F2F2F0]"
                  >
                    <span className="flex items-center gap-4 sm:gap-5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-[18px] h-[18px] rounded-[2px] shrink-0 border ${
                          isChecked
                            ? 'bg-[#C8421E] border-[#C8421E]'
                            : 'bg-transparent border-[#8C8F94]'
                        }`}
                      />
                      <span className="text-[18px] sm:text-[24px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F2F2F0]">
                        {service.name}
                      </span>
                    </span>

                    <span className="text-[14px] sm:text-[15px] text-[#8C8F94] whitespace-nowrap shrink-0 tabular-nums">
                      {service.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Итог */}
          <div className="mt-12 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              <div
                key={summaryText}
                className="calc-value-fade text-[44px] min-[380px]:text-[56px] lg:text-[96px] font-medium leading-[1.05] tracking-[-0.03em] text-[#F2F2F0] tabular-nums"
              >
                {summaryText}
              </div>

              <p className="mt-4 text-[14px] sm:text-[15px] text-[#8C8F94] max-w-[46ch]">
                Это ориентир. Точную цену называем после диагностики, до начала работ.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:flex-col lg:items-end">
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCalcTelegramClick}
                className="inline-flex items-center justify-center w-full sm:w-auto h-[56px] px-9 rounded-[2px] bg-[#F2F2F0] hover:opacity-90 text-[#111214] font-medium text-[15px] whitespace-nowrap focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F2F2F0]"
              >
                Записаться
              </a>

              {copiedNotice && (
                <p className="mt-3 text-[13px] text-[#8C8F94]">
                  Расчёт скопирован, вставьте его в чат
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 06 Как проходит запись (светлый #ECEDEE) */}
      <section id="process" className="bg-[#ECEDEE] text-[#111214] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="06" title="Как проходит запись" />

          <div className="border-t border-[#D2D4D7]">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="py-6 sm:py-8 border-b border-[#D2D4D7] grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-baseline"
              >
                <div className="lg:col-span-7 flex items-baseline gap-5 sm:gap-8">
                  <span className="text-[32px] sm:text-[44px] font-medium leading-none tracking-[-0.03em] text-[#C8421E] tabular-nums shrink-0">
                    {step.num}
                  </span>
                  <span className="text-[20px] sm:text-[26px] font-medium leading-[1.2] tracking-[-0.02em] text-[#111214]">
                    {step.title}
                  </span>
                </div>

                <p className="lg:col-span-5 text-[14px] sm:text-[15px] leading-[1.5] text-[#6B6E73] lg:text-right">
                  {step.note}
                </p>
              </div>
            ))}
          </div>
        </FadeBlock>
      </section>

      {/* 07 Работы (тёмный #111214, фото на всю ширину экрана) */}
      <section id="works" className="bg-[#111214] text-[#F2F2F0] py-[90px] lg:py-[140px]">
        <FadeBlock>
          <div className="max-w-[1180px] mx-auto px-6 sm:px-10">
            <SectionLabel num="07" title="Работы" dark />
          </div>

          <div className="space-y-12 lg:space-y-16">
            <div>
              <div className="w-full aspect-[16/10] sm:aspect-[21/9] bg-[#26282C] overflow-hidden">
                <img
                  src={WORK_PHOTO_1}
                  alt="Диагностика и обслуживание двигателя в боксе OTVAGA"
                  className="w-full h-full object-cover object-[50%_58%]"
                />
              </div>
              <div className="max-w-[1180px] mx-auto px-6 sm:px-10 mt-3">
                <p className="text-[14px] text-[#8C8F94]">
                  Диагностика и обслуживание двигателя в боксе
                </p>
              </div>
            </div>

            <div>
              <div className="w-full aspect-[16/10] sm:aspect-[21/9] bg-[#26282C] overflow-hidden">
                <img
                  src={WORK_PHOTO_2}
                  alt="Территория сервиса и парковка на Краснофлотской, 15Б"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="max-w-[1180px] mx-auto px-6 sm:px-10 mt-3">
                <p className="text-[14px] text-[#8C8F94]">
                  Территория сервиса и парковка на Краснофлотской, 15Б
                </p>
              </div>
            </div>
          </div>
        </FadeBlock>
      </section>

      {/* 08 Отзывы (светлый #ECEDEE, отзывы дословно) */}
      <section id="reviews" className="bg-[#ECEDEE] text-[#111214] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="08" title="Отзывы" />

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-6">
            <span className="text-[56px] lg:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] text-[#111214] tabular-nums">
              5,0
            </span>
            <span className="text-[18px] sm:text-[24px] font-medium tracking-[-0.02em] text-[#6B6E73]">
              по отзывам на Яндекс Картах
            </span>
          </div>

          <div className="mt-12 lg:mt-16 border-t border-[#D2D4D7]">
            {REVIEWS.map((review) => (
              <article
                key={review.author}
                className="py-8 sm:py-10 border-b border-[#D2D4D7]"
              >
                <p className="text-[20px] sm:text-[26px] font-medium leading-[1.35] tracking-[-0.02em] text-[#111214] max-w-[46ch]">
                  {review.text}
                </p>
                <p className="mt-4 text-[14px] text-[#6B6E73]">{review.author}</p>
              </article>
            ))}
          </div>
        </FadeBlock>
      </section>

      {/* 09 Вопросы (тёмный #111214) */}
      <section id="faq" className="bg-[#111214] text-[#F2F2F0] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="09" title="Вопросы" dark />

          <div className="border-t border-[#26282C]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="border-b border-[#26282C]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-6 flex items-center justify-between gap-6 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F2F2F0]"
                  >
                    <span className="text-[20px] sm:text-[24px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F2F2F0]">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`text-[22px] leading-none shrink-0 select-none ${
                        isOpen ? 'text-[#C8421E]' : 'text-[#8C8F94]'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pb-6 pr-8">
                      <p className="text-[15px] leading-[1.6] text-[#8C8F94] max-w-[58ch]">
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

      {/* 10 Запись (светлый #ECEDEE) */}
      <section id="booking" className="bg-[#ECEDEE] text-[#111214] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="10" title="Запись" />

          <h2 className="text-[46px] min-[380px]:text-[52px] sm:text-[72px] lg:text-[96px] xl:text-[110px] font-medium leading-[1.05] tracking-[-0.03em] text-[#111214] max-w-[13ch]">
            Запишитесь на диагностику
          </h2>

          <div className="mt-12 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-8 border-t border-[#D2D4D7]">
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-6 border-b border-[#D2D4D7] flex items-center justify-between gap-6 text-[20px] sm:text-[26px] font-medium tracking-[-0.02em] text-[#111214] hover:opacity-70 transition-opacity duration-200"
              >
                <span>Написать в Telegram</span>
                <span aria-hidden="true" className="text-[#C8421E]">
                  →
                </span>
              </a>

              <a
                href={PHONE_HREF}
                className="py-6 border-b border-[#D2D4D7] flex items-center justify-between gap-6 text-[20px] sm:text-[26px] font-medium tracking-[-0.02em] text-[#111214] hover:opacity-70 transition-opacity duration-200 tabular-nums"
              >
                <span>Позвонить {PHONE_DISPLAY}</span>
                <span aria-hidden="true" className="text-[#C8421E]">
                  →
                </span>
              </a>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-6 border-b border-[#D2D4D7] flex items-center justify-between gap-6 text-[20px] sm:text-[26px] font-medium tracking-[-0.02em] text-[#111214] hover:opacity-70 transition-opacity duration-200"
              >
                <span>Написать в WhatsApp</span>
                <span aria-hidden="true" className="text-[#C8421E]">
                  →
                </span>
              </a>
            </div>

            <div className="lg:col-span-4 lg:pt-6">
              <p className="text-[15px] text-[#6B6E73]">
                Ответим в течение 15 минут
              </p>
            </div>
          </div>
        </FadeBlock>
      </section>

      {/* 11 Контакты (тёмный #111214) */}
      <section id="contacts" className="bg-[#111214] text-[#F2F2F0] py-[90px] lg:py-[140px]">
        <FadeBlock className="max-w-[1180px] mx-auto px-6 sm:px-10">
          <SectionLabel num="11" title="Контакты" dark />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-[14px] text-[#8C8F94]">Адрес</p>
              <p className="mt-2 text-[22px] sm:text-[28px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F2F2F0]">
                {CITY}, {ADDRESS}
              </p>
            </div>

            <div className="lg:col-span-4">
              <p className="text-[14px] text-[#8C8F94]">График</p>
              <p className="mt-2 text-[20px] sm:text-[24px] font-medium leading-[1.25] tracking-[-0.02em] text-[#F2F2F0]">
                {SCHEDULE}
              </p>
            </div>

            <div className="lg:col-span-3">
              <p className="text-[14px] text-[#8C8F94]">Телефон</p>
              <a
                href={PHONE_HREF}
                className="mt-2 inline-block text-[20px] sm:text-[24px] font-medium leading-[1.25] tracking-[-0.02em] text-[#F2F2F0] hover:text-[#8C8F94] transition-colors duration-200 tabular-nums"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="mt-10 lg:mt-12">
            <a
              href={YANDEX_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] hover:opacity-70 transition-opacity duration-200"
            >
              <span>Открыть в Яндекс Картах</span>
              <span aria-hidden="true" className="text-[#C8421E]">
                →
              </span>
            </a>
          </div>
        </FadeBlock>
      </section>

      {/* 12 Подвал (тёмный #111214) */}
      <footer className="bg-[#111214] text-[#8C8F94] border-t border-[#26282C] pt-10 pb-[calc(88px+env(safe-area-inset-bottom))] md:py-10">
        <div className="max-w-[1180px] mx-auto px-6 sm:px-10 text-[14px]">
          <p>
            OTVAGA · {new Date().getFullYear()} · {CITY}, {ADDRESS} · {SCHEDULE}
          </p>
        </div>
      </footer>

      {/* Нижняя панель на телефоне: только после прокрутки первого экрана, 52px */}
      {showMobileBar && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#111214] border-t border-[#26282C] px-6 pb-[env(safe-area-inset-bottom)]">
          <div className="h-[52px] flex items-center justify-between gap-4">
            <a
              href={PHONE_HREF}
              className="text-[15px] text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap"
            >
              Позвонить
            </a>
            <a
              href="#booking"
              className="text-[15px] text-[#F2F2F0] underline underline-offset-4 decoration-[#C8421E] whitespace-nowrap"
            >
              Записаться
            </a>
          </div>
        </div>
      )}
      <Analytics />
    </div>
  );
}
