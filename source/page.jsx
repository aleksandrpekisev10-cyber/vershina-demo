"use client";
import { useState as state, useEffect as effect, useRef as ref } from "react";
import {
  Home as House,
  ArrowRight,
  MapPin,
  CalendarDays,
  ShoppingBag,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Search,
  SlidersHorizontal,
  Plus,
  Minus,
  ArrowUpRight,
  Pizza,
  Fish,
  Wheat,
  Grape,
  Layers,
  Check,
  Phone,
  Clock,
  Utensils,
  Footprints,
  Truck,
  ZoomIn,
  Salad,
  Flame,
  Croissant,
  ChefHat,
  Soup,
} from "lucide-react";
import { initial, mapURL, call, price, money } from "./catalog";
const two = (n) => String(n).padStart(2, "0");
const nav = [
  ["menu", "Меню"],
  ["about", "О кафе"],
  ["delivery", "Доставка"],
  ["contacts", "Контакты"],
];
const icons = [
  Utensils,
  Croissant,
  Flame,
  ChefHat,
  Pizza,
  Salad,
  Utensils,
  Soup,
  Fish,
  Wheat,
  Grape,
];
function DishLabel({ d, cats }) {
  const Icon = icons[cats.indexOf(d.category) + 1] || Utensils;
  return (
    <span className="dishLabel">
      <Icon size={16} aria-hidden="true" />
      {d.category}
    </span>
  );
}
function Modal({ wide = false, close, children }) {
  const r = ref();
  effect(() => {
    const el = r.current;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      ref={r}
      onCancel={close}
      onClick={(e) => {
        if (e.target === r.current) close();
      }}
    >
      <div className="inside">
        <button className="close circle" aria-label="Закрыть" onClick={close}>
          <X size={21} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Qty({ n, change }) {
  return (
    <div className="qty">
      <button aria-label="Уменьшить" onClick={() => change(-1)}>
        <Minus size={16} />
      </button>
      <span className="amount" key={n}>
        {n}
      </span>
      <button
        disabled={n >= 20}
        aria-label="Увеличить"
        onClick={() => change(1)}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
function Photo({ d, hero = false }) {
  return d.image ? (
    <img
      className="photo"
      src={hero && d.image === "./covers/boat.webp" ? "./hero.webp" : d.image}
      alt={d.name}
      loading={hero ? "eager" : "lazy"}
      fetchPriority={hero ? "high" : "auto"}
    />
  ) : (
    <div className="nophoto">
      <Utensils />
    </div>
  );
}
function portion(d) {
  return typeof d.weight === "number"
    ? d.weight === 1000
      ? "1 кг"
      : d.weight + " г"
    : d.weight;
}
function labelPrice(d) {
  return (
    <b>
      {d.discount > 0 && <del>{money(d.price)}</del>} {money(price(d))}
    </b>
  );
}
export default function Home() {
  const [cfg, config] = state(initial),
    [version, ver] = state(0),
    [err, error] = state(""),
    [slide, show] = state(0),
    [modal, open] = state(""),
    [selected, pick] = state(),
    [split, separate] = state(false),
    [cart, change] = state({}),
    [q, search] = state(""),
    [cat, category] = state("Все"),
    [filter, filters] = state(false),
    [max, budget] = state(0),
    [order, sort] = state(""),
    [mode, setMode] = state("Самовывоз"),
    [limit, more] = state(9),
    [deliveryTime, chooseTime] = state("Ближайшее время"),
    [payment, pay] = state("Картой при получении"),
    [zone, place] = state("Давыдово · Советская улица"),
    [busy, wait] = state(false),
    [receipt, done] = state(null),
    [room, gallery] = state(0),
    [sticky, stick] = state(false),
    [day, date] = state(""),
    [guests, count] = state(2),
    [time, slot] = state("17:00");
  const finger = ref(null),
    hero = ref(),
    grid = ref(),
    bag = ref(),
    requestId = ref(),
    awaiting = ref(false);
  const dishes = cfg.items.filter((d) => d.active),
    slides = ["boat", "kebab", "khinkali", "greek", "salmon"]
      .map((id) => dishes.find((d) => d.id === id && d.image))
      .filter(Boolean),
    dish = slides[slide % slides.length],
    lines = dishes.filter((d) => cart[d.id] > 0),
    qty = lines.reduce((s, d) => s + cart[d.id], 0),
    sum = lines.reduce((s, d) => s + cart[d.id] * price(d), 0);
  const cards = dishes
    .filter(
      (d) =>
        (cat === "Все" || cat === d.category) &&
        (!max || price(d) <= max) &&
        (d.name + " " + d.category + " " + d.ingredients)
          .toLowerCase()
          .includes(q.toLowerCase().trim()),
    )
    .sort((a, b) =>
      order === "asc"
        ? price(a) - price(b)
        : order === "desc"
          ? price(b) - price(a)
          : Number(!!b.image) - Number(!!a.image),
    );
  effect(() => more(9), [cat, q, max, order]);
  function chooseDelivery() {
    setMode("Доставка");
    if (qty) panel("cart");
    else {
      reset();
      location.hash = "menu";
    }
  }
  function refresh() {
    call("catalog")
      .then((r) => {
        config(r.menu);
        ver(r.version);
        error("");
      })
      .catch((e) => error(e.message));
  }
  effect(() => {
    refresh();
    try {
      change(JSON.parse(sessionStorage.getItem("basket") || "{}"));
    } catch {}
    date(new Date(Date.now() + 27 * 36e5).toISOString().slice(0, 10));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function onScroll() {
      stick(scrollY > 50);
      if (!reduce && hero.current) {
        let p = Math.min(1, scrollY / innerHeight);
        hero.current.style.setProperty("--scroll", p);
      }
    }
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
    };
  }, []);
  effect(() => {
    const list = grid.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (!list || reduce.matches || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let step = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          observer.unobserve(el);
          el.style.setProperty("--delay", Math.min(step++, 4) * 52 + "ms");
          el.classList.remove("waiting");
          el.classList.add("arrived");
          el.dataset.seen = "1";
        }
      },
      { rootMargin: "0px 0px 8px 0px" },
    );
    for (const el of list.children) {
      if (el.dataset.seen) continue;
      el.classList.remove("arrived");
      el.classList.add("waiting");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of list.children) el.classList.remove("waiting", "arrived");
    };
  }, [cat, q, order, max, cfg, limit]);
  function panel(p) {
    error("");
    open(p);
    requestId.current = crypto.randomUUID();
    separate(false);
  }
  function detail(d) {
    pick(d);
    panel("dish");
  }
  function add(d, n = 1, e) {
    const next = {
      ...cart,
      [d.id]: Math.max(0, Math.min(20, (cart[d.id] || 0) + n)),
    };
    change(next);
    try {
      sessionStorage.setItem("basket", JSON.stringify(next));
    } catch {}
    if (e && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const a = e.currentTarget.getBoundingClientRect(),
        b = bag.current.getBoundingClientRect();
      const el = document.createElement(d.image ? "img" : "span");
      if (d.image) el.src = d.image;
      else el.textContent = "+1";
      el.setAttribute("aria-hidden", "true");
      el.className = "flight";
      el.style.left = a.x + a.width / 2 - 24 + "px";
      el.style.top = a.y + a.height / 2 - 24 + "px";
      document.body.appendChild(el);
      const x = b.x + b.width / 2 - a.x - a.width / 2,
        y = b.y + b.height / 2 - a.y - a.height / 2;
      el.animate(
        [
          { transform: "scale(.78)" },
          {
            transform:
              "translate(" +
              x * 0.42 +
              "px," +
              (y * 0.42 - 42) +
              "px) scale(1.05)",
            offset: 0.42,
          },
          {
            transform: "translate(" + x + "px," + y + "px) scale(.25)",
            opacity: 0.2,
          },
        ],
        { duration: 540, easing: "cubic-bezier(.3,.05,.38,1)" },
      ).onfinish = () => el.remove();
    }
  }
  function navigate(n) {
    show((slide + n + slides.length) % slides.length);
  }
  function reset() {
    category("Все");
    search("");
    budget(0);
    sort("");
  }
  async function submit(book) {
    if (awaiting.current) return;
    awaiting.current = true;
    wait(true);
    error("");
    try {
      const id = requestId.current;
      const r = await call(
        book ? "book" : "order",
        book
          ? { day, time, people: guests, id }
          : {
              id,
              version,
              mode,
              lines: lines.map((d) => ({ id: d.id, n: cart[d.id] })),
            },
      );
      done({ ...r, book });
      if (!book) {
        change({});
        sessionStorage.removeItem("basket");
      }
      panel("ok");
    } catch (e) {
      error(e.message);
    } finally {
      wait(false);
      awaiting.current = false;
    }
  }
  const links = nav.map(([hash, t]) => (
    <a key={hash} href={"#" + hash} onClick={() => panel("")}>
      {t}
    </a>
  ));
  const booking = (
    <button className="outline booking" onClick={() => panel("book")}>
      <CalendarDays size={18} />
      Забронировать стол
    </button>
  );
  const mark = (
    <a className="logo" href="#home">
      <img src="./favicon.svg" alt="" />
      ВЕРШИНА
    </a>
  );
  const close = () => {
    if (!busy) panel("");
  };
  return (
    <>
      <header className={sticky ? "sticky" : ""}>
        <div className="wrap bar">
          {mark}
          <nav>{links}</nav>
          <div className="actions">
            {booking}
            <button
              ref={bag}
              className="bag"
              aria-label={"Корзина, " + qty}
              onClick={() => panel("cart")}
            >
              <ShoppingBag />
              <b className="amount" key={qty}>
                {qty}
              </b>
            </button>
            <button
              className="mobile"
              aria-label="Навигация"
              onClick={() => panel("nav")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main>
        <section
          id="home"
          ref={hero}
          onTouchStart={(e) => (finger.current = e.touches[0])}
          onTouchEnd={(e) => {
            const a = finger.current,
              b = e.changedTouches[0];
            if (
              a &&
              slides.length &&
              Math.abs(b.clientX - a.clientX) > 65 &&
              Math.abs(b.clientY - a.clientY) < 45
            )
              navigate(b.clientX < a.clientX ? 1 : -1);
          }}
        >
          {dish && (
            <div
              className={"visual " + (dish.id !== "boat" ? "other" : "")}
              key={dish.id}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse") {
                  e.currentTarget.style.setProperty(
                    "--x",
                    (e.clientX / innerWidth - 0.7) * 25 + "px",
                  );
                  e.currentTarget.style.setProperty(
                    "--y",
                    (e.clientY / innerHeight - 0.5) * 20 + "px",
                  );
                }
              }}
            >
              <Photo d={dish} hero />
              <div className="steam" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            </div>
          )}
          <div className="embers" aria-hidden>
            {Array.from({ length: 18 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: 35 + ((i * 47) % 63) + "%",
                  bottom: ((i * 17) % 69) + "%",
                  animationDelay: -i * 0.71 + "s",
                }}
              />
            ))}
          </div>
          <div className="wrap heroInner">
            <div className="intro">
              <span className="eyebrow">
                <MapPin size={16} />
                Кафе · Давыдово
              </span>
              <h1>
                <span>Вкус на</span>
                <br />
                <em>высоте</em>
              </h1>
              <p className="deck">С мангала и из печи — к вашему столу.</p>
              <div className="pair">
                <a href="#menu" className="primary cta">
                  Открыть меню <ArrowRight size={20} />
                </a>
                <button className="outline cta" onClick={chooseDelivery}>
                  <Truck size={19} />
                  Доставка
                </button>
              </div>
            </div>
            {dish && (
              <>
                <button
                  className="hotspot"
                  aria-label={"Открыть " + dish.name}
                  onClick={() => detail(dish)}
                />
                <div className="heroFoot">
                  <div className="slider">
                    <button
                      className="circle"
                      aria-label="Предыдущее блюдо"
                      onClick={() => navigate(-1)}
                    >
                      <ChevronLeft />
                    </button>
                    <button
                      className="circle"
                      aria-label="Следующее блюдо"
                      onClick={() => navigate(1)}
                    >
                      <ChevronRight />
                    </button>
                    <strong>{two((slide % slides.length) + 1)}</strong>
                    <span className="track">
                      <i
                        style={{
                          width:
                            (((slide % slides.length) + 1) * 100) /
                              slides.length +
                            "%",
                        }}
                      />
                    </span>
                    <small>{two(slides.length)}</small>
                  </div>
                  <button className="caption" onClick={() => detail(dish)}>
                    <span className="orb">
                      <ArrowUpRight size={26} />
                    </span>
                    <span key={dish.id}>
                      <small>
                        {portion(dish)} · {money(price(dish))}
                      </small>
                      {dish.name}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
        <section id="menu" className="wrap block">
          <div className="servicebar">
            <span>Как получить заказ?</span>
            {["Самовывоз", "Доставка"].map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {m}
              </button>
            ))}
            <a href="#delivery">
              Условия <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="sectionTop">
            <h2>
              Меню <em>кафе</em>
            </h2>
            <div className="search">
              <label>
                <Search size={19} />
                <input
                  aria-label="Поиск"
                  placeholder="Поиск по меню"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <button
                className={"circle " + (filter || max || order ? "on" : "")}
                aria-label="Фильтры"
                aria-expanded={filter}
                onClick={() => filters(!filter)}
              >
                <SlidersHorizontal size={19} />
              </button>
            </div>
          </div>
          {filter && (
            <div className="filter">
              <label>
                Цена до, ₽
                <input
                  type="number"
                  min="1"
                  value={max || ""}
                  onChange={(e) => budget(Math.max(0, +e.target.value))}
                  placeholder="Без лимита"
                />
              </label>
              <label>
                Сортировка
                <select value={order} onChange={(e) => sort(e.target.value)}>
                  <option value="">По умолчанию</option>
                  <option value="asc">Сначала дешевле</option>
                  <option value="desc">Сначала дороже</option>
                </select>
              </label>
              <button className="sub" onClick={reset}>
                Сбросить
              </button>
            </div>
          )}
          <div className="cats">
            {["Все", ...cfg.cats].map((c, i) => {
              const I = icons[i] || Utensils;
              return (
                <button
                  key={c}
                  aria-pressed={c === cat}
                  className={c === cat ? "on" : ""}
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({
                      block: "nearest",
                      inline: "center",
                    });
                    category(c);
                  }}
                >
                  <I size={17} />
                  {c}
                </button>
              );
            })}
          </div>
          <p className="hint">
            Позиций в меню · {cards.length}　Изображения для примера. Цены и
            наличие уточняйте в кафе.
          </p>
          {err && !modal && (
            <p role="alert">
              {err}{" "}
              <button className="sub" onClick={refresh}>
                Повторить
              </button>
            </p>
          )}
          <div
            className={"grid " + (cat !== "Все" ? "focused" : "")}
            ref={grid}
            key={JSON.stringify([cat, order, q, max])}
          >
            {cards.slice(0, limit).map((d) => (
              <article className={d.image ? "pictured" : "written"} key={d.id}>
                {d.image && (
                  <button
                    className="cover"
                    onClick={() => detail(d)}
                    aria-label={"Посмотреть " + d.name}
                  >
                    <Photo d={d} />
                  </button>
                )}
                <div className="cardbody">
                  <DishLabel d={d} cats={cfg.cats} />
                  <div className="row">
                    <button onClick={() => detail(d)}>
                      <h3>{d.name}</h3>
                    </button>
                    <small>{portion(d)}</small>
                  </div>
                  {d.desc !== d.category && <p>{d.desc}</p>}
                  <div className="row">
                    {labelPrice(d)}
                    {cart[d.id] ? (
                      <Qty n={cart[d.id]} change={(n) => add(d, n)} />
                    ) : (
                      <button className="outline" onClick={(e) => add(d, 1, e)}>
                        <Plus size={16} />
                        Добавить
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {limit < cards.length && (
            <div className="remainder">
              <button className="outline" onClick={() => more(limit + 12)}>
                Показать ещё {Math.min(12, cards.length - limit)}{" "}
                <Plus size={17} />
              </button>
              <span>
                {limit} из {cards.length}
              </span>
            </div>
          )}
          {!cards.length && (
            <div className="empty">
              Блюд не найдено{" "}
              <button className="sub" onClick={reset}>
                Сбросить фильтры
              </button>
            </div>
          )}
        </section>
        <section id="delivery" className="wrap block delivery">
          <div>
            <span className="eyebrow">Заказ с собой</span>
            <h2>
              Доставка <em>или самовывоз</em>
            </h2>
            <p>
              Выберите блюда, проверьте корзину и укажите удобное время. В
              демоверсии можно пройти все шаги без оплаты.
            </p>
            <button className="primary" onClick={chooseDelivery}>
              {qty ? "Перейти к заказу" : "Выбрать блюда"}{" "}
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="deliveryInfo">
            <details open>
              <summary>Куда привезут заказ?</summary>
              <p>
                Зону доставки, стоимость и время в пути уточните у кафе по
                телефону{" "}
                <a href={"tel:" + cfg.phone.replace(/[^+0-9]/g, "")}>
                  {cfg.phone}
                </a>
                . В корзине указана только стоимость блюд.
              </p>
            </details>
            <details>
              <summary>Где забрать заказ?</summary>
              <p>
                {cfg.address}. Перед поездкой уточните время готовности в кафе.
              </p>
            </details>
            <details>
              <summary>Можно ли заказать здесь?</summary>
              <p>
                Это демонстрация. Чтобы сделать настоящий заказ, свяжитесь с
                кафе напрямую.
              </p>
            </details>
          </div>
        </section>
        <section id="about" className="wrap block duo">
          <div>
            <span className="eyebrow">Давыдово</span>
            <h2>О кафе</h2>
            <p>
              «Вершина» находится на Советской улице в Давыдово. В карточке кафе
              указаны летняя терраса, бизнес-ланчи и доставка собственной
              курьерской службой.
            </p>
            <p>Уточните у кафе, что сегодня в меню и когда открыта терраса.</p>
            {booking}
          </div>
          <div id="gallery">
            <button className="room" onClick={() => panel("gallery")}>
              <img
                loading="lazy"
                key={room}
                src={"./room" + room + ".webp"}
                alt="Эскиз интерьера"
              />
              <ZoomIn />
            </button>
            <div className="row">
              <small>Эскиз интерьера · Не фото кафе</small>
              <button
                aria-label="Другой ракурс"
                className="circle"
                onClick={() => gallery(1 - room)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </section>
        <section id="contacts" className="wrap block duo">
          <div>
            <h2>Контакты</h2>
            <p>
              <MapPin />
              {cfg.address}
            </p>
            <p>
              <Phone />
              <a href={"tel:" + cfg.phone.replace(/[^+0-9]/g, "")}>
                {cfg.phone}
              </a>
            </p>
            <p>
              <Clock />
              {cfg.hours}
            </p>
            <a
              className="primary"
              href={mapURL}
              target="_blank"
              rel="noreferrer"
            >
              Открыть Яндекс Карты
            </a>
          </div>
          <a href={mapURL} target="_blank" rel="noreferrer" className="map">
            <svg viewBox="0 0 550 270" aria-hidden="true">
              <pattern
                id="grid"
                width="64"
                height="80"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-16)"
              >
                <rect width="58" height="74" rx="4" fill="#252522" />
              </pattern>
              <rect width="550" height="270" fill="url(#grid)" />
              <path d="M-20 247 591 71" stroke="#99744b" strokeWidth="17" />
              <text
                fill="#191611"
                fontSize="12"
                transform="translate(214 184) rotate(-16)"
              >
                ул. Советская
              </text>
            </svg>
            <span>
              <MapPin size={34} />
              Вершина · 53А
            </span>
            <small>Схема · точка на Яндекс Картах</small>
          </a>
        </section>
      </main>
      <footer className="wrap row">
        {mark}
        <small>Демонстрационная концепция · Заказы в кафе не передаются</small>
        
      </footer>
      <div className="dock" role="navigation" aria-label="Быстрые действия">
        <a href="#home">
          <House />
          Главная
        </a>
        <a href="#menu">
          <BookOpen />
          Меню
        </a>
        <button onClick={() => panel("cart")}>
          <ShoppingBag />
          {qty ? money(sum) : "Корзина"}
        </button>
        <a href="#contacts">
          <Phone />
          Контакты
        </a>
      </div>
      {modal && (
        <Modal
          key={modal}
          close={close}
          wide={modal === "gallery" || (modal === "dish" && !!selected.image)}
        >
          {modal === "nav" && (
            <div className="pad mobilemenu">
              {links}
              {booking}
            </div>
          )}
          {modal === "gallery" && (
            <div className="gallery">
              <img
                key={room}
                src={"./room" + room + ".webp"}
                alt="Демонстрационная визуализация"
              />
              <div className="row">
                Эскиз интерьера · Не фото кафе{" "}
                <button className="circle" onClick={() => gallery(1 - room)}>
                  <ChevronRight />
                </button>
              </div>
            </div>
          )}
          {modal === "dish" && selected && (
            <div className={selected.image ? "detail" : "detail textDetail"}>
              {selected.image && (
                <div className="stage">
                  <Photo d={selected} />
                </div>
              )}
              <div className="pad">
                <span className="eyebrow">Демо · {portion(selected)}</span>
                <h2>{selected.name}</h2>
                <DishLabel d={selected} cats={cfg.cats} />
                <button
                  aria-expanded={split}
                  className="outline full infoToggle"
                  onClick={() => separate(!split)}
                >
                  <Layers size={18} />
                  {split ? "Скрыть состав" : "Посмотреть состав"}
                  <ChevronRight size={17} />
                </button>
                <div
                  className={"recipe" + (split ? " expanded" : "")}
                  aria-hidden={!split}
                >
                  <div>
                    <p>{selected.ingredients}</p>
                  </div>
                </div>
                <button
                  className="primary full"
                  disabled={cart[selected.id] >= 20}
                  onClick={() => {
                    add(selected);
                    panel("cart");
                  }}
                >
                  <ShoppingBag size={18} />
                  {cart[selected.id] >= 20
                    ? "Уже 20 в корзине"
                    : "Добавить · " + money(price(selected))}
                </button>
              </div>
            </div>
          )}
          {modal === "cart" && (
            <div className="pad">
              <h2>Корзина</h2>
              {!qty ? (
                <>
                  <p>Выберите первое блюдо в меню.</p>
                  <a href="#menu" onClick={close} className="primary">
                    Открыть меню
                  </a>
                </>
              ) : (
                <>
                  {lines.map((d) => (
                    <div key={d.id} className="line">
                      <Photo d={d} />
                      <div>
                        {d.name}
                        <br />
                        <b>{money(price(d) * cart[d.id])}</b>
                      </div>
                      <Qty n={cart[d.id]} change={(n) => add(d, n)} />
                    </div>
                  ))}
                  <div className="cats">
                    {[
                      ["Самовывоз", Footprints],
                      ["Доставка", Truck],
                    ].map(([m, I]) => (
                      <button
                        key={m}
                        className={m === mode ? "on" : ""}
                        onClick={() => setMode(m)}
                      >
                        <I size={16} />
                        {m}
                      </button>
                    ))}
                  </div>
                  <div className="choices" key={mode}>
                    {mode === "Доставка" ? (
                      <label>
                        Пример адреса · демо
                        <select
                          value={zone}
                          onChange={(e) => place(e.target.value)}
                        >
                          <option>Давыдово · Советская улица</option>
                          <option>Давыдово · Школьная улица</option>
                        </select>
                      </label>
                    ) : (
                      <p>{cfg.address}</p>
                    )}
                    <label>
                      Когда получить
                      <select
                        value={deliveryTime}
                        onChange={(e) => chooseTime(e.target.value)}
                      >
                        {[
                          "Ближайшее время",
                          "Сегодня вечером",
                          "Завтра днём",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Оплата · демо
                      <select
                        value={payment}
                        onChange={(e) => pay(e.target.value)}
                      >
                        <option>Картой при получении</option>
                        <option>Наличными при получении</option>
                      </select>
                    </label>
                    <small>
                      Выбор для примера. В сумму входят только блюда.
                    </small>
                  </div>
                  <div className="row total">
                    Итого <b>{money(sum)}</b>
                  </div>
                  <small>Демо без оплаты. Кафе не получит этот заказ.</small>
                  <button
                    className="primary full"
                    disabled={busy}
                    onClick={() => submit(false)}
                  >
                    Оформить тестовый заказ
                  </button>
                  <button className="sub full" onClick={close}>
                    Продолжить выбор
                  </button>
                </>
              )}
            </div>
          )}
          {modal === "book" && (
            <div className="pad">
              <span className="eyebrow">Демо</span>
              <h2>Бронь столика</h2>
              <p>Выберите примерное время. Реальный столик не бронируется.</p>
              <label>
                Дата
                <input
                  type="date"
                  value={day}
                  min={new Date(Date.now() + 10800000)
                    .toISOString()
                    .slice(0, 10)}
                  onChange={(e) => date(e.target.value)}
                />
              </label>
              <div className="row">
                <label>
                  Время, МСК
                  <select value={time} onChange={(e) => slot(e.target.value)}>
                    {["13:00", "15:00", "17:00", "19:00", "20:00"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Гости
                  <select
                    value={guests}
                    onChange={(e) => count(+e.target.value)}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                disabled={busy}
                className="primary full"
                onClick={() => submit(true)}
              >
                Создать тестовую бронь
              </button>
            </div>
          )}
          {modal === "ok" && (
            <div className="pad">
              <Check size={42} color="var(--gold)" />
              <h2>{receipt.book ? "Тестовая бронь" : "Тестовый заказ"}</h2>
              <b>
                № {receipt.id.slice(0, 8)} ·{" "}
                {receipt.book ? day + " в " + time : money(receipt.total)}
              </b>
              {!receipt.book && (
                <p>
                  {mode} · {mode === "Доставка" ? zone : cfg.address}
                  <br />
                  {deliveryTime} · {payment}
                </p>
              )}
              <p>
                Тест завершён в браузере. В кафе ничего не отправлено.
              </p>
              <button className="primary full" onClick={close}>
                Готово
              </button>
            </div>
          )}
          {err && <p role="alert">{err}</p>}
        </Modal>
      )}
    </>
  );
}
