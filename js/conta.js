// «Faz esta conta» (#conta), 09/12 — a calculadora do custo do que se perde hoje.
// Só a conta da própria pessoa: nunca mostra os nossos preços nem promete percentagens;
// o «se recuperares X %» é ela que escolhe. Línguas PT/EN/ES seguem o <html lang> do seletor do site.
(function () {
  const root = document.getElementById('conta');
  if (!root) return;

  const T = {
    pt: {
      eyebrow: 'Faz esta conta', tm: 'Antes de dizeres que é caro,', ts: 'vê quanto já pagas sem dar por isso.',
      lead: 'Mete os números da tua frota. A conta é tua: nós não mostramos preços aqui, mostramos o que a operação te custa hoje.',
      g1: 'A frota', trucks: 'Camiões', days: 'Dias de trabalho por mês',
      g2: 'Quilómetros em vazio', empty: 'Km em vazio por camião, por dia', kmcost: 'Custo por km',
      g3: 'Tempo parado', wait: 'Horas de espera por camião, por semana', hcost: 'Custo de uma hora parado',
      g4: 'Escritório e faturas', office: 'Horas por dia ao telefone e no Excel', ocost: 'Custo de uma hora de escritório',
      lost: 'Cargas por mês que ficam por faturar', lval: 'Valor médio de uma carga',
      u_km: 'km', u_h: 'h', u_d: 'dias', u_n: '',
      out: 'Hoje perdes, por mês', perMonth: '/mês', year: 'Num ano são {v}.',
      b1: 'Km em vazio', b2: 'Tempo parado', b3: 'Escritório', b4: 'Cargas por faturar',
      rec: 'Se recuperares só', recv: 'ficam {v} por mês do teu lado.',
      note: 'Valores por defeito são exemplos — muda-os para os teus. Na demonstração mostramos-te onde a FleetFlow e o Orbit cortam cada uma destas linhas.',
      cta: 'Pedir demonstração', pnote: 'Fiz a conta no site: perco cerca de {v} por mês ({n} camiões).'
    },
    en: {
      eyebrow: 'Do the maths', tm: 'Before you say it is expensive,', ts: 'see what you already pay without noticing.',
      lead: 'Enter your own fleet numbers. The maths is yours: we show no prices here, only what your operation costs you today.',
      g1: 'The fleet', trucks: 'Trucks', days: 'Working days per month',
      g2: 'Empty kilometres', empty: 'Empty km per truck, per day', kmcost: 'Cost per km',
      g3: 'Idle time', wait: 'Waiting hours per truck, per week', hcost: 'Cost of one idle hour',
      g4: 'Office and invoices', office: 'Hours a day on the phone and in Excel', ocost: 'Cost of one office hour',
      lost: 'Loads per month left uninvoiced', lval: 'Average value of a load',
      u_km: 'km', u_h: 'h', u_d: 'days', u_n: '',
      out: 'Today you lose, per month', perMonth: '/month', year: 'In a year that is {v}.',
      b1: 'Empty km', b2: 'Idle time', b3: 'Office', b4: 'Uninvoiced loads',
      rec: 'If you recover just', recv: '{v} a month stays on your side.',
      note: 'Default values are examples — change them to yours. In the demo we show you where FleetFlow and Orbit cut each of these lines.',
      cta: 'Book a demo', pnote: 'I did the maths on the site: I lose about {v} a month ({n} trucks).'
    },
    es: {
      eyebrow: 'Haz esta cuenta', tm: 'Antes de decir que es caro,', ts: 'mira cuánto ya pagas sin darte cuenta.',
      lead: 'Pon los números de tu flota. La cuenta es tuya: aquí no mostramos precios, mostramos lo que tu operación te cuesta hoy.',
      g1: 'La flota', trucks: 'Camiones', days: 'Días de trabajo al mes',
      g2: 'Kilómetros en vacío', empty: 'Km en vacío por camión, al día', kmcost: 'Coste por km',
      g3: 'Tiempo parado', wait: 'Horas de espera por camión, a la semana', hcost: 'Coste de una hora parado',
      g4: 'Oficina y facturas', office: 'Horas al día al teléfono y en Excel', ocost: 'Coste de una hora de oficina',
      lost: 'Cargas al mes que quedan sin facturar', lval: 'Valor medio de una carga',
      u_km: 'km', u_h: 'h', u_d: 'días', u_n: '',
      out: 'Hoy pierdes, al mes', perMonth: '/mes', year: 'En un año son {v}.',
      b1: 'Km en vacío', b2: 'Tiempo parado', b3: 'Oficina', b4: 'Cargas sin facturar',
      rec: 'Si recuperas solo', recv: 'se quedan {v} al mes de tu lado.',
      note: 'Los valores por defecto son ejemplos — cámbialos por los tuyos. En la demostración te enseñamos dónde FleetFlow y Orbit recortan cada una de estas líneas.',
      cta: 'Pedir demostración', pnote: 'Hice la cuenta en la web: pierdo unos {v} al mes ({n} camiones).'
    }
  };
  const LOC = { pt: 'pt-PT', en: 'en-IE', es: 'es-ES' };
  const lang = () => (T[document.documentElement.lang] ? document.documentElement.lang : 'pt');
  const eur = (v) => new Intl.NumberFormat(LOC[lang()], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Math.round(v));
  const num = (id) => {
    const el = root.querySelector('#conta-' + id);
    const v = parseFloat(String(el.value).replace(',', '.'));
    return Number.isFinite(v) && v >= 0 ? v : 0;
  };

  function texts() {
    const d = T[lang()];
    root.querySelectorAll('[data-c]').forEach((el) => {
      const v = d[el.getAttribute('data-c')];
      if (v !== undefined) el.textContent = v;
    });
  }

  function calc() {
    const d = T[lang()];
    const n = num('trucks'), days = num('days');
    const parts = [
      n * num('empty') * days * num('kmcost'),
      n * num('wait') * 4.33 * num('hcost'),
      num('office') * days * num('ocost'),
      num('lost') * num('lval')
    ];
    const total = parts.reduce((a, b) => a + b, 0);
    const max = Math.max(...parts, 1);
    root.querySelector('#conta-total').textContent = eur(total);
    root.querySelector('#conta-year').innerHTML = d.year.replace('{v}', '<b>' + eur(total * 12) + '</b>');
    parts.forEach((v, i) => {
      root.querySelector('#conta-v' + (i + 1)).textContent = eur(v);
      root.querySelector('#conta-f' + (i + 1)).style.width = (v / max) * 100 + '%';
    });
    const pct = num('pct');
    root.querySelector('#conta-pctv').textContent = pct + ' %';
    root.querySelector('#conta-recv').innerHTML = d.recv.replace('{v}', '<b>' + eur((total * pct) / 100) + '</b>');
    const note = root.querySelector('[data-pedido-note]');
    if (note) note.textContent = d.pnote.replace('{v}', eur(total)).replace('{n}', String(n));
  }

  root.addEventListener('input', calc);
  new MutationObserver(() => { texts(); calc(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  texts();
  calc();
})();
