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
  const temperaturePrev = document.getElementById('temperaturePrev');
  const temperatureNext = document.getElementById('temperatureNext');

  const temperatureStates = ['initial', 'low', 'medium', 'high'];
  const temperatureLabels = {
    initial: {
      className: 'temperature-meter--initial',
      value: 'Not selected',
      lines: ['Press left/right to view temperature states.', '', ''],
      ariaLabel: 'Not selected temperature state',
    },
    low: {
      className: 'temperature-meter--low',
      value: '20°C',
      lines: ['Comfortable walk', 'Low risk', 'Bring water'],
      ariaLabel: '20°C Comfortable walk Low risk Bring water',
    },
    medium: {
      className: 'temperature-meter--medium',
      value: '30°C',
      lines: ['Walk before sunrise/after sunset', 'Heavy panting', 'Hot pavement'],
      ariaLabel: '30°C Walk before sunrise/after sunset Heavy panting Hot pavement',
    },
    high: {
      className: 'temperature-meter--high',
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

    temperatureMeter.classList.remove('temperature-meter--low', 'temperature-meter--medium', 'temperature-meter--high');
    temperatureMeter.classList.add(config.className);
    temperatureMeter.setAttribute('aria-label', `Temperature level: ${config.value}`);

    temperatureInfo.querySelector('.temp-value').textContent = config.value;
    const lines = temperatureInfo.querySelectorAll('.temp-line');
    lines.forEach((line, lineIndex) => {
      line.textContent = config.lines[lineIndex] || '';
    });

    if (temperaturePrev) {
      temperaturePrev.disabled = index === 0;
    }
    if (temperatureNext) {
      temperatureNext.disabled = index === temperatureStates.length - 1;
    }
  }

  if (temperaturePrev) {
    temperaturePrev.addEventListener('click', () => {
      if (currentTemperatureIndex > 0) {
        currentTemperatureIndex -= 1;
        updateTemperature(currentTemperatureIndex);
      }
    });
  }

  if (temperatureNext) {
    temperatureNext.addEventListener('click', () => {
      if (currentTemperatureIndex < temperatureStates.length - 1) {
        currentTemperatureIndex += 1;
        updateTemperature(currentTemperatureIndex);
      }
    });
  }

  updateTemperature(currentTemperatureIndex);
})();
