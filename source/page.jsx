import Engraving from "./Engraving";
import React, { useEffect, useRef, useState } from "react";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Plus,
  Minus,
  X,
  Search,
  Menu,
  Phone,
  Utensils,
  Truck,
  Heart,
  CalendarDays,
  ChevronDown,
  Check,
  Rotate3D,
  Store,
  ClipboardList,
  Flame,
} from "lucide-react";
import { initial as data, price, money, mapURL, call } from "./catalog";
const items = data.items.filter((x) => x.active),
  featured = ["boat", "kebab", "salmon", "khinkali", "greek"].map((id) =>
    items.find((x) => x.id === id),
  );
const portion = (d) =>
  typeof d.weight === "number"
    ? d.weight === 1000
      ? "1 кг"
      : d.weight + " г"
    : d.weight;
const nav = [
  ["menu", "Меню"],
  ["delivery", "Доставка"],
  ["hall", "Выбор столика"],
  ["about", "О кафе"],
  ["contacts", "Контакты"],
];
const zones = [
  ["До 3 км", 150, 1500, "30–45"],
  ["3–7 км", 250, 2500, "45–60"],
  ["7–12 км", 400, 3500, "60–90"],
];
const tables = [
  ["У окна", 2],
  ["У окна", 4],
  ["В центре", 4],
  ["В центре", 6],
  ["У стены", 2],
  ["В углу", 8],
];
const today = () => new Date(Date.now() + 10800000).toISOString().slice(0, 10);
function read(key, def) {
  try {
    return JSON.parse(sessionStorage.getItem("cafe5-" + key)) ?? def;
  } catch {
    return def;
  }
}
function Logo() {
  return (
    <a className="brand" href="#home">
      <svg
        viewBox="0 0 64 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M1 38 24 6l8 11L43 2l20 36M14 38l18-21 13 21M25 38l16-20 13 20M1 38h62" />
      </svg>
      ВЕРШИНА
    </a>
  );
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Демонстрация кафе"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button className="circle close" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Hall({ table, pick, guests }) {
  const host = useRef(),
    viewer = useRef(),
    [status, set] = useState(0),
    last = useRef();
  last.current = { table, pick, guests };
  useEffect(() => {
    let off = false;
    let obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const modelURL = "./room.js?v=6";
        import(modelURL)
          .then((m) => {
            if (off) return;
            viewer.current = m.mount(host.current, (i) => last.current.pick(i));
            viewer.current.update(last.current.table, last.current.guests);
            set(1);
          })
          .catch(() => set(-1));
      },
      { rootMargin: "250px" },
    );
    obs.observe(host.current);
    return () => {
      off = true;
      obs.disconnect();
      viewer.current?.dispose();
    };
  }, []);
  useEffect(() => {
    viewer.current?.update(table, guests);
  }, [table, guests]);
  return (
    <div className="viewer">
      <div
        className="viewport"
        ref={host}
        style={{ backgroundImage: status === 1 ? "none" : "url(./room0.webp)" }}
      />
      {status === 1 ? (
        <>
          <div className="views">
            <button onClick={() => viewer.current.view(0)}>Общий вид</button>
            <button onClick={() => viewer.current.view(1)}>Сверху</button>
            <button onClick={() => viewer.current.view(2)}>Ближе</button>
          </div>
          <small>
            <Rotate3D size={17} /> Поверните макет и нажмите на стол
          </small>
        </>
      ) : (
        <small>
          {status === -1
            ? "3D недоступно. Выберите стол из списка."
            : "Эскиз зала"}
        </small>
      )}
    </div>
  );
}
export default function Home() {
  const [slide, S] = useState(0),
    [cart, C] = useState(() => read("bag", {})),
    [likes, L] = useState(() => read("hearts", [])),
    [panel, P] = useState(""),
    [dish, D] = useState(null),
    [cat, K] = useState("Все"),
    [term, T] = useState(""),
    [sort, O] = useState(""),
    [limit, M] = useState(12),
    [favorites, F] = useState(false),
    [zone, Z] = useState(0),
    [pickup, U] = useState(false),
    [sample, B] = useState(1000),
    [useBag, A] = useState(false),
    [day, Y] = useState(today),
    [time, H] = useState("18:00"),
    [people, G] = useState(2),
    [table, R] = useState(0),
    [result, J] = useState(""),
    [payment, Pay] = useState("Картой при получении"),
    [when, W] = useState("Как можно скорее"),
    [error, E] = useState(""),
    [notice, N] = useState("");
  const hero = featured[slide],
    swipe = useRef(),
    timer = useRef(),
    bar = useRef();
  const bag = items.filter((d) => cart[d.id] > 0),
    qty = bag.reduce((s, d) => s + cart[d.id], 0),
    subtotal = bag.reduce((s, d) => s + price(d) * cart[d.id], 0);
  const [distance, cost, threshold, mins] = zones[zone],
    fee = (sum) => (pickup || sum >= threshold ? 0 : cost),
    amount = useBag ? subtotal : Number(sample) || 0;
  const clean = (s) => s.toLowerCase().replaceAll("ё", "е");
  const rank = (d) => {
    const i = [
      "kebab",
      "khinkali",
      "greek",
      "boat",
      "salmon",
      "pasta",
      "soup",
      "vegetables",
      "margherita",
      "megrel",
      "pepperoni",
      "four",
    ].indexOf(d.id);
    return i >= 0 ? i : d.image ? 20 : 30;
  };
  const list = items
    .filter(
      (d) =>
        (!favorites || likes.includes(d.id)) &&
        (cat === "Все" || cat === d.category) &&
        clean(d.name + " " + d.ingredients + " " + d.category).includes(
          clean(term.trim()),
        ),
    )
    .sort((a, b) =>
      sort === "low"
        ? price(a) - price(b)
        : sort === "high"
          ? price(b) - price(a)
          : rank(a) - rank(b),
    );
  useEffect(() => {
    try {
      sessionStorage.setItem("cafe5-bag", JSON.stringify(cart));
      sessionStorage.setItem("cafe5-hearts", JSON.stringify(likes));
    } catch {}
  }, [cart, likes]);
  useEffect(() => {
    let io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    return () => io.disconnect();
  }, []);
  const changeSlide = (i) => S((i + featured.length) % featured.length);
  function add(d, diff = 1) {
    let next = Math.max(0, Math.min(20, (cart[d.id] || 0) + diff));
    C({ ...cart, [d.id]: next });
    if (!panel && diff > 0) {
      N(d.name + " · в корзине");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => N(""), 1600);
    }
  }
  function heart(d) {
    return (
      <button
        className="heart"
        aria-label={"Избранное: " + d.name}
        aria-pressed={likes.includes(d.id)}
        onClick={() =>
          L(
            likes.includes(d.id)
              ? likes.filter((x) => x !== d.id)
              : [...likes, d.id],
          )
        }
      >
        <Heart
          size={20}
          fill={likes.includes(d.id) ? "currentColor" : "none"}
        />
      </button>
    );
  }
  function buy(d, large = false) {
    let n = cart[d.id] || 0;
    return n ? (
      <div className="qty">
        <button onClick={() => add(d, -1)} aria-label="Убрать одну порцию">
          <Minus />
        </button>
        <b key={n}>{n}</b>
        <button
          disabled={n >= 20}
          onClick={() => add(d)}
          aria-label="Добавить порцию"
        >
          <Plus />
        </button>
      </div>
    ) : (
      <button
        aria-label={"Добавить " + d.name}
        className={large ? "btn" : "add"}
        onClick={() => add(d)}
      >
        {large ? "В корзину · " + money(price(d)) : null}
        <Plus />
      </button>
    );
  }
  function open(d) {
    D(d);
    P("dish");
  }
  function reset() {
    K("Все");
    F(false);
    T("");
    O("");
    M(12);
    bar.current.scrollLeft = 0;
  }
  const close = () => {
    P("");
    E("");
  };
  const links = nav.map(([key, title]) => (
    <a key={key} href={"#" + key} onClick={close}>
      {title}
    </a>
  ));
  function pick(i) {
    if (tables[i][1] >= people) R(i);
  }
  function delivery(sum, full) {
    return (
      <div className="deliveryForm">
        <div className="switch">
          {["Доставка", "Самовывоз"].map((a, i) => (
            <button
              key={a}
              aria-pressed={pickup === !!i}
              onClick={() => U(!!i)}
            >
              {i ? <Store /> : <Truck />}
              {a}
            </button>
          ))}
        </div>
        {!pickup ? (
          <>
            <label>
              Расстояние от кафе
              <select value={zone} onChange={(e) => Z(+e.target.value)}>
                {zones.map(([title], i) => (
                  <option value={i} key={i}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <p>{data.address}</p>
        )}
        {full && (
          <>
            <label>
              Сумма блюд, ₽
              <input
                type="number"
                inputMode="numeric"
                value={useBag ? subtotal : sample}
                min="0"
                max="9999999"
                onChange={(e) => {
                  A(false);
                  B(
                    e.target.value === ""
                      ? ""
                      : Math.max(
                          0,
                          Math.min(9999999, Math.floor(+e.target.value)),
                        ),
                  );
                }}
              />
            </label>
            <button className="textlink" onClick={() => A(!useBag)}>
              {useBag
                ? "Ввести другую сумму"
                : "Взять из корзины · " + money(subtotal)}
            </button>
          </>
        )}
        {!pickup && (
          <>
            <div className="progress">
              <div
                style={{ width: Math.min(100, (sum * 100) / threshold) + "%" }}
              />
            </div>
            <small>
              {sum >= threshold
                ? "Доставка бесплатно"
                : "До бесплатной доставки ещё " + money(threshold - sum)}
            </small>
          </>
        )}
        <div className="between">
          <span>{pickup ? "Самовывоз" : "Доставка · " + mins + " мин"}</span>
          <b>{money(fee(sum))}</b>
        </div>
        <div className="between total">
          Итого <strong key={sum + fee(sum)}>{money(sum + fee(sum))}</strong>
        </div>
        <small>Демо · Тарифы, расстояния и сроки вымышлены.</small>
      </div>
    );
  }
  async function checkout() {
    try {
      const r = await call("order", {
        lines: bag.map((d) => ({ id: d.id, n: cart[d.id] })),
      });
      J(
        (pickup ? "Самовывоз" : "Доставка · " + distance) +
          " · " +
          money(r.total + fee(r.total)) +
          " · " +
          when +
          " · " +
          payment,
      );
      C({});
      P("ok");
    } catch (e) {
      E(e.message);
    }
  }
  return (
    <div id="home">
      <header>
        <div className="wrap between">
          <Logo />
          <nav>{links}</nav>
          <div className="row">
            <button
              className="bag"
              aria-label={"Корзина, " + qty}
              onClick={() => P("cart")}
            >
              <ShoppingBag /> {qty ? money(subtotal) : "Корзина"}{" "}
              <span key={qty}>{qty}</span>
            </button>
            <button
              className="burger"
              aria-label="Навигация"
              onClick={() => P("nav")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main>
        <section
          className="hero"
          onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            let dx = e.changedTouches[0].clientX - swipe.current;
            if (Math.abs(dx) > 60) changeSlide(slide + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="visual" key={hero.id}>
            <img
              src={slide ? hero.image : "./hero.webp"}
              alt={hero.name}
              fetchPriority="high"
            />
          </div>
          <Engraving />
          <div className="wrap heroInner">
            <div className="intro">
              <div className="label">Кафе в Давыдово</div>
              <h1>Вершина</h1>
              <p>
                Грузинские хинкали, хачапури
                <br />и горячие блюда с мангала
              </p>
              <div className="row">
                <a className="btn" href="#menu">
                  Смотреть меню <ArrowRight />
                </a>
                <a className="ghost" href="#hall">
                  Выбрать столик
                </a>
              </div>
            </div>
            <div className="heroBottom between">
              <div className="row paging">
                <button
                  className="circle"
                  aria-label="Назад"
                  onClick={() => changeSlide(slide - 1)}
                >
                  <ArrowLeft />
                </button>
                <span>0{slide + 1}</span>
                <div className="track">
                  <i
                    style={{ transform: "translateX(" + slide * 100 + "%)" }}
                  />
                </div>
                <span>05</span>
                <button
                  className="circle"
                  aria-label="Вперёд"
                  onClick={() => changeSlide(slide + 1)}
                >
                  <ArrowRight />
                </button>
              </div>
              <div className="row heroDish" key={slide}>
                <button onClick={() => open(hero)}>
                  <strong>{hero.name}</strong>
                  <small>
                    {portion(hero)} · {money(hero.price)}
                  </small>
                </button>
                {buy(hero)}
              </div>
            </div>
          </div>
        </section>
        <section className="wrap section" id="menu">
          <div className="between title">
            <h2>Меню</h2>
            <div className="row tools">
              <label className="search">
                <Search />
                <input
                  placeholder="Найти блюдо"
                  aria-label="Поиск"
                  value={term}
                  onChange={(e) => {
                    T(e.target.value);
                    M(12);
                  }}
                />
                {term && (
                  <button aria-label="Очистить" onClick={() => T("")}>
                    <X />
                  </button>
                )}
              </label>
              <button
                className="circle"
                aria-label="Показать избранное"
                aria-pressed={favorites}
                onClick={() => {
                  F(!favorites);
                  K("Все");
                  T("");
                  M(12);
                  bar.current.scrollLeft = 0;
                }}
              >
                <Heart />
              </button>
            </div>
          </div>
          <div className="cats" ref={bar}>
            {["Все", ...data.cats].map((c, i) => (
              <button
                key={c}
                aria-pressed={cat === c}
                onClick={(e) => {
                  K(c);
                  M(12);
                  e.currentTarget.scrollIntoView({
                    behavior: "smooth",
                    inline: "center",
                    block: "nearest",
                  });
                }}
              >
                {
                  [
                    "Все блюда",
                    "Горячие закуски",
                    "Мангал",
                    "Мясо",
                    "Пицца",
                    "Салаты",
                    "Холодные закуски",
                    "Супы",
                    "Рыба",
                    "Паста",
                    "Фрукты",
                  ][i]
                }
              </button>
            ))}
          </div>
          <div className="between sort">
            <small>
              {favorites ? "Избранное" : "Блюд"} · {list.length}
            </small>
            <select
              aria-label="Сортировка"
              value={sort}
              onChange={(e) => O(e.target.value)}
            >
              <option value="">По умолчанию</option>
              <option value="low">Сначала дешевле</option>
              <option value="high">Сначала дороже</option>
            </select>
          </div>
          <div className="grid" key={cat + term + sort + favorites}>
            {list.slice(0, limit).map((d, i) => (
              <article
                key={d.id}
                className={d.image ? "card" : "compact"}
                style={{ "--delay": (i % 6) * 42 + "ms" }}
              >
                {d.image && (
                  <button className="picture" onClick={() => open(d)}>
                    <img
                      loading="lazy"
                      src={d.id === "boat" ? "./hero.webp" : d.image}
                      alt={d.name}
                    />
                  </button>
                )}
                <div className="info">
                  <div className="between">
                    <small>
                      {d.category} · {portion(d)}
                    </small>
                    {heart(d)}
                  </div>
                  <button className="dishName" onClick={() => open(d)}>
                    {d.name}
                  </button>
                  <p>{d.desc === d.category ? "" : d.desc}</p>
                  <div className="between">
                    <b>{money(price(d))}</b>
                    {buy(d)}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!list.length && (
            <p>
              {favorites
                ? "Сохраните блюда, нажав на сердечко."
                : "Блюда не найдены."}{" "}
              <button className="textlink" onClick={reset}>
                Все блюда
              </button>
            </p>
          )}
          {limit < list.length && (
            <button className="ghost more" onClick={() => M(limit + 12)}>
              Показать ещё {Math.min(12, list.length - limit)} <ChevronDown />
            </button>
          )}
          <small className="note">
            Изображения для примера. Цены, наличие и состав уточняйте в кафе.
          </small>
        </section>
        <section className="split wrap section reveal" id="delivery">
          <div>
            <div className="label">
              <Truck /> Доставка и самовывоз
            </div>
            <h2>
              Сколько стоит <em>доставка?</em>
            </h2>
            <p>
              Укажите примерное расстояние и сумму блюд или возьмите её из
              корзины. Выбранная зона сохранится при оформлении.
            </p>
            <a className="textlink" href="#menu">
              Собрать заказ <ArrowRight />
            </a>
          </div>
          <div className="paper">{delivery(amount, true)}</div>
        </section>
        <section className="wrap section reveal" id="hall">
          <div className="label">
            <CalendarDays /> Столики
          </div>
          <h2>
            Выберите <em>место</em>
          </h2>
          <div className="split">
            <Hall table={table} pick={pick} guests={people} />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                J(
                  "Стол № " +
                    (table + 1) +
                    " · " +
                    people +
                    " чел. · " +
                    day.split("-").reverse().join(".") +
                    " в " +
                    time,
                );
                P("ok");
              }}
            >
              <div className="dateRow">
                <label>
                  Дата
                  <input
                    type="date"
                    min={today()}
                    value={day}
                    onChange={(e) => Y(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Время
                  <select value={time} onChange={(e) => H(e.target.value)}>
                    {["13:00", "15:00", "17:00", "18:00", "19:00", "20:00"].map(
                      (t) => (
                        <option key={t}>{t}</option>
                      ),
                    )}
                  </select>
                </label>
              </div>
              <label>
                Количество гостей
                <select
                  value={people}
                  onChange={(e) => {
                    let v = +e.target.value;
                    G(v);
                    if (tables[table][1] < v)
                      R(tables.findIndex((a) => a[1] >= v));
                  }}
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
              <div className="seats">
                {tables.map(([name, max], i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={max < people}
                    aria-pressed={table === i}
                    onClick={() => pick(i)}
                  >
                    № {i + 1} · {max} мест{max === 2 || max === 4 ? "а" : ""}
                    <small>{name}</small>
                  </button>
                ))}
              </div>
              <small>
                Схема, время и места условные. Бронь в кафе не создаётся.
              </small>
              <button className="btn wide">
                Проверить выбор · № {table + 1}
              </button>
            </form>
          </div>
        </section>
        <section className="wrap split section reveal" id="about">
          <div className="roomPhoto">
            <img loading="lazy" src="./room1.webp" alt="Эскиз интерьера" />
            <small>Визуализация · не фото кафе</small>
          </div>
          <div>
            <div className="label">Давыдово</div>
            <h2>
              О <em>кафе</em>
            </h2>
            <p>
              «Вершина» находится на Советской улице, 53А. В меню — блюда с
              мангала, горячие закуски, пицца и паста.
            </p>
            <p>
              Время работы, условия доставки и свободные столики уточняйте по
              телефону.
            </p>
            <a className="textlink" href="tel:+74964175500">
              <Phone />
              {data.phone}
            </a>
          </div>
        </section>
      </main>
      <footer id="contacts">
        <div className="wrap between">
          <Logo />
          <a href={mapURL} target="_blank" rel="noreferrer">
            {data.address} ↗
          </a>
          <a href="tel:+74964175500">{data.phone}</a>
          <small>Демо · YAR Studio</small>
        </div>
      </footer>
      <div className="dock">
        <a href="#menu">
          <Utensils />
          Меню
        </a>
        <a href="#delivery">
          <Truck />
          Доставка
        </a>
        <a href="#hall">
          <CalendarDays />
          Столики
        </a>
        <button onClick={() => P("cart")}>
          <ShoppingBag />
          {qty ? money(subtotal) : "Корзина"}
        </button>
      </div>
      {notice && !panel && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {panel && (
        <Modal close={close}>
          {panel === "nav" && <div className="mobileLinks">{links}</div>}
          {panel === "dish" && (
            <>
              {dish.image && (
                <img className="large" src={dish.image} alt={dish.name} />
              )}
              <div className="between">
                <small>
                  {dish.category} · {portion(dish)}
                </small>
                {heart(dish)}
              </div>
              <h3>{dish.name}</h3>
              <p>{dish.ingredients}</p>
              <small>Состав и аллергены уточните у кафе.</small>
              <div className="row buy">
                {buy(dish, true)}
                <button className="textlink" onClick={() => P("cart")}>
                  Корзина <ArrowRight />
                </button>
              </div>
            </>
          )}
          {panel === "cart" && (
            <>
              <h3>Корзина</h3>
              {!qty ? (
                <>
                  <p>Выберите блюда из меню.</p>
                  <a className="btn" href="#menu" onClick={close}>
                    К меню
                  </a>
                </>
              ) : (
                <>
                  {bag.map((d) => (
                    <div className="line between" key={d.id}>
                      <div>
                        {d.name}
                        <small>{money(cart[d.id] * price(d))}</small>
                      </div>
                      {buy(d)}
                    </div>
                  ))}
                  {delivery(subtotal, false)}
                  <label>
                    Время получения
                    <select value={when} onChange={(e) => W(e.target.value)}>
                      {[
                        "Как можно скорее",
                        "Сегодня вечером",
                        "Завтра днём",
                      ].map((w) => (
                        <option key={w}>{w}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Оплата · демо
                    <select
                      value={payment}
                      onChange={(e) => Pay(e.target.value)}
                    >
                      <option>Картой при получении</option>
                      <option>Наличными при получении</option>
                    </select>
                  </label>
                  <button className="btn wide" onClick={checkout}>
                    Тестовый заказ · {money(subtotal + fee(subtotal))}
                  </button>
                </>
              )}
            </>
          )}
          {panel === "ok" && (
            <>
              <Check />
              <h3>Ваш выбор</h3>
              <p>{result}</p>
              <small>
                Демонстрация завершена. В кафе ничего не отправлено.
              </small>
              <button className="btn wide" onClick={close}>
                Готово
              </button>
            </>
          )}
          {error && <p>{error}</p>}
        </Modal>
      )}
    </div>
  );
}
