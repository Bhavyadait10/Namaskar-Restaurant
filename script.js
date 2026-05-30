// ===== NAVBAR: Shrink on scroll =====
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== HAMBURGER MENU (Mobile) =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

// ===== MENU FILTER =====
function filterMenu(category, btn) {
  const cards = document.querySelectorAll('.menu-card');
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  cards.forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

// ===== CONTACT FORM =====
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Stop page from reloading

  // Show success message
  formSuccess.style.display = 'block';

  // Clear the form
  contactForm.reset();

  // Hide success message after 4 seconds
  setTimeout(() => {
    formSuccess.style.display = 'none';
  }, 4000);
});

// ===== SCROLL FADE-IN ANIMATION =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

// Apply animation to menu cards and sections
document.querySelectorAll('.menu-card, .stat, .contact-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});

// ===== DARK MODE TOGGLE =====
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  const btn = document.getElementById('darkToggle');
  if (document.body.classList.contains('dark')) {
    btn.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  } else {
    btn.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  }
}

// Remember user's preference on page load
window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') {
    document.body.classList.add('dark');
    document.getElementById('darkToggle').textContent = '☀️';
  }
});

// ===== MENU SEARCH =====
function searchMenu(query) {
  const cards = document.querySelectorAll('.menu-card');
  const q = query.toLowerCase().trim();
  let visibleCount = 0;

  // Reset all filter buttons to "All" active state
  if (q !== '') {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  }

  cards.forEach(card => {
    const name = card.querySelector('h3').textContent.toLowerCase();
    const category = card.dataset.category.toLowerCase();
    if (q === '' || name.includes(q) || category.includes(q)) {
      card.classList.remove('hidden');
      visibleCount++;
    } else {
      card.classList.add('hidden');
    }
  });

  // Show/hide no results message
  let noResults = document.getElementById('noResults');
  if (!noResults) {
    noResults = document.createElement('p');
    noResults.id = 'noResults';
    noResults.className = 'no-results';
    noResults.textContent = '😕 No dishes found. Try a different search!';
    document.getElementById('menuGrid').appendChild(noResults);
  }
  noResults.style.display = visibleCount === 0 ? 'block' : 'none';

  // Reset filter buttons if search is cleared
  if (q === '') {
    document.querySelector('.filter-btn').classList.add('active');
  }
}
// ===== REVIEW & RATING SYSTEM =====
let selectedRating = 0;
let reviews = JSON.parse(localStorage.getItem('namaskarReviews') || '[]');
const starLabels = ['', 'Poor 😞', 'Fair 😐', 'Good 🙂', 'Great 😄', 'Excellent 🤩'];

document.querySelectorAll('.star-pick').forEach(star => {
  star.addEventListener('mouseover', function () {
    highlightStars(parseInt(this.dataset.val));
    document.getElementById('starHint').textContent = starLabels[parseInt(this.dataset.val)];
  });
  star.addEventListener('mouseout', function () {
    highlightStars(selectedRating);
    document.getElementById('starHint').textContent =
      selectedRating ? starLabels[selectedRating] : 'Click a star to rate';
  });
  star.addEventListener('click', function () {
    selectedRating = parseInt(this.dataset.val);
    highlightStars(selectedRating);
    document.getElementById('starHint').textContent = starLabels[selectedRating];
  });
});

function highlightStars(count) {
  document.querySelectorAll('.star-pick').forEach(s => {
    const v = parseInt(s.dataset.val);
    s.classList.toggle('selected', v <= count);
  });
}

