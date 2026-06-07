document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     Preloader Dismissal
     ========================================================================== */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    // Small delay to make transition smoother and wow the user
    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.visibility = 'hidden';
    }, 600);
  });

  /* ==========================================================================
     Theme Management (Light / Dark Mode)
     ========================================================================== */
  const themeToggle = document.getElementById('theme-toggle');
  const htmlElement = document.documentElement;

  // Retrieve previous setting or check system preference
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme) {
    htmlElement.setAttribute('data-theme', savedTheme);
  } else if (prefersDark) {
    htmlElement.setAttribute('data-theme', 'dark');
  }

  themeToggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    let newTheme = 'light';

    if (currentTheme === 'light') {
      newTheme = 'dark';
    }

    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    showToast(`Switched to ${newTheme} mode!`, 'info');
  });

  /* ==========================================================================
     Scroll Tracking (Header, Scroll Bar, Back to Top)
     ========================================================================== */
  const header = document.querySelector('.header');
  const scrollProgressBar = document.getElementById('scroll-progress-bar');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // 1. Sticky Header
    if (scrollTop > 20) {
      header.classList.add('sticky');
    } else {
      header.classList.remove('sticky');
    }

    // 2. Scroll Progress Bar
    if (docHeight > 0) {
      const scrollPercent = (scrollTop / docHeight) * 100;
      scrollProgressBar.style.width = scrollPercent + '%';
    }

    // 3. Back to Top Button Visibility
    if (scrollTop > 300) {
      backToTopBtn.classList.add('active');
    } else {
      backToTopBtn.classList.remove('active');
    }
  });

  // Back to Top Click
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  /* ==========================================================================
     Mobile Hamburger Navigation Drawer
     ========================================================================== */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .btn-drawer-book');

  function toggleDrawer() {
    hamburgerBtn.classList.toggle('active');
    mobileDrawer.classList.toggle('active');
  }

  hamburgerBtn.addEventListener('click', toggleDrawer);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      // Close drawer after clicking link
      if (mobileDrawer.classList.contains('active')) {
        toggleDrawer();
      }
    });
  });

  /* ==========================================================================
     Active Link Highlight (IntersectionObserver)
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observerOptions = {
    root: null,
    rootMargin: '-30% 0px -60% 0px', // Trigger when section occupies the middle portion
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => sectionObserver.observe(section));

  /* ==========================================================================
     Statistics Counters Animation on Scroll
     ========================================================================== */
  const statsSection = document.querySelector('.hero-stats');
  const statNumbers = document.querySelectorAll('.stat-number');
  const statNumbersFloat = document.querySelectorAll('.stat-number-float');
  let animated = false;

  function runCounters() {
    const duration = 2000; // 2 seconds

    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const start = 0;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const value = Math.floor(progress * (target - start) + start);
        
        stat.textContent = value;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          stat.textContent = target;
        }
      }
      requestAnimationFrame(updateCounter);
    });

    statNumbersFloat.forEach(stat => {
      const target = parseFloat(stat.getAttribute('data-target'));
      const start = 0.0;
      const startTime = performance.now();

      function updateCounterFloat(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const value = (progress * (target - start) + start).toFixed(1);
        
        stat.textContent = value;

        if (progress < 1) {
          requestAnimationFrame(updateCounterFloat);
        } else {
          stat.textContent = target.toFixed(1);
        }
      }
      requestAnimationFrame(updateCounterFloat);
    });
  }

  // Observe statistics section to trigger counters
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        runCounters();
        animated = true;
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  if (statsSection) {
    statsObserver.observe(statsSection);
  }

  /* ==========================================================================
     Address Matching Details Checkbox
     ========================================================================== */
  const sameAsPickupCheckbox = document.getElementById('same-as-pickup');
  const deliveryAddressField = document.getElementById('delivery-address');
  const pickupAddressField = document.getElementById('pickup-address');

  sameAsPickupCheckbox.addEventListener('change', () => {
    if (sameAsPickupCheckbox.checked) {
      deliveryAddressField.style.display = 'none';
      deliveryAddressField.removeAttribute('required');
      deliveryAddressField.value = pickupAddressField.value;
    } else {
      deliveryAddressField.style.display = 'block';
      deliveryAddressField.setAttribute('required', 'true');
      deliveryAddressField.value = '';
    }
  });

  // Sync addresses if checked
  pickupAddressField.addEventListener('input', () => {
    if (sameAsPickupCheckbox.checked) {
      deliveryAddressField.value = pickupAddressField.value;
    }
  });

  // Set min pickup date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('pickup-date').min = today;

  /* ==========================================================================
     Live Pricing & Bill Calculator Logic
     ========================================================================== */
  const qtyCards = document.querySelectorAll('.qty-item-card');
  const summaryItemsList = document.getElementById('summary-items-list');
  const summarySubtotal = document.getElementById('summary-subtotal');
  const summaryDelivery = document.getElementById('summary-delivery');
  const summaryDiscount = document.getElementById('summary-discount');
  const summaryDiscountRow = document.querySelector('.discount-row');
  const summaryTotal = document.getElementById('summary-total');

  // Load item controls setup
  qtyCards.forEach(card => {
    const minusBtn = card.querySelector('.btn-minus');
    const plusBtn = card.querySelector('.btn-plus');
    const input = card.querySelector('.qty-input');
    const price = parseInt(card.getAttribute('data-price'), 10);
    const name = card.querySelector('.qty-item-name').textContent;

    minusBtn.addEventListener('click', () => {
      let currentVal = parseInt(input.value, 10) || 0;
      if (currentVal > 0) {
        input.value = currentVal - 1;
        triggerRecalculation();
      }
    });

    plusBtn.addEventListener('click', () => {
      let currentVal = parseInt(input.value, 10) || 0;
      input.value = currentVal + 1;
      triggerRecalculation();
    });

    input.addEventListener('change', () => {
      let currentVal = parseInt(input.value, 10);
      if (isNaN(currentVal) || currentVal < 0) {
        input.value = 0;
      }
      triggerRecalculation();
    });
  });

  function triggerRecalculation() {
    let subtotal = 0;
    let totalCount = 0;
    const selectedItems = [];

    qtyCards.forEach(card => {
      const input = card.querySelector('.qty-input');
      const qty = parseInt(input.value, 10) || 0;
      const price = parseInt(card.getAttribute('data-price'), 10);
      const name = card.querySelector('.qty-item-name').textContent;

      if (qty > 0) {
        card.classList.add('active');
        const itemTotal = price * qty;
        subtotal += itemTotal;
        totalCount += qty;
        selectedItems.push({ name, qty, price, itemTotal });
      } else {
        card.classList.remove('active');
      }
    });

    // Determine Delivery / Service Charge
    // Orders below ₹150 incur ₹50 delivery fee. Free otherwise.
    let delivery = 0;
    if (subtotal > 0 && subtotal < 150) {
      delivery = 50;
    } else {
      delivery = 0;
    }

    // Determine Promo Discount (15% off bulk orders exceeding 30+ items)
    let discount = 0;
    if (totalCount >= 30) {
      discount = Math.round(subtotal * 0.15);
      summaryDiscountRow.style.display = 'flex';
      summaryDiscount.textContent = `-₹${discount}`;
    } else {
      summaryDiscountRow.style.display = 'none';
      discount = 0;
    }

    const grandTotal = subtotal + delivery - discount;

    // Update Text Fields
    summarySubtotal.textContent = `₹${subtotal}`;
    summaryDelivery.textContent = delivery === 0 && subtotal > 0 ? 'FREE' : `₹${delivery}`;
    summaryTotal.textContent = `₹${grandTotal}`;

    // Update Summary List HTML
    summaryItemsList.innerHTML = '';
    if (selectedItems.length === 0) {
      summaryItemsList.innerHTML = `<p class="empty-summary-text">No garments selected yet. Start increasing counts to see dynamic details.</p>`;
    } else {
      selectedItems.forEach(item => {
        const itemRow = document.createElement('div');
        itemRow.classList.add('summary-calc-item');
        itemRow.innerHTML = `
          <span class="item-qty-lbl">${item.qty} × ${item.name} <small>(₹${item.price}/ea)</small></span>
          <span class="item-val-lbl">₹${item.itemTotal}</span>
        `;
        summaryItemsList.appendChild(itemRow);
      });
    }

    return { subtotal, delivery, discount, grandTotal, totalCount };
  }

  /* ==========================================================================
     Booking Form Submission & Confirmation Modal
     ========================================================================== */
  const bookingForm = document.getElementById('booking-form');
  const confirmationModal = document.getElementById('confirmation-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalOkBtn = document.getElementById('modal-ok-btn');

  // Receipt Modal elements
  const modalReceiptId = document.getElementById('modal-receipt-id');
  const modalReceiptName = document.getElementById('modal-receipt-name');
  const modalReceiptSlot = document.getElementById('modal-receipt-slot');
  const modalReceiptTotal = document.getElementById('modal-receipt-total');
  const modalReceiptPayment = document.getElementById('modal-receipt-payment');

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const calcs = triggerRecalculation();

    if (calcs.totalCount === 0) {
      showToast('Please select at least 1 item to book a pickup.', 'warning');
      return;
    }

    // Form inputs values
    const fullName = document.getElementById('full-name').value.trim();
    const pickupDateVal = document.getElementById('pickup-date').value;
    const pickupTimeVal = document.getElementById('pickup-time').value;
    const paymentMode = document.querySelector('input[name="paymentMethod"]:checked').value;

    let paymentName = 'Cash on Delivery';
    if (paymentMode === 'UPI') paymentName = 'UPI Payment';
    if (paymentMode === 'CARD') paymentName = 'Credit/Debit Card';
    if (paymentMode === 'NETBANK') paymentName = 'Net Banking';

    // Generate random Reference ID
    const randomRef = 'FP-' + Math.floor(100000 + Math.random() * 900000) + '-IN';

    // Set confirmation receipt details
    modalReceiptId.textContent = randomRef;
    modalReceiptName.textContent = fullName;
    
    // Format pickup date nicely: YYYY-MM-DD to e.g. "12 Jun 2026"
    const parsedDate = new Date(pickupDateVal);
    const formattedDate = parsedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    modalReceiptSlot.textContent = `${formattedDate} | ${pickupTimeVal}`;
    modalReceiptTotal.textContent = `₹${calcs.grandTotal}`;
    modalReceiptPayment.textContent = paymentName;

    // Launch Modal
    confirmationModal.classList.add('active');
    showToast('Pickup order booked successfully!', 'success');

    // Reset Form
    bookingForm.reset();
    sameAsPickupCheckbox.checked = true;
    deliveryAddressField.style.display = 'none';
    deliveryAddressField.removeAttribute('required');
    
    // Reset quantities and recalculate to clear totals
    document.querySelectorAll('.qty-input').forEach(input => {
      input.value = 0;
    });
    triggerRecalculation();
  });

  // Modal Closures
  function closeModal() {
    confirmationModal.classList.remove('active');
  }

  closeModalBtn.addEventListener('click', closeModal);
  modalOkBtn.addEventListener('click', closeModal);

  // Close modal when clicking background overlay
  confirmationModal.addEventListener('click', (e) => {
    if (e.target === confirmationModal) {
      closeModal();
    }
  });

  /* ==========================================================================
     FAQ Accordion Action
     ========================================================================== */
  const faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const answer = item.querySelector('.faq-answer');
      const isActive = item.classList.contains('active');

      // Close all other FAQs for clean navigation
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-answer').style.maxHeight = '0';
      });

      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ==========================================================================
     Contact Form Submission Handler
     ========================================================================== */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value.trim();
      showToast(`Thank you, ${name}! Your inquiry has been sent.`, 'success');
      contactForm.reset();
    });
  }

  /* ==========================================================================
     Toast Notification Helper
     ========================================================================== */
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-circle-check';
    if (type === 'info') iconClass = 'fa-circle-info';
    if (type === 'warning') iconClass = 'fa-triangle-exclamation';

    toast.innerHTML = `
      <i class="fa-solid ${iconClass} toast-icon"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Fade out and remove toast after 3 seconds
    setTimeout(() => {
      toast.style.animation = 'slide-out-toast 0.4s forwards';
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3000);
  }

});
