import React, { useState } from "react";
import {
  ShoppingBag,
  Menu,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { money, price } from "./catalog";
const shots = ["room1.webp", "room0.webp", "hero.webp"];
const stories = [
  ["kebab", "С мангала", 1],
  ["boat", "Из печи", 0],
  ["salmon", "Рыбные блюда", 7],
  ["greek", "Салаты", 4],
  ["pasta", "Паста", 8],
  ["pepperoni", "Пицца", 3],
  ["khinkali", "Мясные блюда", 2],
];
export function Cover({ browse, cart, nav, qty }) {
  const [frame, set] = useState(0),
    start = React.useRef(0);
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) =>
      document.body.classList.toggle("inside", !e.isIntersecting),
    );
    io.observe(document.querySelector(".panorama"));
    return () => io.disconnect();
  }, []);
  return (
    <>
      <header className="mast">
        <div className="wrap between">
          <a href="#home" className="wordmark">
            Вершина
          </a>
          <nav>
            <a href="#menu" onClick={() => browse()}>
              Меню
            </a>
            <a href="#evening">Собрать вечер</a>
            <a href="#delivery">Доставка</a>
            <a href="#about">О кафе</a>
            <a href="#contacts">Контакты</a>
          </nav>
          <div className="row">
            <button aria-label={"Корзина, " + qty} onClick={cart}>
              <ShoppingBag />
              {qty > 0 && <b>{qty}</b>}
            </button>
            <a href="#hall">Выбрать столик</a>
            <button className="hamb" aria-label="Навигация" onClick={nav}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <section
        className="panorama"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 60) set((frame + (dx < 0 ? 1 : 2)) % 3);
        }}
      >
        <img
          key={frame}
          src={"./" + shots[frame]}
          alt="Демонстрационная иллюстрация кафе"
          fetchPriority="high"
        />
        <div className="caption">
          <small>КАФЕ В ДАВЫДОВО</small>
          <h1>Вершина</h1>
          <a href="#menu" className="meal" onClick={() => browse()}>
            Смотреть меню <ArrowUpRight />
          </a>
        </div>
        <div className="footage">
          <span>Советская, 53А</span>
          <div>
            {shots.map((s, i) => (
              <button
                key={s}
                onClick={() => set(i)}
                aria-pressed={i === frame}
                aria-label={"Кадр " + (i + 1)}
              />
            ))}
          </div>
          <span>Демо · визуализация</span>
        </div>
      </section>
      <div className="story">
        <div className="wrap">
          {stories.slice(0, 3).map(([id, title, idx]) => (
            <a href="#menu" key={id} onClick={() => browse(idx)}>
              <div>
                <img src={"./covers/" + id + ".webp"} alt="" />
              </div>
              <span>
                {title}
                <ArrowUpRight />
              </span>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
export function Evening({ plan }) {
  return (
    <section id="evening">
      <div className="party">
        <div>
          <small>ПОДБОР ПО БЮДЖЕТУ</small>
          <h2>
            Соберите
            <br />
            <i>свой вечер</i>
          </h2>
          <p>
            Сколько вас за столом? Укажите бюджет и повод — подберём блюда на
            всю компанию.
          </p>
          <button className="occasion" onClick={plan}>
            Подобрать блюда <ArrowUpRight />
          </button>
        </div>
        <button
          className="paddle"
          aria-label="Открыть подбор блюд"
          onClick={plan}
        >
          <img loading="lazy" src="./paddle.webp" alt="Хачапури по-аджарски" />
          <span>
            От 1 до 8<br />
            гостей
          </span>
        </button>
      </div>
    </section>
  );
}
const plans = [
  ["Свидание", "salmon pasta soup", "greek vegetables", "boat megrel"],
  ["День рождения", "kebab meat", "greek vegetables", "four pepperoni"],
  ["Семейный ужин", "pasta soup", "margherita four", "greek vegetables"],
  ["С друзьями", "kebab pasta", "vegetables greek", "pepperoni meat"],
  ["Доставка домой", "pasta soup", "boat megrel", "greek vegetables"],
];
export function Planner({ items, apply }) {
  const [kind, K] = useState(3),
    [num, N] = useState(4),
    [budget, B] = useState("4000"),
    [swap, S] = useState({});
  let total = 0;
  const lines = [];
  for (let j = 1; j <= 3; j++) {
    const preferred = plans[kind][j].split(" "),
      count = j === 1 ? num : Math.ceil(num / 2);
    const options = items
      .filter(
        (x) =>
          x.image &&
          !lines.some((l) => l.d.id === x.id) &&
          !["black", "green", "grapes", "khinkali"].includes(x.id),
      )
      .sort(
        (a, b) =>
          (preferred.indexOf(a.id) + 1 || 50) -
            (preferred.indexOf(b.id) + 1 || 50) || price(b) - price(a),
      );
    const possible = options.filter(
      (x) => price(x) * count + total <= Number(budget),
    );
    const d = possible.find((x) => x.id === swap[j]) || possible[0];
    if (d) {
      lines.push({ d, count, possible, j });
      total += price(d) * count;
    } else if (j === 1) break;
  }
  return (
    <>
      <h3>
        Соберите <em>свой вечер</em>
      </h3>
      <div className="choices">
        {plans.map(([title], i) => (
          <button
            key={title}
            aria-pressed={kind === i}
            onClick={() => {
              K(i);
              S({});
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="dateRow">
        <label>
          Гостей
          <select
            value={num}
            onChange={(e) => {
              N(+e.target.value);
              S({});
            }}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label>
          Бюджет на еду, ₽
          <input
            type="number"
            min="1"
            value={budget}
            onChange={(e) => {
              B(e.target.value);
              S({});
            }}
          />
        </label>
      </div>
      <p className="fine">
        По одной порции на гостя и, если хватит бюджета, блюда на общий стол.
        Доставка отдельно.
      </p>
      {lines.map(({ d, count, possible, j }) => (
        <div key={j} className="proposal">
          <img src={d.image} alt="" />
          <label>
            Порций · {count}
            <select
              aria-label={"Заменить блюдо " + j}
              value={d.id}
              onChange={(e) => S({ ...swap, [j]: e.target.value })}
            >
              {possible.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <b>{money(price(d) * count)}</b>
        </div>
      ))}
      {lines.length ? (
        <>
          <div className="between total">
            На компанию <strong key={total}>{money(total)}</strong>
          </div>
          <small>
            Около {money(Math.round(total / num))} на человека. Замена блюда
            пересчитывает остальные позиции.
          </small>
          <button className="btn wide" onClick={() => apply(lines, num, kind)}>
            Добавить подборку в корзину
          </button>
        </>
      ) : (
        <p>
          Для всех гостей не хватает порций. Увеличьте бюджет или уменьшите
          число гостей.
        </p>
      )}
    </>
  );
}
export function Calendar({ day, Y, min }) {
  let [year, month] = day.split("-").map(Number);
  const [step, A] = useState(0),
    start = new Date(year, month - 1 + step, 1),
    offset = (start.getDay() + 6) % 7;
  const fmt = (i) =>
    [
      start.getFullYear(),
      String(start.getMonth() + 1).padStart(2, "0"),
      String(i).padStart(2, "0"),
    ].join("-");
  return (
    <div className="cal">
      <div className="between">
        <button
          type="button"
          aria-label="Предыдущий месяц"
          disabled={fmt(1).slice(0, 7) <= min.slice(0, 7)}
          onClick={() => A(step - 1)}
        >
          <ArrowLeft />
        </button>
        <b>
          {start.toLocaleDateString("ru", { month: "long", year: "numeric" })}
        </b>
        <button
          type="button"
          aria-label="Следующий месяц"
          onClick={() => A(step + 1)}
        >
          <ArrowRight />
        </button>
      </div>
      <div className="days">
        {"Пн Вт Ср Чт Пт Сб Вс".split(" ").map((x) => (
          <small key={x}>{x}</small>
        ))}
        {Array.from(
          { length: new Date(year, month + step, 0).getDate() },
          (_, k) => (
            <button
              key={k}
              type="button"
              style={!k ? { gridColumn: offset + 1 } : {}}
              disabled={fmt(k + 1) < min}
              aria-pressed={day === fmt(k + 1)}
              onClick={() => {
                Y(fmt(k + 1));
                A(0);
              }}
            >
              {k + 1}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
export function Manager({ initialTab, records, update, all, edit, reset }) {
  const [tab, T] = useState(initialTab),
    [filter, F] = useState("");
  const stats = {};
  records
    .filter((r) => !r.status.startsWith("Отмен"))
    .forEach((r) =>
      r.lines?.forEach(([name, n]) => (stats[name] = (stats[name] || 0) + n)),
    );
  return (
    <>
      <h3>
        Панель <em>кафе</em>
      </h3>
      <small>
        Демо в этой вкладке. Изменения видны только здесь и не передаются в
        кафе.
      </small>
      <div className="choices">
        {["Заказы", "Брони", "Меню", "Сводка"].map((t, i) => (
          <button key={i} aria-pressed={tab === i} onClick={() => T(i)}>
            {t}
          </button>
        ))}
      </div>
      {tab < 2 && (
        <>
          {!records.some((r) => r.kind === tab) && (
            <p>Пока пусто. Оформите тестовый заказ или выберите столик.</p>
          )}
          {records.map(
            (r, i) =>
              r.kind === tab && (
                <div className="record" key={records.length - i}>
                  <b>
                    № {records.length - i} · {r.title}
                  </b>
                  {r.lines?.map(([name, n, sum]) => (
                    <small key={name}>
                      {name} × {n} · {money(sum)}
                    </small>
                  ))}
                  <label>
                    Статус
                    <select
                      value={r.status}
                      onChange={(e) =>
                        update(
                          records.map((x, j) =>
                            j === i ? { ...x, status: e.target.value } : x,
                          ),
                        )
                      }
                    >
                      {(tab
                        ? ["Новая", "Подтверждена", "Отменена"]
                        : ["Новый", "Готовится", "Готов", "Выдан", "Отменён"]
                      ).map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                </div>
              ),
          )}
        </>
      )}
      {tab === 2 && (
        <>
          <label>
            Поиск по меню
            <input
              type="search"
              value={filter}
              onChange={(e) => F(e.target.value)}
            />
          </label>
          {all
            .filter((x) => x.name.toLowerCase().includes(filter.toLowerCase()))
            .map((x) => (
              <div className="record" key={x.id}>
                <b>{x.name}</b>
                <div className="between">
                  <label>
                    Цена, ₽
                    <input
                      type="number"
                      min="1"
                      max="99999"
                      defaultValue={x.price}
                      onBlur={(e) => {
                        let v = +e.target.value;
                        if (Number.isInteger(v) && v > 0 && v <= 99999)
                          edit(x.id, { price: v });
                        else e.target.value = x.price;
                      }}
                    />
                  </label>
                  <button
                    className="textlink"
                    onClick={() => edit(x.id, { stop: !x.stop })}
                  >
                    {x.stop ? "Вернуть в меню" : "В стоп-лист"}
                  </button>
                </div>
              </div>
            ))}
        </>
      )}
      {tab === 3 && (
        <>
          <p>
            Заказов · {records.filter((r) => !r.kind).length} / Броней ·{" "}
            {records.filter((r) => r.kind).length}
          </p>
          <p>
            Сумма без отмен ·{" "}
            {money(
              records.reduce(
                (s, r) => s + (r.status.startsWith("Отмен") ? 0 : r.sum || 0),
                0,
              ),
            )}
          </p>
          <b>Популярные блюда</b>
          {Object.entries(stats)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, n]) => (
              <p key={name}>
                {name} · {n}
              </p>
            ))}
          <button className="ghost wide" onClick={reset}>
            Сбросить демоданные
          </button>
        </>
      )}
    </>
  );
}
