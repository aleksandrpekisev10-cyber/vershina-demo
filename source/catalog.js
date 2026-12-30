import data from './menu.json';
export const initial=data;
export const price=d=>Math.round(d.price*(100-d.discount)/100);
export const money=p=>p.toLocaleString('ru-RU')+' ₽';
export const mapURL='https://yandex.com/maps/org/vershina/121470948765/';
export async function call(op, payload={}){
 if(op==='catalog')return {menu:initial,version:1};
 if(op==='book'){
  if(!payload.day || !payload.time || !Number.isInteger(payload.people) || payload.people<1 || payload.people>12) throw Error('Выберите дату, время и гостей.');
  return {id:payload.id||crypto.randomUUID()};
 }
 if(op==='order'){
  if(!Array.isArray(payload.lines)||!payload.lines.length)throw Error('Корзина пуста.');
  let total=0;
  for(const line of payload.lines){
   const dish=initial.items.find(d=>d.active&&d.id===line.id);
   if(!dish||!Number.isInteger(line.n)||line.n<1||line.n>20) throw Error('Проверьте количество блюд.');
   total+=price(dish)*line.n;
  }
  return {id:payload.id||crypto.randomUUID(),total};
 }
 throw Error('Недоступно в публичной демонстрации.');
}
