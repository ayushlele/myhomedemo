/* ═══════════════════════════════════════ */
/* My Home Group — Mobile Optimized JS     */
/* ═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ─── Lazy Image Loader ─── */
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
    }
  });

  /* ─── Hero Loader Animation ─── */
  const heroLoader = document.getElementById('hero-loader');
  const loaderTitle = document.getElementById('loader-title');
  const loaderSubtitle = document.getElementById('loader-subtitle');

  if (heroLoader) {
    // Animate in the title and subtitle
    if (loaderTitle) {
      loaderTitle.style.transform = 'translateY(100%)';
      loaderTitle.style.opacity = '0';
      setTimeout(() => {
        loaderTitle.style.transition = 'transform 1s cubic-bezier(0.22, 1, 0.36, 1), opacity 1s ease';
        loaderTitle.style.transform = 'translateY(0)';
        loaderTitle.style.opacity = '1';
      }, 200);
    }

    if (loaderSubtitle) {
      loaderSubtitle.style.transform = 'translateY(100%)';
      loaderSubtitle.style.opacity = '0';
      setTimeout(() => {
        loaderSubtitle.style.transition = 'transform 1s cubic-bezier(0.22, 1, 0.36, 1), opacity 1s ease';
        loaderSubtitle.style.transform = 'translateY(0)';
        loaderSubtitle.style.opacity = '1';
      }, 500);
    }

    // Fade out the loader after 2.5s
    setTimeout(() => {
      heroLoader.classList.add('hidden-loader');
      document.body.style.overflow = '';
    }, 2500);
  }

  /* ─── Header Scroll Behavior ─── */
  const header = document.getElementById('site-header');
  let lastScrollY = 0;
  let ticking = false;

  const onScroll = () => {
    lastScrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        if (header) {
          if (lastScrollY > 100) {
            header.classList.add('scrolled');
          } else {
            header.classList.remove('scrolled');
          }
        }
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  // Set initial state
  onScroll();

  /* ─── Menu Drawer ─── */
  const menuOverlay = document.getElementById('menu-overlay');
  const menuBtnMobile = document.getElementById('menu-btn-mobile');
  const menuBtnDesktop = document.getElementById('menu-btn-desktop');
  const menuClose = document.getElementById('menu-close');
  const menuBackdrop = document.getElementById('menu-backdrop');

  const openMenu = () => {
    if (menuOverlay) {
      menuOverlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeMenu = () => {
    if (menuOverlay) {
      menuOverlay.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  };

  if (menuBtnMobile) menuBtnMobile.addEventListener('click', openMenu);
  if (menuBtnDesktop) menuBtnDesktop.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (menuBackdrop) menuBackdrop.addEventListener('click', closeMenu);

  // Close menu on link click
  document.querySelectorAll('.menu-link').forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOverlay?.classList.contains('is-open')) {
      closeMenu();
    }
  });

  /* ─── Initialize Swipers ─── */
  let whymyhomeSwiper, featuredSwiper, testimonialsSwiper, verticalsSwiper;

  const initSwipers = () => {
    if (typeof Swiper === 'undefined') return;

    // Why My Home Carousel
    whymyhomeSwiper = new Swiper('.whymyhome-swiper', {
      slidesPerView: 1,
      spaceBetween: 0,
      speed: 800,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      loop: true,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      allowTouchMove: true,
      touchRatio: 1.2,
      touchAngle: 35,
      grabCursor: false,
      on: {
        slideChange: function () {
          const total = document.querySelectorAll('.whymyhome-swiper .swiper-slide:not(.swiper-slide-duplicate)').length;
          const current = this.realIndex + 1;

          // Update progress bar (mobile)
          const progress = document.getElementById('whymyhome-progress');
          if (progress) {
            progress.style.width = `${(current / total) * 100}%`;
          }

          // Update counter (desktop)
          const currentEl = document.getElementById('whymyhome-current');
          if (currentEl) {
            currentEl.textContent = String(current).padStart(2, '0');
          }
        },
      },
    });

    // Verticals Carousel
    verticalsSwiper = new Swiper('.verticals-swiper', {
      slidesPerView: 1,
      spaceBetween: 40,
      speed: 600,
      loop: true,
      allowTouchMove: true,
      touchRatio: 1,
      grabCursor: true,
      navigation: {
        prevEl: '.verticals-prev',
        nextEl: '.verticals-next',
      },
    });

    // Featured Projects Carousel (mobile-first)
    featuredSwiper = new Swiper('.featured-swiper', {
      slidesPerView: 'auto',
      spaceBetween: 24,
      centeredSlides: true,
      speed: 600,
      loop: true,
      grabCursor: true,
      touchRatio: 1.2,
      touchAngle: 35,
      navigation: {
        prevEl: '.featured-prev',
        nextEl: '.featured-next',
      },
      breakpoints: {
        480: {
          spaceBetween: 20,
        },
        640: {
          spaceBetween: 24,
        },
        768: {
          spaceBetween: 30,
        },
        1024: {
          spaceBetween: 40,
        },
      },
      on: {
        slideChange: function () {
          const total = document.querySelectorAll('.featured-swiper .swiper-slide:not(.swiper-slide-duplicate)').length;
          const current = this.realIndex + 1;
          const counter = document.getElementById('featured-counter');
          if (counter) {
            counter.textContent = `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
          }
        },
      },
    });

    // Testimonials Carousel
    testimonialsSwiper = new Swiper('.testimonials-swiper', {
      slidesPerView: 'auto',
      spaceBetween: 24,
      centeredSlides: true,
      speed: 600,
      loop: true,
      grabCursor: true,
      touchRatio: 1.2,
      touchAngle: 35,
      navigation: {
        prevEl: '.testimonial-prev',
        nextEl: '.testimonial-next',
      },
      breakpoints: {
        1024: {
          spaceBetween: 60,
        },
      },
      on: {
        slideChange: function () {
          const total = document.querySelectorAll('.testimonials-swiper .swiper-slide:not(.swiper-slide-duplicate)').length;
          const current = this.realIndex + 1;
          const counter = document.getElementById('testimonial-counter');
          if (counter) {
            counter.textContent = `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
          }
        },
      },
    });
  };

  // Wait for Swiper to load
  if (typeof Swiper !== 'undefined') {
    initSwipers();
  } else {
    // Retry after a short delay (CDN loading)
    const swiperInterval = setInterval(() => {
      if (typeof Swiper !== 'undefined') {
        clearInterval(swiperInterval);
        initSwipers();
      }
    }, 100);
    // Stop trying after 10 seconds
    setTimeout(() => clearInterval(swiperInterval), 10000);
  }

  /* ─── GSAP Animations ─── */
  const initGSAP = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Who We Are - clip-path reveal animation (desktop only)
    if (window.innerWidth >= 1024) {
      const whoWeAreReveal = document.getElementById('whoweare-reveal');
      if (whoWeAreReveal) {
        gsap.fromTo(
          whoWeAreReveal,
          { clipPath: 'inset(15% 15% 15% 15%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: '#who-we-are',
              start: 'top 80%',
              end: 'center center',
              scrub: 1.5,
            },
          }
        );
      }

    }

    // Statistics - Parallax city skyline
    const statsCity = document.querySelector('#statistics img');
    if (statsCity) {
      gsap.fromTo(
        statsCity.parentElement,
        { y: 60 },
        {
          y: -40,
          ease: 'none',
          scrollTrigger: {
            trigger: '#statistics',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    }

    // Hero parallax
    const heroImg = document.querySelector('#hero .absolute img');
    if (heroImg) {
      gsap.to(heroImg, {
        scale: 1.1,
        y: -30,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    // Section headings reveal
    document.querySelectorAll('#statistics h2, #verticals h2, #featured h2, #testimonials h2').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

  };

  // Wait for GSAP to load
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    initGSAP();
  } else {
    const gsapInterval = setInterval(() => {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        clearInterval(gsapInterval);
        initGSAP();
      }
    }, 100);
    setTimeout(() => clearInterval(gsapInterval), 10000);
  }

  /* ─── Statistics Counter (IntersectionObserver — no GSAP dependency) ─── */
  const statsSection = document.getElementById('statistics');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          const counters = statsSection.querySelectorAll('[data-count]');
          counters.forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-count'), 10);
            const duration = 2000;
            const start = performance.now();
            const animate = (now) => {
              const elapsed = now - start;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              counter.textContent = Math.round(eased * target) + '+';
              if (progress < 1) requestAnimationFrame(animate);
            };
            requestAnimationFrame(animate);
          });
        }
      });
    }, { threshold: 0.3 });
    observer.observe(statsSection);
  }

  /* ─── Smooth Scroll for Anchor Links ─── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({
          top,
          behavior: 'smooth',
        });
      }
    });
  });

  /* ─── Handle Resize for Swipers ─── */
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (featuredSwiper) {
        featuredSwiper.update();
      }
      if (testimonialsSwiper) {
        testimonialsSwiper.update();
      }
      if (verticalsSwiper) {
        verticalsSwiper.update();
      }
    }, 250);
  });
});
