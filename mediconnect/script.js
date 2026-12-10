const AUTH_API_URL = 'http://localhost:3000/auth';
const AUTH_SESSION_KEY = 'mediconnect.auth';

const header = document.querySelector('[data-header]');
const authModal = document.querySelector('#auth');
const authPanels = [...document.querySelectorAll('[data-auth-panel]')];
const choiceStatus = document.querySelector('[data-auth-status]');
let lastFocusedElement = null;
let signupEmail = '';
let otpPurpose = 'signup';
let resendCountdown = null;

const updateHeader = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 16);
};

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -30px' });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const showAuthPanel = (name) => {
  authPanels.forEach((panel) => {
    const isActive = panel.dataset.authPanel === name;
    panel.hidden = !isActive;
    panel.classList.toggle('is-active', isActive);
  });
  const title = authModal?.querySelector(`[data-auth-panel="${name}"] h2`);
  if (title?.id) authModal.setAttribute('aria-labelledby', title.id);
};

const openAuth = (event) => {
  event?.preventDefault();
  if (!authModal) return;
  lastFocusedElement = document.activeElement;
  showAuthPanel('choices');
  authModal.classList.add('is-open');
  authModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  authModal.querySelector('.auth-close')?.focus();
};

const closeAuth = () => {
  if (!authModal) return;
  clearInterval(resendCountdown);
  resendCountdown = null;
  authModal.classList.remove('is-open');
  authModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  showAuthPanel('choices');
  lastFocusedElement?.focus?.();
};

document.querySelectorAll('[data-auth-open]').forEach((button) => button.addEventListener('click', openAuth));
document.querySelectorAll('[data-auth-close]').forEach((button) => button.addEventListener('click', closeAuth));

document.querySelectorAll('[data-auth-choice]').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.dataset.authChoice;
    showAuthPanel(panel);
    if (choiceStatus) choiceStatus.textContent = panel === 'signup' ? 'Create a patient account in a few simple steps.' : 'Choose Patient, Doctor, or Admin access below.';
    authModal.querySelector(`[data-auth-panel="${panel}"] .auth-back`)?.focus();
  });
});

const signupForm = document.querySelector('[data-auth-form="signup"]');
const signupStatus = document.querySelector('[data-signup-status]');
const otpForm = document.querySelector('[data-otp-form]');
const otpStatus = document.querySelector('[data-otp-status]');
const otpInputs = [...document.querySelectorAll('.otp-inputs input')];
const resendButton = document.querySelector('[data-otp-resend]');
const otpEmail = document.querySelector('[data-otp-email]');

