import { Evening, Cover, Manager, Planner, Calendar } from "./Experience";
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
        const modelURL = "./room.js?v=8";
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
  const [cart, C] = useState(() => read("bag", {})),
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
  const [attach, bind] = useState(false);
  const timer = useRef(),
    bar = useRef();
  const [mods, change] = useState(() => read("mods", {})),
    [records, update] = useState(() => read("log", [])),
    [focus, Hl] = useState(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("cafe5-log", JSON.stringify(records));
      sessionStorage.setItem("cafe5-mods", JSON.stringify(mods));
    } catch {}
  }, [records, mods]);
  const all = data.items
      .filter((x) => x.active)
      .map((x) => ({ ...x, ...mods[x.id] })),
    items = all.filter((x) => !x.stop);
  function edit(id, diff) {
    change((old) => ({ ...old, [id]: { ...old[id], ...diff } }));
    if (diff.stop) C((old) => ({ ...old, [id]: 0 }));
  }
  function apply(lines, n, k) {
    const next = { ...cart };
    for (const { d, count } of lines) {
      if ((next[d.id] || 0) + count > 20) {
        E("В корзине можно оставить до 20 порций одного блюда.");
        return;
      }
      next[d.id] = (next[d.id] || 0) + count;
    }
    C(next);
    G(n);
    R(tables.findIndex((x) => x[1] >= n));
    U(k !== 4);
    E("");
    P("cart");
  }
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
    Hl(null);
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
  function checkout() {
    try {
      const r = { total: subtotal };
      const title =
        (pickup ? "Самовывоз" : "Доставка · " + distance) +
        " · " +
        money(r.total + fee(r.total)) +
        " · " +
        when +
        " · " +
        payment;
      J(title);
      update([
        {
          title,
          kind: 0,
          status: "Новый",
          sum: subtotal + fee(subtotal),
          lines: bag.map((d) => [d.name, cart[d.id], price(d) * cart[d.id]]),
        },
        ...records,
      ]);
      C({});
      P("ok");
    } catch (e) {
      E(e.message);
    }
  }
  return (
    <div id="home">
      <main>
        <Cover
          browse={(i) => {
            reset();
            if (i != null) {
              K(data.cats[i]);
              requestAnimationFrame(() => {
                const el = bar.current.children[i + 1];
                bar.current.scrollLeft =
                  el.offsetLeft - bar.current.offsetLeft - 16;
              });
            }
          }}
          cart={() => P("cart")}
          nav={() => P("nav")}
          qty={qty}
        />
        <div className="wine">
          <section className="wrap section" id="menu">
            <div className="between title">
              <h2>Меню</h2>
              <button className="planLink" onClick={() => P("plan")}>
                Собрать вечер ↗
              </button>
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
            <div className="book">
              {(() => {
                const d =
                  list.slice(0, limit).find((x) => x.id === focus) || list[0];
                return (
                  d && (
                    <button className="portrait" onClick={() => open(d)}>
                      {d.image && (
                        <img
                          key={d.id}
                          src={d.id === "boat" ? "./hero.webp" : d.image}
                          alt=""
                        />
                      )}
                      <div key={"f" + d.id}>
                        <small>{d.category}</small>
                        <strong>{d.name}</strong>
                        <span>
                          {portion(d)} · {money(price(d))} ↗
                        </span>
                      </div>
                    </button>
                  )
                );
              })()}
              <div className="entries" key={cat + term + sort + favorites}>
                {list.slice(0, limit).map((d, i) => (
                  <article
                    key={d.id}
                    onMouseEnter={() => {if(matchMedia("(hover:hover)").matches) Hl(d.id)}}
                    onFocus={() => {if(innerWidth>760) Hl(d.id)}}
                    style={{ animationDelay: (i % 6) * 28 + "ms" }}
                  >
                    <button
                      className="entry"
                      onClick={() => {
                        Hl(d.id);
                        open(d);
                      }}
                    >
                      {d.image && <img loading="lazy" src={d.image} alt="" />}
                      <div>
                        <strong className="dishName">{d.name}</strong>
                        <small>
                          {portion(d)}
                          {d.desc !== d.category ? " · " + d.desc : ""}
                        </small>
                      </div>
                    </button>
                    <div className="pay">
                      <b>{money(price(d))}</b>
                      {heart(d)}
                      {buy(d)}
                    </div>
                  </article>
                ))}
              </div>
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
        </div>
        <Evening plan={() => P("plan")} />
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
          <div className="split">
            <div className="hallCopy">
              <h2>
                Выберите
                <br />
                <em>столик</em>
              </h2>
              <p>
                Укажите число гостей и дату. Выберите стол на схеме или в
                списке.
              </p>
              <Hall table={table} pick={pick} guests={people} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const slot = [day, time, table].join("/");
                if (
                  records.some(
                    (r) => r.slot === slot && r.status !== "Отменена",
                  )
                ) {
                  E(
                    "Этот столик уже выбран в демо. Измените время или номер стола.",
                  );
                  return;
                }
                const title =
                  "Стол № " +
                  (table + 1) +
                  " · " +
                  people +
                  " чел. · " +
                  day.split("-").reverse().join(".") +
                  " в " +
                  time;
                const combined = attach && qty > 0;
                const summary =
                  title + (combined ? " · Предзаказ " + money(subtotal) : "");
                E("");
                J(summary);
                update([
                  {
                    title: summary,
                    slot,
                    kind: 1,
                    status: "Новая",
                    sum: combined ? subtotal : 0,
                    lines: combined
                      ? bag.map((d) => [
                          d.name,
                          cart[d.id],
                          price(d) * cart[d.id],
                        ])
                      : undefined,
                  },
                  ...records,
                ]);
                if (combined) {
                  C({});
                  bind(false);
                }
                P("ok");
              }}
            >
              <small>Количество гостей</small>
              <div className="picks guests">
                {Array.from({ length: 8 }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={people === i + 1}
                    onClick={() => {
                      G(i + 1);
                      E("");
                      if (tables[table][1] < i + 1)
                        R(tables.findIndex((a) => a[1] >= i + 1));
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <Calendar
                day={day}
                Y={(v) => {
                  Y(v);
                  E("");
                }}
                min={today()}
              />
              <small>Время</small>
              <div className="picks hours">
                {["13:00", "15:00", "17:00", "18:00", "19:00", "20:00"].map(
                  (t) => (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={time === t}
                      onClick={() => {
                        H(t);
                        E("");
                      }}
                    >
                      {t}
                    </button>
                  ),
                )}
              </div>
              <small>Столик</small>
              <div className="seats">
                {tables.map(([name, max], i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={max < people}
                    aria-pressed={table === i}
                    onClick={() => {
                      E("");
                      pick(i);
                    }}
                  >
                    № {i + 1} · {max} мест{max === 2 || max === 4 ? "а" : ""}
                    <small>{name}</small>
                  </button>
                ))}
              </div>
              <small>
                Тестовая бронь. Схема и время условные, запрос в кафе не
                отправляется.
              </small>
              {qty > 0 && (
                <button
                  type="button"
                  className="linkOrder"
                  aria-pressed={attach}
                  onClick={() => bind(!attach)}
                >
                  {attach
                    ? "✓ Блюда добавлены к брони"
                    : "Добавить корзину к брони"}{" "}
                  · {money(subtotal)}
                </button>
              )}
              {error && !panel && <p role="alert">{error}</p>}
              <button className="btn wide" aria-label="Создать тестовую бронь">
                Бронь · № {table + 1} · {day.split("-").reverse().join(".")} ·{" "}
                {time} →
              </button>
            </form>
          </div>
        </section>
        <section className="wrap section faq">
          <h2>
            Перед <em>визитом</em>
          </h2>
          <div>
            <details>
              <summary>Как найти кафе?</summary>
              <p>
                Давыдово, Советская улица, 53А.{" "}
                <a
                  className="textlink"
                  href={mapURL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Карта ↗
                </a>
              </p>
            </details>
            <details>
              <summary>Как выбрать стол?</summary>
              <p>
                Укажите число гостей. На схеме можно повернуть зал и нажать на
                подходящий стол. Для реальной брони позвоните в кафе.
              </p>
            </details>
            <details>
              <summary>Что с предзаказом?</summary>
              <p>
                Соберите корзину, затем выберите «К столику вместо доставки».
                Демо сохранит блюда вместе с бронью в этой вкладке.
              </p>
            </details>
            <details>
              <summary>Есть аллергия?</summary>
              <p>
                Уточните состав блюда и способ приготовления у сотрудников кафе
                до заказа.
              </p>
            </details>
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
          <button className="textlink" onClick={() => P("manager")}>
            Панель кафе · демо
          </button>
        </div>
      </footer>
      <div className="dock">
        <a href="#home" aria-label="Главная" className="start">
          Вершина
        </a>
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
        <button className="cartBtn" onClick={() => P("cart")}>
          <ShoppingBag />
          {qty ? money(subtotal) : "Корзина"}
        </button>
        <button className="extra" aria-label="Ещё" onClick={() => P("nav")}>
          <Menu />
          Ещё
        </button>
      </div>
      {notice && !panel && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {panel && (
        <Modal key={panel} close={close}>
          {panel === "manager" && (
            <Manager
              initialTab={records[0]?.kind || 0}
              all={all}
              records={records}
              edit={edit}
              update={update}
              reset={() => {
                if (
                  confirm("Очистить тестовые записи, изменения меню и корзину?")
                ) {
                  update([]);
                  change({});
                  C({});
                  close();
                }
              }}
            />
          )}
          {panel === "plan" && <Planner items={items} apply={apply} />}
          {panel === "nav" && (
            <div className="mobileLinks">
              <a href="#home" onClick={close}>
                Главная
              </a>
              {links}
              <button className="btn wide" onClick={() => P("plan")}>
                Собрать вечер
              </button>
              <button className="ghost wide" onClick={() => P("manager")}>
                Панель кафе · демо
              </button>
            </div>
          )}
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
                  <a
                    className="textlink"
                    href="#hall"
                    onClick={() => {
                      bind(true);
                      close();
                    }}
                  >
                    К столику вместо доставки ↗
                  </a>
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
                Запись появилась в демопанели этой вкладки. В кафе ничего не
                отправлено.
              </small>
              <button className="btn wide" onClick={() => P("manager")}>
                Панель кафе
              </button>
              <button className="ghost wide" onClick={close}>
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
