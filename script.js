/* ======= Carousel ======= */
(function(){
  const carousel = document.getElementById('carousel');
  const slides = Array.from(carousel.querySelectorAll('.slide'));
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const indicatorsEl = document.getElementById('indicators');
  let current = 0;
  let autoplayInterval = null;
  const AUTOPLAY_DELAY = 4000;

  function renderIndicators(){
    indicatorsEl.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i===current ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i+1));
      dot.addEventListener('click', ()=> showSlide(i));
      indicatorsEl.appendChild(dot);
    });
  }

  function showSlide(index){
    slides.forEach((s, i) => s.classList.toggle('active', i===index));
    current = index;
    renderIndicators();
  }

  function next(){ showSlide((current+1) % slides.length); }
  function prev(){ showSlide((current-1 + slides.length) % slides.length); }

  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);

  carousel.addEventListener('mouseenter', pauseAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);

  document.addEventListener('keydown', (e)=>{
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  function startAutoplay(){
    if (autoplayInterval) return;
    autoplayInterval = setInterval(next, AUTOPLAY_DELAY);
  }
  function pauseAutoplay(){
    clearInterval(autoplayInterval);
    autoplayInterval = null;
  }

  renderIndicators();
  startAutoplay();
})();

/* ======= Quiz ======= */
(function(){
  const quizEl = document.getElementById('quizApp');
  const quizData = [
    { q: "Which HTML tag is used to include JavaScript?", options: ["<script>", "<javascript>", "<js>", "<code>"], a: 0 },
    { q: "Which CSS property controls layout in modern responsive design?", options: ["float", "display", "grid / flexbox", "position"], a: 2 },
    { q: "What's the method to fetch data from an API in modern JS?", options: ["axios only", "XMLHttpRequest", "fetch()", "import()"], a: 2 }
  ];
  let idx = 0, selected = null, score = 0;

  function render(){
    quizEl.innerHTML = '';
    const card = document.createElement('div'); card.className='quiz-card';

    const qEl = document.createElement('div'); qEl.className='question';
    qEl.innerText = `Q${idx+1}. ${quizData[idx].q}`;
    card.appendChild(qEl);

    const opts = document.createElement('div'); opts.className='options';
    quizData[idx].options.forEach((opt,i)=>{
      const b=document.createElement('button');
      b.className='option-btn'; b.innerText=opt;
      b.addEventListener('click', ()=>{
        selected=i;
        Array.from(opts.children).forEach(ch=>ch.classList.remove('selected'));
        b.classList.add('selected');
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);

    const controls = document.createElement('div'); controls.className='controls';
    if(idx>0){
      const prev=document.createElement('button'); prev.className='btn'; prev.innerText='Previous';
      prev.addEventListener('click', ()=>{ idx--; selected=null; render(); });
      controls.appendChild(prev);
    }
    const next=document.createElement('button'); next.className='btn';
    next.innerText = idx===quizData.length-1?'Submit':'Next';
    next.addEventListener('click', ()=>{
      if(selected===null){ alert('Please select an answer'); return; }
      if(selected===quizData[idx].a) score++;
      if(idx===quizData.length-1){ showResult(); } else { idx++; selected=null; render(); }
    });
    controls.appendChild(next);

    card.appendChild(controls); quizEl.appendChild(card);
  }

  function showResult(){
    quizEl.innerHTML='';
    const result=document.createElement('div');
    result.innerHTML=`<div style="font-weight:700;font-size:1.2rem">Your score: ${score} / ${quizData.length}</div>
      <div style="margin-top:8px" class="small">You can retake the quiz or review questions below.</div>`;
    const retake=document.createElement('button'); retake.className='btn'; retake.style.marginTop='12px'; retake.innerText='Retake';
    retake.addEventListener('click', ()=>{ idx=0; score=0; selected=null; render(); });
    result.appendChild(retake);

    const breakdown=document.createElement('div'); breakdown.style.marginTop='12px';
    quizData.forEach((item,i)=>{
      const el=document.createElement('div'); el.className='card'; el.style.marginTop='8px';
      el.innerHTML=`<strong>Q${i+1}.</strong> ${item.q}<br><span class="small">Correct: ${item.options[item.a]}</span>`;
      breakdown.appendChild(el);
    });
    quizEl.appendChild(result); quizEl.appendChild(breakdown);
  }

  render();
})();

/* ======= API Fetch ======= */
(function(){
  const getJokeBtn=document.getElementById('getJokeBtn');
  const clearJokeBtn=document.getElementById('clearJokeBtn');
  const apiOutput=document.getElementById('apiOutput');
  getJokeBtn.addEventListener('click', fetchJoke);
  clearJokeBtn.addEventListener('click', ()=>{ apiOutput.innerText='No joke yet — click the button.'; });

  async function fetchJoke(){
    apiOutput.innerText='Loading...';
    try {
      const res=await fetch('https://official-joke-api.appspot.com/random_joke');
      if(!res.ok) throw new Error('Network error');
      const data=await res.json();
      apiOutput.innerText=`${data.setup}\n\n${data.punchline}`;
    } catch(err){ apiOutput.innerText='Could not fetch a joke.'; console.error(err); }
  }

  // Weather
  const getWeatherBtn=document.getElementById('getWeatherBtn');
  const cityInput=document.getElementById('cityInput');
  const weatherOutput=document.getElementById('weatherOutput');
  getWeatherBtn.addEventListener('click', async ()=>{
    const city=cityInput.value.trim();
    if(!city) return alert('Enter a city name');
    weatherOutput.classList.remove('hidden'); weatherOutput.innerText='Loading weather...';
    try {
      const key = CONFIG.WEATHER_API_KEY; // from config.js
      const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${key}`);
      const data=await res.json();
      if(data.cod!=200){ weatherOutput.innerText=`Error: ${data.message}`; return; }
      weatherOutput.innerText=`Weather in ${data.name}: ${data.weather[0].description}. Temp: ${data.main.temp}°C, Humidity: ${data.main.humidity}%`;
    } catch(e){ weatherOutput.innerText='Could not fetch weather.'; console.error(e); }
  });
})();
