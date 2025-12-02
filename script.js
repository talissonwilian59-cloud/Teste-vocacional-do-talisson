// script.js - carrega questions.json, navega pelas perguntas e calcula resultado
document.addEventListener('DOMContentLoaded', () => {
  const progressEl = document.getElementById('progress');
  const qTitle = document.getElementById('question-title');
  const answersForm = document.getElementById('answers-form');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const resultCard = document.getElementById('result-card');
  const questionCard = document.getElementById('question-card');
  const scoreText = document.getElementById('score-text');
  const adviceEl = document.getElementById('advice');
  const restartBtn = document.getElementById('restart-btn');

  let questions = [];
  let current = 0;
  let answers = [];

  fetch('questions.json')
    .then(r => r.json())
    .then(data => {
      questions = data;
      answers = new Array(questions.length).fill(null);
      renderQuestion();
      updateButtons();
    })
    .catch(err => {
      qTitle.textContent = 'Erro ao carregar as perguntas.';
      console.error(err);
    });

  function renderQuestion(){
    const q = questions[current];
    progressEl.textContent = `${current + 1} / ${questions.length}`;
    qTitle.textContent = q.text;

    answersForm.innerHTML = '';
    const options = [
      {v:4, label:'Sempre'},
      {v:3, label:'Frequentemente'},
      {v:2, label:'Às vezes'},
      {v:1, label:'Raramente'},
      {v:0, label:'Nunca'}
    ];

    const fragment = document.createDocumentFragment();
    options.forEach(opt => {
      const id = `q${current}-opt${opt.v}`;
      const label = document.createElement('label');
      label.className = 'answer-option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = `q${current}`;
      input.value = opt.v;
      input.id = id;
      if (answers[current] === opt.v) input.checked = true;
      input.addEventListener('change', () => {
        answers[current] = opt.v;
        updateButtons();
      });
      const span = document.createElement('span');
      span.textContent = opt.label;
      label.appendChild(input);
      label.appendChild(span);
      fragment.appendChild(label);
    });

    answersForm.appendChild(fragment);
  }

  prevBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (current === 0) return;
    current--;
    renderQuestion();
    updateButtons();
  });

  nextBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (answers[current] === null) {
      alert('Por favor escolha uma alternativa antes de prosseguir.');
      return;
    }
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
      updateButtons();
    } else {
      showResults();
    }
  });

  restartBtn.addEventListener('click', () => {
    answers = new Array(questions.length).fill(null);
    current = 0;
    resultCard.classList.add('hidden');
    questionCard.classList.remove('hidden');
    renderQuestion();
    updateButtons();
  });

  function updateButtons(){
    prevBtn.disabled = current === 0;
    nextBtn.textContent = current < questions.length - 1 ? 'Próxima' : 'Finalizar';
  }

  function showResults(){
    // calcula pontuações por perfil usando pesos definidos em cada pergunta
    const totals = {};
    for (let i = 0; i < questions.length; i++){
      const q = questions[i];
      const val = answers[i] ?? 0;
      for (const [profile, weight] of Object.entries(q.weights)){
        totals[profile] = (totals[profile] || 0) + weight * val;
      }
    }

    // ordena perfis por pontuação
    const sorted = Object.entries(totals).sort((a,b) => b[1]-a[1]);
    const [best, second, third] = sorted;

    scoreText.textContent = `Resultado principal: ${best ? profileName(best[0]) + ' (' + Math.round(best[1]) + ')' : '—'}`;
    adviceEl.innerHTML = '';

    const profiles = [best, second, third].filter(Boolean);
    profiles.forEach(([key, score]) => {
      const box = document.createElement('div');
      box.className = 'card';
      const h = document.createElement('h3');
      h.textContent = `${profileName(key)} — ${Math.round(score)}`;
      const p = document.createElement('p');
      p.textContent = profileAdvice(key);
      box.appendChild(h);
      box.appendChild(p);
      adviceEl.appendChild(box);
    });

    questionCard.classList.add('hidden');
    resultCard.classList.remove('hidden');
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function profileName(key){
    const map = {
      tech:'Tecnologia & TI',
      engenh:'Engenharia & Exatas',
      arte:'Artes & Design',
      social:'Saúde & Social',
      negocio:'Negócios & Finanças',
      aventura:'Viagens & Campo'
    };
    return map[key] || key;
  }

  function profileAdvice(key){
    const adv = {
      tech: 'Você gosta de tecnologia, lógica e inovação — carreiras em desenvolvimento de software, análise de dados e TI podem combinar com você.',
      engenh: 'Você valoriza atividades práticas e raciocínio técnico — engenharia, arquitetura e áreas afins podem ser interessantes.',
      arte: 'Você tem tendência criativa e aprecia expressão — design, artes visuais, publicidade e criação podem ser boas opções.',
      social: 'Você gosta de ajudar e interagir com pessoas — áreas como saúde, educação e serviços sociais são fortes candidatas.',
      negocio: 'Você se dá bem com números e organização — negócios, administração, finanças e empreendedorismo podem combinar.',
      aventura: 'Você se interessa por ambientes dinâmicos e viagens — trabalhos que envolvam deslocamento, meio ambiente ou turismo podem ser atraentes.'
    };
    return adv[key] || 'Perfil sem informação adicional.';
  }
});