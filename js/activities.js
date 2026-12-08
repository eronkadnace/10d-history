import { tribes, people, events, chapters, sources } from '../data/history.js';

const shuffle = values => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
const text = value => Array.isArray(value) ? value.join(' · ') : String(value ?? 'Тодорхойгүй');
const el = (tag, content, className) => {
  const node = document.createElement(tag);
  if (content != null) node.textContent = text(content);
  if (className) node.className = className;
  return node;
};

export function mountActivity(container, type, { onComplete = () => {}, onInspect = () => {}, reducedMotion = false, snapshot = null, onChange = () => {} } = {}) {
  // Versioned, detached JSON data; no DOM nodes or transient drag/timer handles.
  const clone = value => JSON.parse(JSON.stringify(value));
  const saved = snapshot?.version === 1 && snapshot.type === type ? clone(snapshot) : null;
  const state = saved?.state || {};
  const questions = saved?.questions || {};
  const attempts = saved?.attempts || [];
  let capture = () => state;
  let mounting = true;
  let notified = false;
  let lastSnapshot = '';
  let message = saved?.feedback || { message: '', good: false };
  const emit = () => {
    if (mounting || disposed) return;
    const next = { version: 1, type, completed, state: capture(), questions, attempts, feedback: message };
    const json = JSON.stringify(next);
    if (json !== lastSnapshot) { lastSnapshot = json; onChange(JSON.parse(json)); }
  };
  const notifyComplete = () => {
    if (!mounting && !disposed && completed && !notified) { notified = true; onComplete(); }
  };
  const root = el('section', null, 'activity history-activity');
  root.lang = 'mn';
  const abort = new AbortController();
  let disposed = false;
  let completed = saved?.completed === true;
  let timer = null;
  const listen = (node, event, handler) => node.addEventListener(event, e => {
    if (disposed) return;
    handler(e);
    emit();
    notifyComplete();
  }, { signal: abort.signal });
  const button = (label, action, primary = false) => {
    const node = el('button', label, primary ? 'btn primary' : 'btn');
    node.type = 'button';
    listen(node, 'click', action);
    return node;
  };
  const style = el('style', `
.history-activity{--ha-gold:#dcb877;--ha-line:rgba(190,159,108,.32);color:inherit;display:grid;gap:1.1rem;max-width:100%;font-size:1rem;line-height:1.65}
.history-activity *{box-sizing:border-box}.history-activity h2,.history-activity h3,.history-activity p{margin:0 0 .7rem}.history-activity .eyebrow{color:var(--ha-gold);letter-spacing:.16em;font-size:.75rem;text-transform:uppercase}
.history-activity .panel-card{padding:clamp(1rem,3vw,1.5rem);border:1px solid var(--ha-line);border-radius:18px;background:linear-gradient(135deg,rgba(179,142,79,.10),rgba(66,109,111,.08))}
.history-activity .grid{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}.history-activity .ha-row{display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}
.history-activity .btn{min-height:48px;border:1px solid var(--ha-line);border-radius:10px;padding:.6rem .9rem;background:rgba(120,110,90,.10);color:inherit;font:inherit;cursor:pointer;white-space:normal;text-align:start}.history-activity .btn.primary{background:var(--ha-gold);color:#24231e;font-weight:700}.history-activity .btn:hover:not(:disabled){border-color:var(--ha-gold);background-color:rgba(190,159,108,.25)}.history-activity .btn:disabled{opacity:.5;cursor:default}
.history-activity :focus-visible{outline:3px solid #58babc;outline-offset:3px}.history-activity [aria-pressed=true],.history-activity [data-selected=true]{outline:2px solid var(--ha-gold);background:rgba(190,159,108,.22)}.history-activity .muted{opacity:.78;font-size:.9rem}.history-activity .tag{display:inline-block;padding:.15rem .65rem;border:1px solid var(--ha-line);border-radius:99px;font-size:.8rem}.history-activity .feedback{padding:1rem;border-inline-start:3px solid var(--ha-gold);background:rgba(190,159,108,.08);border-radius:5px;white-space:pre-line}.history-activity .feedback:empty{display:none}.history-activity .feedback[data-state=success]{border-color:#67b99c}
.history-activity .ha-map{position:relative;min-height:340px;overflow:hidden;border:1px solid var(--ha-line);border-radius:18px;background:radial-gradient(ellipse at 65% 30%,rgba(102,142,114,.22),transparent 60%),linear-gradient(160deg,rgba(174,137,72,.17),rgba(51,98,113,.16))}.history-activity .ha-map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.history-activity .ha-pin{position:absolute;transform:translate(-50%,-50%);font-size:.8rem;max-width:38%;background:#273a36;color:#fff;z-index:1}.history-activity .ha-map-caption{position:absolute;bottom:.4rem;left:1rem;font-size:.75rem;opacity:.8}
.history-activity label{display:grid;gap:.5rem}.history-activity select,.history-activity input{font:inherit;max-width:100%}.history-activity select{padding:.7rem;border-radius:8px;background:#f5eddb;color:#262c29;border:1px solid var(--ha-line);width:100%}.history-activity input[type=range]{width:100%;accent-color:#b89559}.history-activity .ha-list{display:grid;gap:.7rem;padding:0;list-style:none;margin:0}.history-activity .ha-parchment{padding:1rem;border-radius:5px 15px 15px 5px;background:linear-gradient(100deg,#dfc99b,#f4e7c9);color:#373024;box-shadow:inset 5px 0 #b79760,0 4px 12px #0001}.history-activity .ha-parchment h3{font-size:1rem}.history-activity .ha-tokens{display:grid;grid-template-columns:repeat(auto-fit,minmax(48px,1fr));gap:.5rem}.history-activity .ha-tokens .btn{padding:.6rem .2rem;text-align:center;font-size:.8rem}.history-activity .ha-drop{width:100%;min-height:92px;border:2px dashed var(--ha-gold);text-align:center}.history-activity progress{width:100%;height:12px;accent-color:#b89559}.history-activity .ha-source{overflow-wrap:anywhere;font-size:.8rem;opacity:.75}.history-activity details{margin-top:.6rem}.history-activity summary{cursor:pointer;min-height:48px;padding:.5rem 0}.history-activity .ha-choices{display:grid;gap:.6rem}.history-activity .ha-choices .btn{width:100%}
@media(min-width:680px){.history-activity .ha-map{min-height:400px}.history-activity .ha-pin{font-size:.95rem}.history-activity .ha-split{display:grid;grid-template-columns:1.15fr 1fr;gap:1rem}}
@media(prefers-reduced-motion:reduce){.history-activity *{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
`);
  root.append(style);
  const chapter = chapters.find(item => item.activity === type);
  root.append(el('div', 'СУДАЛ · ТУРШ · ТАЙЛБАРЛА', 'eyebrow'), el('h2', chapter?.title || 'Түүхийн дадлага'));
  if (chapter?.intro) root.append(el('p', chapter.intro, 'muted'));
  const body = el('div');
  const feedback = el('div', null, 'feedback');
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  root.append(body, feedback);
  container.append(root);
  const setMessage = (value, good) => { message = { message: value, good }; };
  const retry = value => { if (!mounting) attempts.push({ state: clone(capture()), message: value }); say(value); };
  const say = (message, good = false) => {
    feedback.textContent = message;
    feedback.dataset.state = good ? 'success' : 'retry';
    setMessage(message, good);
  };
  const finish = message => {
    if (disposed) return;
    say(message, true);
    completed = true;
  };
  const source = (parent, value) => {
    const paragraph = el('p', null, 'ha-source');
    for (const id of Array.isArray(value) ? value : [value]) {
      const entry = sources.find(item => item.id === id);
      if (paragraph.childNodes.length) paragraph.append(document.createTextNode(' · '));
      if (entry && /^https?:\/\//i.test(entry.url)) {
        const link = el('a', entry.title); link.href = entry.url; link.dataset.source = entry.id;
        link.target = '_blank'; link.rel = 'noopener noreferrer'; paragraph.append(link);
      } else paragraph.append(document.createTextNode(text(id)));
    }
    parent.append(paragraph);
  };
  const panel = (parent, title, description) => {
    const node = el('section', null, 'panel-card');
    if (title) node.append(el('h3', title));
    if (description) node.append(el('p', description));
    parent.append(node);
    return node;
  };
  const question = (parent, prompt, options, correct, explanation, success) => {
    const card = panel(parent, prompt);
    const choices = el('div', null, 'ha-choices');
    const answer = questions[prompt] ||= { order: shuffle(options.map((_, i) => i)), attempts: [], solved: false };
    answer.order.forEach(index => {
      const choice = button(options[index], () => {
        if (answer.solved) return;
        answer.attempts.push(index);
        if (index === correct) {
          answer.solved = true;
          choices.querySelectorAll('button').forEach(node => { node.disabled = true; });
          say(explanation, true);
          success();
        } else say(`Дахин эргэцүүлээрэй. ${explanation}`);
      });
      choice.disabled = answer.solved;
      choices.append(choice);
    });
    card.append(choices);
    // Rebuild dependent questions without dispatching synthetic UI events.
    if (answer.solved) success();
    return card;
  };
  const schematic = (parent, caption) => {
    const map = el('div', null, 'ha-map');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 600 400');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    [['M0 280 Q140 180 240 230 T600 120', '#709fa8'], ['M30 90 L90 35 150 105 220 60 285 130', '#a99c78'], ['M340 355 L400 275 440 320 500 245 590 290', '#a99c78']].forEach(([d, stroke]) => {
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', d); path.setAttribute('fill', 'none'); path.setAttribute('stroke', stroke); path.setAttribute('stroke-width', '4'); path.setAttribute('opacity', '.45');
      svg.append(path);
    });
    map.append(svg, el('span', caption, 'ha-map-caption'));
    parent.append(map);
    return map;
  };
  // Native buttons are the keyboard/touch equivalent of every drag operation.
  const reorder = (parent, initial, label, onChange) => {
    let order = [...initial];
    let dragging = null;
    const list = el('ol', null, 'ha-list');
    parent.append(list);
    const move = (from, to, focus = false) => {
      if (from < 0 || to < 0 || from >= order.length || to >= order.length || from === to) return;
      const [item] = order.splice(from, 1); order.splice(to, 0, item);
      draw(); onChange?.();
      if (focus) list.children[to].focus();
      say(`${label(item)} — ${to + 1} дугаар байрлалд шилжив.`);
    };
    const draw = () => {
      list.replaceChildren();
      order.forEach((item, index) => {
        const row = el('li', null, 'ha-parchment'); row.draggable = true; row.tabIndex = 0;
        row.setAttribute('aria-label', `${index + 1}. ${label(item)}. Дээш, доош сум ашиглан шилжүүлнэ.`);
        row.append(el('h3', `${index + 1}. ${label(item)}`));
        const controls = el('div', null, 'ha-row');
        const up = button('↑ Дээш', () => move(index, index - 1, true));
        const down = button('↓ Доош', () => move(index, index + 1, true));
        up.disabled = index === 0; down.disabled = index === order.length - 1;
        controls.append(up, down); row.append(controls);
        listen(row, 'keydown', event => {
          if (event.target !== row || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
          event.preventDefault(); move(index, index + (event.key === 'ArrowUp' ? -1 : 1), true);
        });
        listen(row, 'dragstart', event => { dragging = index; event.dataTransfer?.setData('text/plain', String(index)); if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'; });
        listen(row, 'dragover', event => { if (dragging !== null) event.preventDefault(); });
        listen(row, 'drop', event => { event.preventDefault(); if (dragging !== null) move(dragging, index, true); dragging = null; });
        listen(row, 'dragend', () => { dragging = null; });
        list.append(row);
      });
    };
    draw();
    return () => [...order];
  };

  function mountMap() {
    let tribeId = state.tribe ?? null;
    let year = state.year ?? 1180;
    capture = () => ({ tribe: tribeId, year });
    body.append(el('p', 'Тодорхой бус байдал: цэгүүд бол харьцангуй байрлал; тогтсон хил, нүүдлийн зам, жил бүрийн эзэмшлийн зураг биш.', 'tag'));
    const split = el('div', null, 'ha-split'); body.append(split);
    const map = schematic(split, 'Хойд ↑ · Монголын өндөрлөг · Хэмжээсгүй бүдүүвч');
    const info = panel(split, 'Аймгийн тэмдэглэгээг сонгоно уу', 'Удирдагч, нутаг, харилцааг харьцуулж судлаарай.');
    tribes.slice(0, 5).forEach((tribe, i) => {
      const show = () => {
        tribeId = tribe.name;
        map.querySelectorAll('button').forEach(node => node.setAttribute('aria-pressed', String(node === pin)));
        info.replaceChildren(el('h3', tribe.name));
        [['Удирдагч', tribe.leader], ['Нутаг', tribe.location], ['Харилцаа', tribe.relationships], ['Ач холбогдол', tribe.significance]].forEach(([key, value]) => info.append(el('p', `${key}: ${text(value)}`)));
        source(info, tribe.source);
      };
      const pin = button(tribe.name, show);
      pin.classList.add('ha-pin'); pin.setAttribute('aria-pressed', 'false');
      pin.style.left = `${Math.max(18, Math.min(82, Number(tribe.x) || 20 + i * 14))}%`;
      pin.style.top = `${Math.max(15, Math.min(78, Number(tribe.y) || 20 + i * 12))}%`;
      map.append(pin);
      if (tribeId === tribe.name) show();
    });
    const controls = panel(body, 'Нэгдэлд хүрэх хугацаа');
    const label = el('label', 'Он сонгох'); const slider = el('input'); slider.type = 'range'; slider.min = '1180'; slider.max = '1206'; slider.value = String(year); slider.step = '1'; label.append(slider);
    const output = el('p'); output.setAttribute('aria-live', 'off');
    const update = () => {
      year = Number(slider.value);
      output.textContent = `${year} он · ${year < 1204 ? 'Холбоо, өрсөлдөөн удаан хугацаанд өөрчлөгдөв. Жил тус бүрийн хил энд дүрслэгдээгүй.' : year < 1206 ? '1204: Найманы хүч ялагдаж, Тэмүжиний байр суурь бэхжив.' : '1206: Хуралдай нэгдсэн манлайллыг бататгав; өмнөх зөрчил нэг өдөрт үгүй болоогүй.'}`;
      map.style.boxShadow = `inset 0 0 80px rgba(190,159,108,${(year - 1180) / 150})`;
    };
    const stop = () => { clearInterval(timer); timer = null; play.textContent = '1206 он хүртэл тоглуулах'; };
    const play = button('1206 он хүртэл тоглуулах', () => {
      if (timer !== null) { stop(); return; }
      if (reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { slider.value = '1206'; update(); return; }
      if (slider.value === '1206') slider.value = '1180';
      play.textContent = 'Түр зогсоох';
      timer = setInterval(() => { slider.value = String(Number(slider.value) + 1); update(); if (slider.value === '1206') stop(); emit(); }, 350);
    });
    listen(slider, 'input', () => { stop(); update(); }); controls.append(label, output, play); update();
    question(body, 'Холбоотон байсан Тоорил, Тэмүжин хоёр хожим зөрчилдөв. Зургийг хэрхэн тайлбарлах вэ?', ['Аймгийн харилцаа нөхцөлөөс хамааран өөрчлөгдөнө; цэг нь тогтсон хил биш.', 'Хоёр цэг ойрхон тул тэд үргэлж холбоотон байна.', '1206 онд өмнөх бүх холбоо сайн дураар, хохиролгүй нэгдсэн.'], 0, 'Газарзүйн ойр байдал мөнхийн холбоог батлахгүй. Хамгаалалт, эрх мэдэл, өрсөлдөөн харилцааг өөрчилсөн.', () => finish('Зөв тайлбарлалаа. Бүдүүвчийн байрлалыг улс төрийн тогтмол харилцаатай адилтгаж болохгүй.'));
  }

  function mountAssembly() {
    body.append(el('p', 'Сэргээн төсөөлсөн дүрслэл · Доорх гурван төлөөлөгч, тэдний үг зохиомол. Түүхэн эшлэл биш.', 'tag'));
    const speakers = [
      ['Өрхийн төлөөлөгч', 'Довтолгооноос өрх, сүргээ хамгаалах нийтлэг дэг хэрэгтэй. Энэ бол хамтрах зорилго.'],
      ['Ноёны төлөөлөгч', 'Хуралдайд манлайллыг хүлээн зөвшөөрч, эрх мэдлийг бататгана. Энэ нь өнөөгийн бүх нийтийн сонгууль биш.'],
      ['Алба гүйцэтгэгчийн төлөөлөгч', 'Нийтлэг захиргаа, үүрэгтэй болсноор олон холбоог нэг улсад зохион байгуулна. Бүх зөрчил арилна гэсэн үг биш.']
    ];
    const heard = new Set(state.heard || []); const grid = el('div', null, 'grid'); body.append(grid);
    speakers.forEach(([name, speech], i) => {
      const card = panel(grid, name); const quote = el('p', 'Төлөөлөгчийн байр суурийг сонсоорой.', 'muted');
      if (heard.has(i)) quote.textContent = `Сэргээн төсөөлсөн үг: «${speech}»`;
      card.append(button('Үгийг сонсох / унших', () => { heard.add(i); quote.textContent = `Сэргээн төсөөлсөн үг: «${speech}»`; say(`${heard.size}/3 төлөөлөгчийн байр суурийг уншлаа.`); }), quote);
    });
    body.append(el('p', 'Учир шалтгааны сургалтын дарааллыг байгуул: картуудыг чирэх, сум товч эсвэл гарын ↑ ↓ сум ашиглана. Энэ нь хуралдайн бодит хэлэлцэх хэргийн хуулбар биш.'));
    const steps = ['Зорилго: нийтлэг хамгаалалт, дэг', 'Хүлээн зөвшөөрөл: манлайллыг бататгах', 'Нэгдэл: нийтлэг захиргаа байгуулах'];
    let confirmed = state.confirmed || false;
    const getOrder = reorder(body, state.order || [2, 0, 1], i => steps[i], () => { if (confirmed) { confirmation.replaceChildren(); confirmed = false; } });
    const confirmation = el('div');
    capture = () => ({ heard: [...heard], order: getOrder(), confirmed });
    const check = () => {
      if (heard.size < 3) { retry('Гурван өөр байр суурийг эхлээд уншиж, зорилго ба үр дагаврыг харьцуулаарай.'); return; }
      if (!getOrder().every((value, i) => value === i)) { retry('Эхлээд яагаад хамтрах хэрэгтэйг тогтооно. Дараа нь манлайллыг хүлээн зөвшөөрч, нийтлэг захиргааг бэхжүүлнэ. Дахин эрэмбэлээрэй.'); return; }
      if (confirmed) return;
      confirmed = true;
      say('Зорилго → хүлээн зөвшөөрөл → нэгдэл. Одоо энэ холбооны утгыг бататгаарай.', true);
      question(confirmation, '1206 оны хуралдайн үр дүнг батлах тайлбар аль вэ?', ['Бүх иргэн өнөөгийн адил тэгш санал өгсөн.', 'Манлайллыг бататгаж, нийтлэг улсын захиргааг бэхжүүлсэн ч зөрчил бүрэн арилаагүй.', 'Евразийн бүх байлдан дагуулалт тэр өдөр дууссан.'], 1, '1206 он бол Монголын төрийн нэгдлийн зааг; хожмын тэлэлтээс ялгаатай.', () => finish('Хуралдайн зорилго, эрх мэдлийг хүлээн зөвшөөрөх үйл явц, нэгдлийн үр дүнг зөв холболоо.'));
    };
    body.append(button('Дарааллыг шалгах', check, true), confirmation);
    if (confirmed) { confirmed = false; check(); }
  }

  function mountPeople() {
    const targets = state.targets ? state.targets.map(id => people.find(person => person.id === id)) : shuffle(people).slice(0, 3);
    const choices = state.choices ? state.choices.map(id => people.find(person => person.id === id)) : shuffle(targets);
    const selections = state.selections || {};
    const invalid = state.invalid || {};
    const opened = state.opened || {};
    capture = () => ({ targets: targets.map(p => p.id), choices: choices.map(p => p.id), selections, invalid, opened });
    body.append(el('p', 'Санамсаргүй сонгосон гурван хүний эх сурвалжид өгүүлсэн үйл хэргийг тохируул. Танилцуулга болон эх сурвалжийн түлхүүрийг нээж болно.', 'muted'));
    const profiles = el('div', null, 'grid'); body.append(profiles);
    targets.forEach(person => {
      const card = panel(profiles, person.name, person.office);
      const details = el('details'); details.append(el('summary', 'Намтар ба эх сурвалж'));
      [['Аймаг / харьяалал', person.tribe], ['Гарал', person.origin], ['Үйл хэрэг', person.achievement], ['Холбоо', person.connection], ['Ач холбогдол', person.significance]].forEach(([key, value]) => details.append(el('p', `${key}: ${text(value)}`)));
      source(details, person.source); card.append(details);
      details.open = !!opened[person.id];
      listen(details, 'toggle', () => { opened[person.id] = details.open; });
    });
    const assignments = targets.map(person => {
      const card = panel(body, 'Энэ үйл хэргийг хэнтэй холбох вэ?', person.achievement);
      const label = el('label', 'Хүнийг сонгох'); const select = el('select');
      const placeholder = el('option', 'Сонгоно уу'); placeholder.value = ''; select.append(placeholder);
      choices.forEach(candidate => { const option = el('option', candidate.name); option.value = candidate.id; select.append(option); });
      select.value = selections[person.id] || '';
      if (person.id in invalid) select.setAttribute('aria-invalid', String(invalid[person.id]));
      listen(select, 'change', () => { selections[person.id] = select.value; });
      label.append(select); card.append(label); return { person, select };
    });
    body.append(button('Тохируулгыг шалгах', () => {
      const wrong = assignments.filter(({ person, select }) => person.id !== select.value);
      assignments.forEach(({ person, select }) => { invalid[person.id] = person.id !== select.value; select.setAttribute('aria-invalid', String(invalid[person.id])); });
      if (wrong.length) { retry(`${assignments.length - wrong.length}/3 зөв. ${wrong.map(({ person }) => `«${person.achievement}» — албан үүрэг ба намтрын баримтыг дахин харьцуулаарай.`).join('\n')}`); return; }
      finish('Гурван үйл хэргийг зөв холболоо. Төрийг хатад, жанжид, түшмэд зэрэг олон хүн бүтээсэн; чадварыг үнэлсэн нь угсааны бүх давуу эрх арилсан гэсэн үг биш.');
    }, true));
  }

  function mountDecimal() {
    const comparison = el('div', null, 'grid'); body.append(comparison);
    panel(comparison, 'Өмнө · Аймгийн холбоо', 'Өөр өөр ноёнд чиглэсэн харьяалал, гэр бүлийн холбоо. Аймаг бүр өөрийн ашиг сонирхолтой байв.');
    panel(comparison, 'Дараа · Нийтлэг захиргаа', 'Өөр аймгийн хүмүүсийг шинэ нэгжид хуваарилснаар тушаал дамжуулах, хамтран хөдөлгөх боломж нэмэгдсэн. Хуучин холбоо бүр мөсөн арилсангүй.');
    body.append(el('p', 'Арван нэгжийг зөв дараагийн шатлалд нэгтгэ. Эхний нэгжийг чирж тавих эсвэл сонгоод зөв савыг дар. Дараа нь үлдсэнийг нэг дор нэмж болно. Гарын Tab, Enter / зай товчийг ашиглана; Escape сонголтыг цуцална.', 'muted'));
    const work = panel(body); const review = el('div'); body.append(review);
    const tiers = [{ unit: 10, name: 'Аравт', target: 'Зуут', total: 100 }, { unit: 100, name: 'Зуут', target: 'Мянгат', total: 1000 }, { unit: 1000, name: 'Мянгат', target: 'Түмт', total: 10000 }];
    let stage = state.stage ?? 0; let selected = state.selected ?? null; let placed = new Set(state.placed || []); let dragToken = null;
    capture = () => ({ stage, selected, placed: [...placed] });
    const render = () => {
      review.replaceChildren();
      tiers.slice(0, stage).forEach(tier => review.append(el('p', `✓ ${10} × ${tier.unit} = ${tier.total} · ${tier.target}`, 'tag')));
      if (stage === 3) { showQuestion(); return; }
      work.replaceChildren(); const tier = tiers[stage];
      work.append(el('div', `Шат ${stage + 1}/3`, 'eyebrow'), el('h3', `${tier.name} нэгжүүдийг нэгтгэ`));
      const count = el('p', `${placed.size}/10 нэгж · ${placed.size * tier.unit} хүн (нэрлэсэн)`); work.append(count);
      const tokens = el('div', null, 'ha-tokens'); work.append(tokens);
      const tokenButtons = [];
      for (let i = 0; i < 10; i++) {
        const token = button(`${i + 1} · ${tier.unit}`, () => {
          selected = selected === i ? null : i;
          tokenButtons.forEach((node, index) => node.setAttribute('aria-pressed', String(selected === index)));
          say(selected === null ? 'Сонголтыг цуцаллаа.' : `${i + 1} дугаар ${tier.name.toLowerCase()} сонгогдлоо. Зөв савыг сонгоно уу.`);
        });
        token.setAttribute('aria-label', `${i + 1} дугаар ${tier.name}, ${tier.unit} хүн${placed.has(i) ? ', байрлуулсан' : ''}`);
        token.setAttribute('aria-pressed', String(selected === i)); token.disabled = placed.has(i); token.draggable = !placed.has(i);
        listen(token, 'dragstart', event => { dragToken = i; selected = i; event.dataTransfer?.setData('text/plain', String(i)); });
        listen(token, 'dragend', () => { dragToken = null; });
        tokens.append(token); tokenButtons.push(token);
      }
      const destinations = el('div', null, 'grid'); work.append(destinations);
      tiers.forEach(destination => {
        const place = () => {
          if (selected === null || placed.has(selected)) { retry('Эхлээд байрлуулаагүй нэгжийг сонгоорой.'); return; }
          if (destination.total !== tier.total) { retry(`${tier.unit}-ийн арван нэгж ${tier.total} болно. Нэг шат ахих савыг сонгоорой; энэ сав өөр хэмжээтэй.`); return; }
          const last = selected; placed.add(selected); selected = null; dragToken = null;
          render();
          say(`${placed.size}/10 нэгж байрлалаа. ${placed.size} × ${tier.unit} = ${placed.size * tier.unit}.`, true);
          const nextToken = work.querySelector('.ha-tokens button:not(:disabled)');
          (nextToken || work.querySelector('[data-verify]'))?.focus();
          return last;
        };
        const drop = button(`${destination.target} · ${destination.total}`, place); drop.classList.add('ha-drop');
        listen(drop, 'dragover', event => { if (dragToken !== null) event.preventDefault(); });
        listen(drop, 'drop', event => { event.preventDefault(); if (dragToken !== null) { selected = dragToken; place(); } });
        destinations.append(drop);
      });
      if (placed.size > 0 && placed.size < 10) {
        work.append(button('Үлдсэн нэгжүүдийг нэмэх', () => {
          for (let i = 0; i < 10; i++) placed.add(i);
          selected = null;
          render();
          say(`10/10 нэгж байрлалаа. 10 × ${tier.unit} = ${tier.total}.`, true);
          work.querySelector('[data-verify]')?.focus();
        }));
      }
      const verify = button('Бүтцийг батлах', () => {
        if (placed.size !== 10) { retry(`Одоогоор ${placed.size} нэгж байна. ${tier.target} бүрдүүлэхийн тулд арван ${tier.name.toLowerCase()} хэрэгтэй.`); return; }
        review.append(el('p', `✓ ${10} × ${tier.unit} = ${tier.total} · ${tier.target}`, 'tag'));
        if (stage < 2) { stage++; placed = new Set(); selected = null; render(); say('Зөв нэгтгэлээ. Одоо дараагийн шатлалыг өөрөө байгуулна уу.', true); work.querySelector('button')?.focus(); }
        else { stage = 3; selected = null; render(); }
      }, true); verify.dataset.verify = ''; work.append(verify);
    };
    const showQuestion = () => {
          work.replaceChildren(el('h3', 'Гурван шатлал бүрдлээ'), el('p', 'Аравт → зуут → мянгат → түмт. Энэ бол нэрлэсэн хэмжээ; бодит бүрэлдэхүүн үргэлж яг ижил байгаагүй.'));
          question(work, 'Энэ бүтцийн давуу тал ба хязгаарыг хэрхэн тайлбарлах вэ?', ['Тушаал дамжуулах, хамтрах чадвар нэмэгдсэн ч албадлага ба дайны хохирлыг арилгаагүй.', 'Бүх нэгж үргэлж яг нэрлэсэн тоотой, бүх хүн тэгш эрхтэй болсон.', 'Зөвхөн тоо бодох арга; захиргаанд нөлөөгүй.'], 0, 'Шатлал нь захирах холбоог бэхжүүлсэн. Үр ашигтай цэргийн хүч байлдан дагуулалтад ашиглагдаж, энгийн иргэдэд хохирол учруулсан.', () => finish('Бүтцийг өөрөө байгуулж, давуу тал ба хязгаарыг зөв тайлбарлалаа. Аравтын зарчим өмнөх нүүдэлчдэд ч байсан.'));
    };
    listen(work, 'keydown', event => { if (event.key === 'Escape') { selected = null; work.querySelectorAll('[aria-pressed]').forEach(node => node.setAttribute('aria-pressed', 'false')); say('Сонголтыг цуцаллаа.'); } });
    render();
  }

  function mountTrade() {
    body.append(el('p', 'XIII зууны солилцооны сургалтын загвар · Зам, ачаа, зай нь нэг бодит жингийн сэргээн босголт биш.', 'tag'));
    const map = schematic(body, 'Баруун ← · Говь, тал, уулын гарц · → Зүүн');
    const stops = [
      { name: 'Умард Хятад', x: 80, y: 73, leg: 0, note: 'Гар урлалын бараа: торго, шаазан. Бүтээгдэхүүнээс гадна урлах туршлага дамжих боломжтой.' },
      { name: 'Хархорум · Орхоны хөндий', x: 55, y: 28, leg: 2, note: 'Нийслэл, захиргаа, урчуудын харилцааны төв. 1220 оны өргөөний тухай уламжлал ба 1235 оноос хөгжсөн хотыг ялгана.' },
      { name: 'Төв Азийн баянбүрд', x: 20, y: 62, leg: 3, note: 'Ус, хангамж, хэлмэрч, худалдааны зуучлагч хэрэгтэй. Харилцаа нь бараа болон хүмүүсийн мэдлэгийг холбодог.' }
    ];
    let current = state.current ?? 0; let distance = state.distance ?? 0; let delivered = state.delivered || false;
    const pins = stops.map((stop, i) => {
      const pin = button(stop.name, () => say(`${stop.name}: ${stop.note}`)); pin.classList.add('ha-pin'); pin.style.left = `${stop.x}%`; pin.style.top = `${stop.y}%`; map.append(pin); return pin;
    });
    const cargo = panel(body, 'Жингийн ачаа'); const load = el('label', 'Ачааг сонгох'); const select = el('select');
    [['silk', 'Торго'], ['porcelain', 'Шаазан']].forEach(([value, label]) => { const option = el('option', label); option.value = value; select.append(option); }); load.append(select);
    let cargoValue = state.cargo || 'silk';
    select.value = cargoValue; select.disabled = current > 0;
    capture = () => ({ current, distance, delivered, cargo: cargoValue });
    listen(select, 'change', () => { cargoValue = select.value; });
    cargo.append(load, button('Сонгосон барааг ойроос үзэх', () => onInspect(select.value)));
    const status = panel(body); const log = el('ol'); status.append(log);
    const progress = el('progress'); progress.max = 2; progress.value = 0; progress.setAttribute('aria-label', 'Замын явц'); status.append(progress);
    const metric = el('p'); status.append(metric);
    const challenge = el('div');
    const update = () => {
      pins.forEach((pin, i) => { pin.setAttribute('aria-current', i === current ? 'step' : 'false'); pin.dataset.selected = String(i === current); });
      progress.value = current;
      metric.textContent = `Зам: ${distance} загвар нэгж (бодит км биш) · ${current + 1}/3 буудал. Мэдлэгийн солилцоо зайтай шууд тэнцүү биш: хүн, хэл, харилцаанаас хамаарна.`;
      log.replaceChildren(...stops.slice(0, current + 1).map(stop => el('li', `${stop.name} — ${stop.note}`)));
    };
    const advance = button('Ачааг дараагийн буудалд хүргэх', () => {
      if (current >= 2) return;
      select.disabled = true; current++; distance += stops[current].leg; update();
      say(`${select.selectedOptions[0].textContent} ачаа ${stops[current].name} хүрлээ. ${stops[current].note}`, true);
      if (current === 2 && !delivered) {
        delivered = true; showChallenge();
      }
    }, true);
    const showChallenge = () => {
        advance.disabled = true;
        panel(challenge, 'Замын хоёр тал', 'Зарим замын хамгаалалт худалдааг дэмжсэн ч бүх газар энх тайван тогтоогүй. Хорезмын хотууд сүйдэж, хүмүүс амь үрэгдэж, олзлогдон, зарим урчууд албадан шилжсэн. Соёлын солилцоо энэ хохирлыг зөвтгөхгүй.');
        question(challenge, 'Баянбүрдийн урчууд даавууны шинэ хээ, нэхэх аргыг судлахыг хүсэв. Ямар бараа ба мэдлэгийн хослол тохирох вэ?', ['Торго + нэхэх, хээлэх арга туршлага', 'Шаазан + морь сэлгэх өртөөний эрх', 'Торго + бүх зам үргэлж аюулгүй гэсэн баталгаа'], 0, 'Торго нь даавуу; урлах арга нь хүмүүсээр дамжих мэдлэг. Бараа хүрсэн нь мэдлэг автоматаар дамжсан, эсвэл зам аюулгүй байсан гэсэн баталгаа биш.', () => {
          question(challenge, 'Солилцооны үр нөлөөг хэрхэн үнэлэх вэ?', ['Зам урт байх тусам мэдлэг заавал ижил хэмжээгээр нэмэгдэнэ.', 'Бараа, мэдлэгийн солилцоог хүлээн зөвшөөрөхийн зэрэгцээ дайн, албадлагын хохирлыг тооцно.', 'Худалдаа өссөн тул хотуудын сүйрэл ач холбогдолгүй.'], 1, 'Зай бол газарзүйн хэмжүүр. Соёлын солилцоо ба хүний хохирлыг тусад нь баримтаар шинжилнэ.', () => finish('Ачааг гурван буудлаар дамжуулж, бараа ба мэдлэгийн ялгаа, солилцооны боломж ба хор уршгийг зөв тайлбарлалаа.'));
        });
    };
    body.append(advance, challenge); update();
    if (delivered) showChallenge();
  }

  function mountTimeline() {
    const selected = events.filter(event => [1180, 1204, 1206, 1220, 1224, 1227, 1229, 1235].includes(Number(event.year))).slice(0, 8);
    const subset = selected.length >= 6 ? selected : events.slice(0, 8);
    const sorted = [...subset].sort((a, b) => Number(a.year) - Number(b.year));
    let initial = state.order ? state.order.map(id => events.find(event => event.title === id)) : shuffle(subset);
    if (!state.order && initial.every((item, index) => item === sorted[index])) initial.reverse();
    let checked = state.checked || false;
    let opened = state.opened || false;
    body.append(el('p', 'Хуйлмал картуудыг эртээс хожуу руу эрэмбэл. Чирэх, Дээш / Доош товч, эсвэл карт дээр гарын ↑ ↓ сум ашиглана. Баримтын огноог судлахад нээж болно.', 'muted'));
    const references = el('details'); references.append(el('summary', 'Огноо ба эх сурвалжийг судлах'));
    sorted.forEach(event => { const card = panel(references, `${event.displayYear ?? event.year} · ${event.title}`, event.text); source(card, event.source); });
    body.append(references);
    const results = el('div');
    const getOrder = reorder(body, initial, event => event.title, () => { checked = false; results.replaceChildren(); });
    capture = () => ({ order: getOrder().map(event => event.title), checked, opened });
    references.open = opened;
    listen(references, 'toggle', () => { opened = references.open; });
    const check = () => {
      checked = true;
      results.replaceChildren(); const order = getOrder(); let correct = 0;
      order.forEach((event, index) => {
        const good = Number(event.year) === Number(sorted[index].year);
        if (good) correct++;
        const card = panel(results, `${good ? 'Зөв байрлал' : 'Дахин байрлуулах'} · ${event.title}`, good ? `${event.displayYear ?? event.year}: ${event.text}` : `${event.displayYear ?? event.year} оны үйл явдал. Өмнөх ба дараах картын оныг харьцуул; эрт болсон нь дээр байрлана.`);
        source(card, event.source);
      });
      if (correct === order.length && order.length >= 6) finish('Бүх үйл явдлыг зөв эрэмбэллээ. 1206 оны нэгдэл, 1220 оны өргөөний тухай уламжлал, 1235 оны хот байгуулалтыг ялгаарай. Есүнгэний харвааны ойролцоо он нь бичээсийг сийлсэн оноос тусдаа.');
      else retry(`${correct}/${order.length} зөв байрлалтай. Доорх тайлбарыг ашиглан засаж, дахин шалгаарай. Худалдааны хямрал, дайн, хот байгуулалт нэгэн зэрэг болоогүй.`);
    };
    body.append(button('Цагийн дарааллыг шалгах', check, true), results);
    if (checked) check();
  }

  const mounts = { map: mountMap, assembly: mountAssembly, people: mountPeople, decimal: mountDecimal, trade: mountTrade, timeline: mountTimeline };
  if (Object.prototype.hasOwnProperty.call(mounts, type)) mounts[type]();
  else say('Энэ төрлийн дадлага олдсонгүй. Өөр дадлага сонгоно уу.');
  if (saved?.feedback) say(saved.feedback.message, saved.feedback.good);
  mounting = false;
  emit();
  notifyComplete();
  return () => {
    if (disposed) return;
    disposed = true;
    clearInterval(timer);
    abort.abort();
    root.remove();
  };
}
