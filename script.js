(function () {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';

  function closeMobileNav() {
    if (!navLinks) return;
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
  }

  function setActiveNavLink(hash) {
    links.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === hash);
    });
  }

  function scrollToHash(hash) {
    if (hash === '#top') {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
      history.replaceState(null, '', '#top');
      setActiveNavLink('#top');
      return;
    }

    const target = document.querySelector(hash);
    if (!target) return;

    target.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    history.replaceState(null, '', hash);
    setActiveNavLink(hash);
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      e.preventDefault();
      scrollToHash(hash);
      closeMobileNav();
    });
  });

  // Mobile menu toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });
  }

  // Active nav link on scroll
  const observerOptions = {
    root: null,
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0,
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const id = entry.target.id;
      links.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === `#${id}` || (id === 'home' && href === '#top'));
      });
    });
  }, observerOptions);

  sections.forEach((section) => sectionObserver.observe(section));

  // Home section maps to #top
  const homeSection = document.getElementById('home');
  if (homeSection) {
    const homeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === '#top');
            });
          }
        });
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );
    homeObserver.observe(homeSection);
  }

  // Timeline horizontal scroll hint
  const timelineScroll = document.querySelector('.timeline-scroll');
  if (timelineScroll) {
    let isDown = false;
    let startX;
    let scrollLeft;

    timelineScroll.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - timelineScroll.offsetLeft;
      scrollLeft = timelineScroll.scrollLeft;
      timelineScroll.style.cursor = 'grabbing';
    });

    timelineScroll.addEventListener('mouseleave', () => {
      isDown = false;
      timelineScroll.style.cursor = '';
    });

    timelineScroll.addEventListener('mouseup', () => {
      isDown = false;
      timelineScroll.style.cursor = '';
    });

    timelineScroll.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - timelineScroll.offsetLeft;
      const walk = (x - startX) * 1.5;
      timelineScroll.scrollLeft = scrollLeft - walk;
    });
  }

  const temperatureMeter = document.getElementById('temperatureMeter');
  const temperatureInfo = document.getElementById('temperatureInfo');
  const temperatureZones = document.querySelectorAll('.temp-zone');
  const temperatureLayers = document.querySelectorAll('.temperature-layer');

  const temperatureStates = ['initial', 'low', 'medium', 'high'];
  const temperatureLabels = {
    initial: {
      value: '',
      lines: ['Tap the thermometer to change state', '', ''],
      ariaLabel: 'Not selected temperature state',
    },
    low: {
      value: '20°C',
      lines: ['Comfortable walk', 'Low risk', 'Bring water'],
      ariaLabel: '20°C Comfortable walk Low risk Bring water',
    },
    medium: {
      value: '30°C',
      lines: ['Walk before sunrise/after sunset', 'Heavy panting', 'Hot pavement'],
      ariaLabel: '30°C Walk before sunrise/after sunset Heavy panting Hot pavement',
    },
    high: {
      value: '40°C',
      lines: ['Avoid walks', 'Heatstroke risk', 'Burned paw pads', 'Emergency'],
      ariaLabel: '40°C Avoid walks Heatstroke risk Burned paw pads Emergency',
    },
  };

  let currentTemperatureIndex = 0;

  function updateTemperature(index) {
    if (!temperatureMeter || !temperatureInfo) return;
    const state = temperatureStates[index];
    const config = temperatureLabels[state];

    temperatureLayers.forEach((layer) => {
      layer.classList.toggle('is-active', layer.classList.contains(`temperature-layer--${state}`));
    });
    temperatureMeter.setAttribute('aria-label', `Temperature level: ${config.value}`);

    const valueElement = temperatureInfo.querySelector('.temp-value');
    if (valueElement) {
      valueElement.textContent = config.value || '';
    }

    const lines = temperatureInfo.querySelectorAll('.temp-line');
    lines.forEach((line, lineIndex) => {
      line.textContent = config.lines[lineIndex] || '';
      line.style.fontWeight = state === 'initial' ? '700' : '400';
    });
  }

  temperatureZones.forEach((zone) => {
    zone.addEventListener('click', () => {
      const nextIndex = temperatureStates.indexOf(zone.dataset.temperature);
      if (nextIndex >= 0) {
        currentTemperatureIndex = nextIndex;
        updateTemperature(currentTemperatureIndex);
      }
    });
  });

  const chapterCards = document.querySelectorAll('.chapter-card');
  const cardStates = {
    1: 'initial',
    2: 'initial',
    3: 'initial',
    4: 'initial',
  };

  const cardDefinitions = {
    1: {
      initial: {
        title: '❌ "Small dogs don\'t need training."',
        body: 'Tap to reveal Reality.',
      },
      reality: {
        title: '✔ Reality',
        body: 'Every breed needs training. Small breeds still require socialisation, exercise and consistent boundaries. Without them, behavioural issues such as excessive barking or separation anxiety can develop.',
      },
      story: {
        title: '📖 Bun\'s story',
        body: 'Linh Đan discovered that living in a small apartment made Bun\'s separation anxiety impossible to ignore, turning what seemed like a "small problem" into a challenge shared with her neighbours. <a href="#chapter-2">Back to Chapter 2</a>',
      },
    },
    2: {
      initial: {
        title: '❌ "Native breeds are easy because they\'re built for Vietnam."',
        body: 'Tap to reveal Reality.',
      },
      reality: {
        title: '✔ Reality',
        body: 'Although native breeds are well adapted to the climate, many remain highly energetic dogs that require regular exercise and mental stimulation.',
      },
      story: {
        title: '📖 Bi\'s story',
        body: 'For Quoc Anh, the biggest challenge isn\'t Bi\'s breed—it\'s finding enough safe space in Hanoi for him to run. <a href="#chapter-3">Back to Chapter 3</a>',
      },
    },
    3: {
      initial: {
        title: '❌ "A Samoyed\'s coat should be shaved in summer."',
        body: 'Tap to reveal Reality.',
      },
      reality: {
        title: '✔ Reality',
        body: 'Veterinary organisations generally advise against shaving healthy double-coated breeds. Instead, owners should reduce heat exposure by providing shade, fresh water and avoiding outdoor activity during the hottest parts of the day.',
      },
      story: {
        title: '📖 Muối\'s story',
        body: 'Rather than changing Muối\'s coat, Minh changed his own routine—walking before sunrise and after dark. <a href="#chapter-1">Back to Chapter 1</a>',
      },
    },
    4: {
      initial: {
        title: '❌ "Responsible ownership is the same for every dog."',
        body: 'Tap to reveal Reality.',
      },
      reality: {
        title: '✔ Reality',
        body: 'Muối needs protection from extreme heat. Bun needs behavioural training. Bi needs room to exercise. It depends on matching a dog\'s needs with the realities of the city it lives in.',
      },
    },
  };

  function renderCard(cardId) {
    const card = document.querySelector(`.chapter-card[data-card="${cardId}"]`);
    if (!card) return;

    const state = cardStates[cardId];
    const config = cardDefinitions[cardId][state] || cardDefinitions[cardId].reality;

    card.querySelector('.chapter-card__title').textContent = config.title;
    card.querySelector('.chapter-card__body').innerHTML = config.body;
    card.classList.remove('card--initial', 'card--reality', 'card--story');
    card.classList.add(`card--${state}`);
    card.dataset.state = state;
  }

  chapterCards.forEach((card) => {
    const cardId = Number(card.dataset.card);
    card.addEventListener('click', () => {
      const nextState = cardStates[cardId] === 'initial'
        ? 'reality'
        : cardStates[cardId] === 'reality' && cardId <= 3
          ? 'story'
          : cardStates[cardId];

      if (nextState === cardStates[cardId]) return;
      card.classList.add('chapter-card--fading');

      setTimeout(() => {
        cardStates[cardId] = nextState;
        renderCard(cardId);
        card.classList.remove('chapter-card--fading');
      }, 180);
    });

    renderCard(Number(card.dataset.card));
  });

  updateTemperature(currentTemperatureIndex);
})();
