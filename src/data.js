export const BRAND_NAME = 'OTVAGA';

export const CONTACTS = {
  phone: '+7 992 222-39-39',
  phoneHref: 'tel:+79922223939',
  telegram: 'https://t.me/username',
  whatsapp: '',
};

export const LOCATION = {
  city: 'Пермь',
  address: 'Краснофлотская ул., 15Б',
  schedule: 'Пн-Пт 10:00-19:00, Сб 10:00-15:00',
  dayOff: 'Вс выходной',
  yandexMapsUrl:
    'https://yandex.ru/maps/org/otvaga/144906512732?si=g9hvgwt435uv8qa1mf93zdvjrm',
};

export const OFFER = {
  diagnosticTime: '30 минут',
  warranty: '12 месяцев',
};

export const BRANDS = ['Skoda', 'Volkswagen', 'Audi', 'SEAT'];

export const SERVICES = [
  { name: 'Диагностика', price: 'от 900 ₽', amount: 900 },
  { name: 'Замена масла и ТО', price: 'от 1 200 ₽', amount: 1200 },
  { name: 'Тормоза', price: 'от 1 500 ₽', amount: 1500 },
  { name: 'Подвеска', price: 'от 900 ₽', amount: 900 },
  { name: 'Двигатель', price: 'от 3 500 ₽', amount: 3500 },
  { name: 'Электрика', price: 'от 1 500 ₽', amount: 1500 },
  { name: 'Шиномонтаж', price: 'по запросу', amount: null },
];

export const STEPS = [
  {
    num: '01',
    title: 'Оставляете заявку',
    note: 'Пишете в мессенджер или звоните, выбираем удобное время.',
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
];

export const REVIEWS = [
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
];

export const FAQ_ITEMS = [
  {
    q: 'Сколько стоит диагностика?',
    a: 'От 900 ₽. При дальнейшем ремонте у нас или отказе от ремонта диагностику оплачивать не нужно. Цену работ называем сразу после осмотра.',
  },
  {
    q: 'Что если я откажусь от ремонта?',
    a: 'Забираете автомобиль без доплат. Без вашего согласия к работам не приступаем.',
  },
  {
    q: 'Какая гарантия?',
    a: 'Письменная гарантия 12 месяцев на выполненные работы. Условия фиксируются в заказ-наряде.',
  },
  {
    q: 'Нужна ли запись?',
    a: 'Да, лучше записаться заранее по телефону или в мессенджере, чтобы подъёмник и мастер были свободны к вашему времени.',
  },
];

export const MASTERS = [];

export const CASES = [];

export const PHOTOS = [
  {
    id: 'hero',
    src: '/assets/aistudio/IMG_8842_fd4e76d9.jpeg',
    width: 768,
    height: 576,
    alt: 'Световая вывеска автосервиса OTVAGA на фасаде бокса',
    caption: '',
    objectPosition: 'object-[48%_44%]',
  },
  {
    id: 'box',
    src: '/assets/aistudio/IMG_8849_79c9ef8b.jpeg',
    width: 504,
    height: 506,
    alt: 'Станок для шиномонтажа и рабочая зона автосервиса OTVAGA',
    caption: '',
    objectPosition: 'object-[50%_50%]',
  },
  {
    id: 'work1',
    src: '/assets/aistudio/IMG_8848_4b6ed024.jpeg',
    width: 498,
    height: 506,
    alt: 'Осмотр подвески автомобиля на подъёмнике в боксе OTVAGA',
    caption: 'Осмотр ходовой на подъёмнике',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'work2',
    src: '/assets/aistudio/IMG_8844_3aff0692.jpeg',
    width: 720,
    height: 1280,
    alt: 'Диагностика двигателя под капотом Skoda в автосервисе OTVAGA',
    caption: 'Диагностика двигателя в боксе',
    objectPosition: 'object-[50%_30%]',
  },
];