function submitReview() {
  const name = document.getElementById('reviewName').value.trim();
  const comment = document.getElementById('reviewComment').value.trim();
  const successMsg = document.getElementById('reviewSuccess');
  if (!selectedRating) { alert('Please select a star rating!'); return; }
  if (!name) { alert('Please enter your name!'); return; }
  if (!comment) { alert('Please write a comment!'); return; }
  const review = {
    name, comment, rating: selectedRating,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  };
  reviews.unshift(review);
  localStorage.setItem('namaskarReviews', JSON.stringify(reviews));
  document.getElementById('reviewName').value = '';
  document.getElementById('reviewComment').value = '';
  selectedRating = 0;
  highlightStars(0);
  document.getElementById('starHint').textContent = 'Click a star to rate';
  successMsg.style.display = 'block';
  setTimeout(() => successMsg.style.display = 'none', 3000);
  renderReviews();
  updateAvgRating();
}

function renderReviews() {
  const list = document.getElementById('reviewsList');
  if (reviews.length === 0) {
    list.innerHTML = '<p class="no-review-msg">No reviews yet. Be the first to review!</p>';
    return;
  }
  list.innerHTML = reviews.map(r => `
    <div class="review-card">
      <div class="review-top">
        <div class="reviewer-avatar">${r.name.charAt(0).toUpperCase()}</div>
        <div class="reviewer-info">
          <strong>${r.name}</strong>
          <span class="review-date">${r.date}</span>
        </div>
        <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      </div>
      <p class="review-comment">"${r.comment}"</p>
    </div>
  `).join('');
}

function updateAvgRating() {
  const avgScore = document.getElementById('avgScore');
  const avgStars = document.getElementById('avgStars');
  const avgLabel = document.getElementById('avgLabel');
  if (reviews.length === 0) {
    avgScore.textContent = '–'; avgStars.textContent = '';
    avgLabel.textContent = 'No reviews yet'; return;
  }
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  avgScore.textContent = (Math.round(avg * 10) / 10).toFixed(1);
  avgStars.innerHTML = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg));
  avgLabel.textContent = `Based on ${reviews.length} review${reviews.length > 1 ? 's' : ''}`;
}

renderReviews();
updateAvgRating();
// ===== CART SYSTEM =====
let cart = [];

function addToCart(btn) {
  const card = btn.closest('.menu-card');
  const name = card.dataset.name;
  const price = parseInt(card.dataset.price);

  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  updateCart();

  // Button feedback
  btn.textContent = '✓ Added!';
  btn.style.background = '#2e7d32';
  setTimeout(() => {
    btn.textContent = '+ Add';
    btn.style.background = '';
  }, 1000);
}

function updateCart() {
  const cartItems = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');

  cartCount.textContent = cart.reduce((sum, i) => sum + i.qty, 0);

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Your cart is empty. Add items from the menu!</p>';
    cartFooter.style.display = 'none';
    return;
  }

  cartFooter.style.display = 'flex';
  let total = 0;
  cartItems.innerHTML = cart.map((item, index) => {
    total += item.price * item.qty;
    return `
      <div class="cart-item">
        <div class="cart-item-name">${item.name}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${index}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${index}, +1)">+</button>
        </div>
        <div class="cart-item-price">₹${item.price * item.qty}</div>
      </div>`;
  }).join('');

  cartTotal.textContent = '₹' + total;
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function orderOnWhatsApp() {
  const name = document.getElementById('customerName').value.trim();
  const phone = document.getElementById('customerPhone').value.trim();

  if (!name || !phone) {
    alert('Please enter your name and phone number!');
    return;
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  let msg = `🍜 *New Order - NAMASKAR*\n\n`;
  msg += `👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n\n`;
  msg += `*Order Details:*\n`;
  cart.forEach(item => {
    msg += `• ${item.name} x${item.qty} = ₹${item.price * item.qty}\n`;
  });
  msg += `\n💰 *Total: ₹${total}*\n\nShop No 16, Ramkrishna Apartment, Bhandup (W)`;

  const whatsappNumber = '919987560443';
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}
function addCustomItem(name, type, price) {

  const itemName = `${name} (${type})`;

  const existing = cart.find(item => item.name === itemName);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      name: itemName,
      price: price,
      qty: 1
    });
  }

  updateCart();
}