const requestJson = async (path, body) => {
  const response = await fetch(`${AUTH_API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    const message = Array.isArray(result.message) ? result.message.join(' ') : result.message;
    throw new Error(message || `Request failed (${response.status}).`);
  }
  return result;
};

const startResendCountdown = (seconds = 30) => {
  clearInterval(resendCountdown);
  let remaining = seconds;
  resendButton.disabled = true;
  resendButton.textContent = `Resend OTP in ${remaining}s`;
  resendCountdown = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(resendCountdown);
      resendCountdown = null;
      resendButton.disabled = false;
      resendButton.textContent = 'Resend OTP';
      return;
    }
    resendButton.textContent = `Resend OTP in ${remaining}s`;
  }, 1000);
};

const resetOtpInputs = () => {
  otpInputs.forEach((input) => { input.value = ''; });
};

const showOtpPanel = (email, purpose = 'signup') => {
  signupEmail = email;
  otpPurpose = purpose;
  otpEmail.textContent = email;
  if (otpStatus) otpStatus.textContent = '';
  otpForm.querySelector('button[type="submit"]').firstChild.textContent = purpose === 'signup'
    ? 'Verify & Create Account '
    : 'Verify & Log In ';
  resetOtpInputs();
  showAuthPanel('otp');
  startResendCountdown();
  otpInputs[0]?.focus();
};

signupForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!signupForm.reportValidity()) return;

  const submitButton = signupForm.querySelector('button[type="submit"]');
  const formData = new FormData(signupForm);
  const details = {
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: String(formData.get('phone')).replace(/[\s()-]/g, ''),
    dob: formData.get('dob'),
    gender: formData.get('gender'),
  };
  submitButton.disabled = true;
  submitButton.firstChild.textContent = 'Sending OTP... ';
  signupForm.setAttribute('aria-busy', 'true');
  signupStatus.textContent = '';

  try {
    const result = await requestJson('/patient/signup', details);
    showOtpPanel(result.email || details.email);
  } catch (error) {
    console.error('Patient signup OTP request failed:', error);
    signupStatus.textContent = error instanceof Error ? error.message : 'Unable to send a verification code. Please try again.';
  } finally {
    submitButton.disabled = false;
    submitButton.firstChild.textContent = 'Send Verification OTP ';
    signupForm.removeAttribute('aria-busy');
  }
});

document.querySelector('[data-otp-back]')?.addEventListener('click', () => {
  clearInterval(resendCountdown);
  resendCountdown = null;
  showAuthPanel(otpPurpose === 'signup' ? 'signup' : 'login');
});

document.querySelector('[data-otp-change-email]')?.addEventListener('click', () => {
  clearInterval(resendCountdown);
  resendCountdown = null;
  showAuthPanel(otpPurpose === 'signup' ? 'signup' : 'login');
  const emailForm = otpPurpose === 'signup'
    ? signupForm
    : document.querySelector('[data-role-form="patient"]');
  emailForm?.elements.email.focus();
});

document.querySelector('[data-patient-login]')?.addEventListener('click', (event) => {
  event.preventDefault();
  showAuthPanel('login');
  document.querySelector('[data-role-tab="patient"]')?.click();
  document.querySelector('[data-role-form="patient"] input[name="email"]')?.focus();
});

otpInputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(-1);
    if (input.value) otpInputs[index + 1]?.focus();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace' && !input.value) otpInputs[index - 1]?.focus();
    if (event.key === 'ArrowLeft') otpInputs[index - 1]?.focus();
    if (event.key === 'ArrowRight') otpInputs[index + 1]?.focus();
  });
  input.addEventListener('paste', (event) => {
    event.preventDefault();
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, otpInputs.length);
    [...digits].forEach((digit, digitIndex) => {
      if (otpInputs[digitIndex]) otpInputs[digitIndex].value = digit;
    });
    otpInputs[Math.min(digits.length, otpInputs.length - 1)]?.focus();
  });
});

resendButton?.addEventListener('click', async () => {
  resendButton.disabled = true;
  if (otpStatus) otpStatus.textContent = '';
  try {
    await requestJson('/patient/resend-otp', { email: signupEmail });
    if (otpStatus) otpStatus.textContent = 'A new verification code has been sent.';
    startResendCountdown();
  } catch (error) {
    console.error('Patient signup OTP resend failed:', error);
    if (otpStatus) otpStatus.textContent = error instanceof Error ? error.message : 'Unable to resend the code. Please try again.';
    const waitSeconds = Number(error instanceof Error && error.message.match(/wait (\d+) seconds/)?.[1]);
    if (waitSeconds > 0) startResendCountdown(waitSeconds);
    else resendButton.disabled = false;
  }
});

otpForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!otpForm.reportValidity()) return;
  const submitButton = otpForm.querySelector('button[type="submit"]');
  const otp = otpInputs.map((input) => input.value).join('');
  submitButton.disabled = true;
  submitButton.firstChild.textContent = 'Verifying... ';
  otpForm.setAttribute('aria-busy', 'true');
  otpStatus.textContent = '';

  try {
    const result = await requestJson('/patient/verify-otp', { email: signupEmail, otp });
    if (typeof result.token !== 'string' || !result.token) {
      throw new Error('The server did not return an authentication token.');
    }
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({
      token: result.token,
      user: result.user,
    }));
    otpStatus.textContent = otpPurpose === 'signup'
      ? 'Your patient account is ready. You are now signed in.'
      : 'You are now signed in.';
    submitButton.firstChild.textContent = otpPurpose === 'signup' ? 'Account created ' : 'Logged in ';
    submitButton.disabled = true;
    clearInterval(resendCountdown);
    resendCountdown = null;
    authModal.classList.remove('is-open');
    authModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    window.dispatchEvent(new CustomEvent('mediconnect:patient-authenticated', { detail: result.user }));
  } catch (error) {
    console.error('Patient signup OTP verification failed:', error);
    otpStatus.textContent = error instanceof Error ? error.message : 'Unable to verify the code. Please try again.';
    submitButton.disabled = false;
    submitButton.firstChild.textContent = 'Verify & Create Account ';
  } finally {
    otpForm.removeAttribute('aria-busy');
  }
});

document.querySelectorAll('[data-auth-back]').forEach((button) => {
  button.addEventListener('click', () => showAuthPanel('choices'));
});

document.querySelectorAll('[data-role-tab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const role = tab.dataset.roleTab;
    document.querySelectorAll('[data-role-tab]').forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-role-form]').forEach((form) => {
      const active = form.dataset.roleForm === role;
      form.hidden = !active;
      form.classList.toggle('is-active', active);
    });
    const status = document.querySelector('[data-auth-panel="login"] [data-form-status]');
    if (status) status.textContent = `${role.charAt(0).toUpperCase() + role.slice(1)} login keeps the right level of care context in view.`;
  });
});

document.querySelectorAll('[data-auth-form]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const status = form.closest('.auth-panel')?.querySelector('[data-form-status]');
    if (form.dataset.authForm !== 'login') {
      if (status) status.textContent = 'This secure account flow is ready to connect to your authentication service.';
      return;
    }

    const role = form.dataset.roleForm;
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    if (!status || !role || !submitButton) return;

    submitButton.disabled = true;
    form.setAttribute('aria-busy', 'true');
    if (role === 'patient') {
      submitButton.firstChild.textContent = 'Sending OTP... ';
      status.textContent = '';
      try {
        const result = await requestJson('/patient/login-otp', { email: formData.get('email') });
        showOtpPanel(result.email || formData.get('email'), 'login');
      } catch (error) {
        console.error('Patient login OTP request failed:', error);
        status.textContent = error instanceof Error ? error.message : 'Unable to send a verification code. Please try again.';
      } finally {
        submitButton.disabled = false;
        submitButton.firstChild.textContent = 'Send Login OTP ';
        form.removeAttribute('aria-busy');
      }
      return;
    }
    status.textContent = 'Signing in…';

    try {
      const loginPath = role === 'doctor' ? '/doctor/login' : '/login';
      const response = await fetch(`${AUTH_API_URL}${loginPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.get('email'),
          password: formData.get('password'),
          ...(role === 'doctor' ? { uniqueDoctorId: formData.get('uniqueDoctorId') } : {}),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message) ? result.message.join(' ') : result.message;
        throw new Error(message || `Login failed (${response.status}).`);
      }

      if (result.user?.role !== role) {
        throw new Error(`This account is registered as ${result.user?.role || 'a different role'}. Select the matching access type and try again.`);
      }

      if (typeof result.token !== 'string' || !result.token) {
        throw new Error('The server did not return an authentication token.');
      }

      sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({
        token: result.token,
        user: result.user,
      }));
      status.textContent = `Login successful. You are signed in as ${role}.`;
      authModal.classList.remove('is-open');
      authModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      window.dispatchEvent(new CustomEvent(
        role === 'doctor'
          ? 'mediconnect:doctor-authenticated'
          : 'mediconnect:patient-authenticated',
        { detail: result.user },
      ));
    } catch (error) {
      console.error('Login request failed:', error);
      status.textContent = error instanceof Error
        ? error.message
        : 'Unable to log in. Please try again.';
    } finally {
      submitButton.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && authModal?.classList.contains('is-open')) closeAuth();
});

const accordionItems = document.querySelectorAll('[data-accordion-item]');
accordionItems.forEach((item) => {
  const header = item.querySelector('.accordion-header');
  header?.addEventListener('click', () => {
    const isActive = item.classList.contains('accordion-item-active');
    accordionItems.forEach((otherItem) => {
      otherItem.classList.remove('accordion-item-active');
    });
    if (!isActive) {
      item.classList.add('accordion-item-active');
    }
  });
});

const carouselTrack = document.querySelector('[data-carousel-track]');
const prevBtn = document.querySelector('.carousel-prev');
const nextBtn = document.querySelector('.carousel-next');

if (carouselTrack && prevBtn && nextBtn) {
  const originalCards = Array.from(carouselTrack.querySelectorAll('.doctor-card'));
  const cardWidth = 310;
  const gap = 26;
  const moveAmount = cardWidth + gap;
  const totalCards = originalCards.length;
  const cardsToShow = 3;

  // Clone first and last cards for infinite loop
  const firstClones = originalCards.slice(0, cardsToShow).map(card => card.cloneNode(true));
  const lastClones = originalCards.slice(-cardsToShow).map(card => card.cloneNode(true));

  // Prepend last clones and append first clones
  lastClones.forEach(clone => carouselTrack.insertBefore(clone, carouselTrack.firstChild));
  firstClones.forEach(clone => carouselTrack.appendChild(clone));

  const allCards = carouselTrack.querySelectorAll('.doctor-card');
  let currentIndex = cardsToShow;
  let isTransitioning = false;

  const updateCarousel = (instant = false) => {
    carouselTrack.style.transition = instant ? 'none' : 'transform .5s ease-out';
    const translateX = -(currentIndex * moveAmount);
    carouselTrack.style.transform = `translateX(${translateX}px)`;
  };

  const handleTransitionEnd = () => {
    isTransitioning = false;
    carouselTrack.removeEventListener('transitionend', handleTransitionEnd);

    // Reset position silently when at cloned cards
    if (currentIndex >= totalCards + cardsToShow) {
      currentIndex = cardsToShow;
      updateCarousel(true);
    } else if (currentIndex < cardsToShow) {
      currentIndex = totalCards;
      updateCarousel(true);
    }
  };

  prevBtn?.addEventListener('click', () => {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex--;
    updateCarousel();
    carouselTrack.addEventListener('transitionend', handleTransitionEnd);
  });

  nextBtn?.addEventListener('click', () => {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex++;
    updateCarousel();
    carouselTrack.addEventListener('transitionend', handleTransitionEnd);
  });

  // Initialize position
  updateCarousel(true);

  // Touch/swipe support
  const carouselViewport = carouselTrack.parentElement;
  let touchStartX = 0;
  let touchEndX = 0;

  carouselViewport?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carouselViewport?.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  const handleSwipe = () => {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swipe left - next
        nextBtn?.click();
      } else {
        // Swipe right - previous
        prevBtn?.click();
      }
    }
  };

  // Mobile tap support for card interaction
  const doctorCards = carouselTrack.querySelectorAll('.doctor-card');
  doctorCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Don't interfere with button clicks
      if (e.target.closest('.doctor-cta')) return;

      // Toggle active state on mobile
      card.classList.toggle('doctor-card-active');
    });

    // Keyboard support
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('doctor-card-active');
      }
    });
  });
}

// FAQ Accordion functionality
const faqAccordion = document.querySelector('[data-faq-accordion]');
if (faqAccordion) {
  const faqItems = faqAccordion.querySelectorAll('[data-faq-item]');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('faq-item-active');

      // Close all items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('faq-item-active');
        const otherQuestion = otherItem.querySelector('.faq-question');
        otherQuestion.setAttribute('aria-expanded', 'false');
      });

      // Open clicked item if it wasn't already active
      if (!isActive) {
        item.classList.add('faq-item-active');
        question.setAttribute('aria-expanded', 'true');
      }
    });

    // Keyboard support
    question.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        question.click();
      }
    });
  });
}
