const STORAGE_KEY = 'tornadoCenterApp';

const todayISO = () => new Date().toISOString().split('T')[0];
const nowPL = () => new Date().toLocaleString('pl-PL');
const round2 = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const defaultData = {
  users: [
    {
      id: crypto.randomUUID(),
      username: 'klient',
      email: 'klient@demo.pl',
      password: 'demo123',
      role: 'client',
      active: true,
      walletBalance: 450,
      walletHistory: [
        { id: crypto.randomUUID(), type: 'topup', amount: 450, bonus: 0, code: '', source: 'start demo', at: '2026-04-05 11:10' }
      ],
      plan: {
        name: 'Standard',
        price: 599,
        status: 'Wygasający',
        endDate: '2026-04-30',
        nextPayment: '2026-04-28',
        paymentStatus: 'wezwanie do zapłaty wysłane'
      }
    },
    {
      id: crypto.randomUUID(),
      username: 'admin',
      email: 'admin@demo.pl',
      password: 'demo123',
      role: 'admin',
      active: true
    },
    {
      id: crypto.randomUUID(),
      username: 'superadmin',
      email: 'superadmin@demo.pl',
      password: 'demo123',
      role: 'superadmin',
      active: true,
      walletBalance: 0,
      walletHistory: []
    }
  ],
  currentUserId: null,
  contactMessages: [],
  faq: [
    { q: 'Czy trzeba mieć konto, aby złożyć zamówienie?', a: 'Tak, panel zamówień działa wyłącznie dla zalogowanych użytkowników.' },
    { q: 'Czy mogę przedłużyć plan z panelu?', a: 'Tak, plan można przedłużyć jednym kliknięciem z poziomu sekcji „Mój plan” lub automatycznie opłacić go z portfela.' },
    { q: 'Jak działa portfel klienta?', a: 'Klient może doładować portfel w panelu, a środki wykorzystać do opłacania lub przedłużania planu.' }
  ],
  packages: [
    { name: 'Basic', price: 299, active: true },
    { name: 'Standard', price: 599, active: true },
    { name: 'Premium', price: 1199, active: true }
  ],
  orders: [
    {
      id: 'TC-ORD-1001',
      userId: null,
      clientRef: 'TC-1042',
      packageName: 'Premium',
      projectName: 'Velocity Roleplay',
      needs: 'Potrzebujemy pełnej obsługi ogłoszeń, eventów i aktywizacji po aktualizacji sezonu.',
      extra: 'Preferowany start współpracy od przyszłego tygodnia.',
      status: 'w trakcie realizacji',
      paymentStatus: 'opłacone',
      internalNote: 'Kontakt przebiega sprawnie.'
    },
    {
      id: 'TC-ORD-1002',
      userId: null,
      clientRef: 'TC-1051',
      packageName: 'Standard',
      projectName: 'Nova Community',
      needs: 'Wsparcie komunikacji i dwa eventy miesięcznie.',
      extra: 'Klient czeka na kontakt organizacyjny.',
      status: 'oczekuje na kontakt',
      paymentStatus: 'oczekuje na płatność',
      internalNote: 'Brak pełnej wpłaty.'
    }
  ],
  forum: [
    { id: 1, title: 'Jak wygląda start współpracy?', category: 'Obsługa', replies: 3 },
    { id: 2, title: 'Pomysł na aktywizację kanału eventów', category: 'Community', replies: 5 }
  ],
  discountCodes: [
    { code: 'BONUS10', bonusPercent: 10, active: true, description: '10% więcej środków do portfela' },
    { code: 'TORNADO10', bonusPercent: 10, active: true, description: 'Bonus dla nowych klientów' }
  ],
  platformWallet: {
    balance: 1798,
    totalIncome: 1798,
    totalWithdrawn: 0,
    history: [
      { id: crypto.randomUUID(), type: 'income', amount: 599, note: 'Opłacenie planu Standard przez demo klienta', at: '2026-04-04 14:12' },
      { id: crypto.randomUUID(), type: 'income', amount: 1199, note: 'Opłacenie planu Premium — klient zewnętrzny', at: '2026-04-05 18:21' }
    ]
  },
  activityLogs: [
    { id: 1, actor: 'superadmin', action: 'Zmieniono status płatności klienta TC-1042', at: '2026-04-05 15:12' },
    { id: 2, actor: 'admin', action: 'Dodano notatkę do zamówienia TC-ORD-1002', at: '2026-04-06 09:44' }
  ]
};

function ensureUserDefaults(user) {
  user.active ??= true;
  if (user.role === 'client') {
    user.walletBalance = round2(user.walletBalance || 0);
    user.walletHistory = Array.isArray(user.walletHistory) ? user.walletHistory : [];
    user.plan = user.plan || { name: 'Brak aktywnego pakietu', price: 0, status: 'Nieaktywny', endDate: '-', nextPayment: '-', paymentStatus: 'brak' };
  }
  return user;
}

function migrateState(data) {
  const merged = structuredClone(data);
  merged.users = (merged.users || []).map(ensureUserDefaults);
  merged.contactMessages = Array.isArray(merged.contactMessages) ? merged.contactMessages : [];
  merged.faq = Array.isArray(merged.faq) ? merged.faq : structuredClone(defaultData.faq);
  merged.packages = Array.isArray(merged.packages) ? merged.packages : structuredClone(defaultData.packages);
  merged.orders = Array.isArray(merged.orders) ? merged.orders : [];
  merged.forum = Array.isArray(merged.forum) ? merged.forum : [];
  merged.discountCodes = Array.isArray(merged.discountCodes) && merged.discountCodes.length ? merged.discountCodes : structuredClone(defaultData.discountCodes);
  merged.activityLogs = Array.isArray(merged.activityLogs) ? merged.activityLogs : [];
  merged.platformWallet = merged.platformWallet || structuredClone(defaultData.platformWallet);
  merged.platformWallet.balance = round2(merged.platformWallet.balance || 0);
  merged.platformWallet.totalIncome = round2(merged.platformWallet.totalIncome || merged.platformWallet.balance || 0);
  merged.platformWallet.totalWithdrawn = round2(merged.platformWallet.totalWithdrawn || 0);
  merged.platformWallet.history = Array.isArray(merged.platformWallet.history) ? merged.platformWallet.history : [];
  return merged;
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return migrateState(structuredClone(defaultData));
  }
  try {
    return migrateState(JSON.parse(raw));
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return migrateState(structuredClone(defaultData));
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

const els = {
  authModal: document.getElementById('authModal'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  toast: document.getElementById('toast'),
  dashboardOverlay: document.getElementById('dashboardOverlay'),
  dashboardNav: document.getElementById('dashboardNav'),
  dashboardContent: document.getElementById('dashboardContent'),
  dashboardRoleTitle: document.getElementById('dashboardRoleTitle'),
  dashboardWelcome: document.getElementById('dashboardWelcome'),
  mobileMenu: document.getElementById('mobileMenu')
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 2800);
}

function getCurrentUser() {
  return state.users.find(u => u.id === state.currentUserId) || null;
}

function formatMoney(amount) {
  return `${round2(amount).toFixed(2)} zł`;
}

function maskEmail(email = '') {
  const [name, domain] = email.split('@');
  if (!name || !domain) return 'ukryto';
  return `${name.slice(0, 2)}***@${domain}`;
}

function formatDate(dateString) {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('pl-PL');
}

function openAuth(tab = 'login') {
  els.authModal.classList.remove('hidden');
  els.authModal.setAttribute('aria-hidden', 'false');
  switchAuthTab(tab);
}

function closeAuth() {
  els.authModal.classList.add('hidden');
  els.authModal.setAttribute('aria-hidden', 'true');
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-switch').forEach(btn => btn.classList.toggle('active', btn.dataset.authTab === tab));
  els.loginForm.classList.toggle('active', tab === 'login');
  els.registerForm.classList.toggle('active', tab === 'register');
}

function addActivityLog(actor, action) {
  state.activityLogs.unshift({ id: Date.now() + Math.random(), actor, action, at: nowPL() });
}

function addPlatformIncome(amount, note) {
  const value = round2(amount);
  state.platformWallet.balance = round2(state.platformWallet.balance + value);
  state.platformWallet.totalIncome = round2(state.platformWallet.totalIncome + value);
  state.platformWallet.history.unshift({ id: crypto.randomUUID(), type: 'income', amount: value, note, at: nowPL() });
}

function addClientWalletHistory(user, entry) {
  user.walletHistory = Array.isArray(user.walletHistory) ? user.walletHistory : [];
  user.walletHistory.unshift({ id: crypto.randomUUID(), at: nowPL(), ...entry });
}

function applyDiscountCode(codeRaw) {
  const code = codeRaw.toString().trim().toUpperCase();
  if (!code) return null;
  return state.discountCodes.find(item => item.code === code && item.active) || null;
}

function extendPlanUsingWallet(user) {
  if (!user.plan || !user.plan.price) {
    return { ok: false, message: 'Najpierw wybierz plan lub złóż zamówienie.' };
  }
  if (round2(user.walletBalance) < round2(user.plan.price)) {
    return { ok: false, message: 'Brak wystarczających środków w portfelu.' };
  }

  user.walletBalance = round2(user.walletBalance - user.plan.price);
  addClientWalletHistory(user, {
    type: 'plan_payment',
    amount: -round2(user.plan.price),
    bonus: 0,
    code: '',
    source: `Przedłużenie planu ${user.plan.name}`
  });

  addPlatformIncome(user.plan.price, `Przedłużenie planu ${user.plan.name} przez ${user.username}`);

  const endBase = user.plan.endDate && user.plan.endDate !== '-' ? new Date(user.plan.endDate) : new Date();
  const nextBase = user.plan.nextPayment && user.plan.nextPayment !== '-' ? new Date(user.plan.nextPayment) : new Date();
  const safeEnd = Number.isNaN(endBase.getTime()) ? new Date() : endBase;
  const safeNext = Number.isNaN(nextBase.getTime()) ? new Date() : nextBase;
  safeEnd.setMonth(safeEnd.getMonth() + 1);
  safeNext.setMonth(safeNext.getMonth() + 1);

  user.plan.status = 'Aktywny';
  user.plan.paymentStatus = 'opłacone';
  user.plan.endDate = safeEnd.toISOString().split('T')[0];
  user.plan.nextPayment = safeNext.toISOString().split('T')[0];

  addActivityLog(user.username, `Przedłużono plan ${user.plan.name} z portfela klienta`);
  saveState();
  return { ok: true, message: 'Plan został przedłużony z portfela.', section: 'overview' };
}

function handlePackageSelect(packageName) {
  const user = getCurrentUser();
  if (!user) {
    showToast('Aby wybrać pakiet, zaloguj się lub załóż konto.');
    openAuth('register');
    return;
  }
  openDashboard('orders', packageName);
}

function openDashboard(section = 'overview', selectedPackage = null) {
  const user = getCurrentUser();
  if (!user) {
    openAuth('login');
    return;
  }
  els.dashboardOverlay.classList.remove('hidden');
  renderDashboard(user, section, selectedPackage);
}

function closeDashboard() {
  els.dashboardOverlay.classList.add('hidden');
}

function renderDashboard(user, activeSection = 'overview', selectedPackage = null) {
  const titles = {
    client: 'Panel klienta',
    admin: 'Panel administratora',
    superadmin: 'Panel super admina'
  };
  els.dashboardRoleTitle.textContent = titles[user.role] || 'Panel';
  els.dashboardWelcome.textContent = `Witaj, ${user.username}. Twoja rola: ${user.role}.`;

  const navConfig = {
    client: [
      ['overview', 'Przegląd'],
      ['wallet', 'Portfel'],
      ['orders', 'Panel zamówień'],
      ['messages', 'Wiadomości'],
      ['forum', 'Forum / Community'],
      ['help', 'Pomoc / FAQ']
    ],
    admin: [
      ['overview', 'Przegląd'],
      ['orders', 'Zamówienia'],
      ['messages', 'Wiadomości'],
      ['notes', 'Notatki']
    ],
    superadmin: [
      ['overview', 'Dashboard'],
      ['admins', 'Administratorzy'],
      ['users', 'Użytkownicy'],
      ['orders', 'Zamówienia'],
      ['payments', 'Płatności i portfele'],
      ['packages', 'Pakiety'],
      ['content', 'FAQ / Formularze'],
      ['logs', 'Logi aktywności']
    ]
  };

  els.dashboardNav.innerHTML = navConfig[user.role]
    .map(([key, label]) => `<button class="dashboard-nav-btn ${key === activeSection ? 'active' : ''}" data-dashboard-section="${key}">${label}</button>`)
    .join('');

  els.dashboardContent.innerHTML = getDashboardMarkup(user, activeSection, selectedPackage);

  els.dashboardNav.querySelectorAll('[data-dashboard-section]').forEach(btn => {
    btn.addEventListener('click', () => renderDashboard(user, btn.dataset.dashboardSection));
  });

  bindDashboardActions(user);
}

function getDashboardMarkup(user, section, selectedPackage) {
  if (user.role === 'client') return clientDashboardMarkup(user, section, selectedPackage);
  if (user.role === 'admin') return adminDashboardMarkup(user, section);
  return superAdminDashboardMarkup(user, section);
}

function clientDashboardMarkup(user, section, selectedPackage) {
  const myOrders = state.orders.filter(o => o.userId === user.id);
  const plan = user.plan || { name: 'Brak aktywnego planu', price: 0, status: 'Nieaktywny', endDate: '-', nextPayment: '-', paymentStatus: 'brak' };
  const paymentAlert = ['zaległość płatnicza', 'wezwanie do zapłaty wysłane', 'oczekuje na płatność'].includes((plan.paymentStatus || '').toLowerCase());
  const codesMarkup = state.discountCodes.filter(code => code.active).map(code => `<div class="t-row"><span>${code.code}</span><span>+${code.bonusPercent}% środków</span><span>${code.description}</span></div>`).join('');
  const walletHistory = (user.walletHistory?.length ? user.walletHistory : [{ at: '—', source: 'Brak operacji', amount: 0, bonus: 0, code: '' }]).slice(0, 6);

  if (section === 'wallet') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <span class="eyebrow">Portfel klienta</span>
          <h3>${formatMoney(user.walletBalance || 0)}</h3>
          <p class="small">Doładuj środki i opłacaj nimi plan. Kod rabatowy daje 10% więcej pieniędzy na portfel.</p>
          <form id="walletTopupForm" class="dashboard-form">
            <label><span>Kwota doładowania</span><input name="amount" type="number" min="1" step="0.01" required /></label>
            <label><span>Kod rabatowy</span><input name="coupon" placeholder="np. BONUS10" /></label>
            <button type="submit" class="primary-btn">Doładuj portfel</button>
          </form>
          <div class="notice">Wersja demo: doładowanie jest symulowane i księgowane natychmiast.</div>
        </div>
        <div class="glass inner-card">
          <h3>Aktywne kody bonusowe</h3>
          <div class="simple-table cols-3">
            ${codesMarkup || '<div class="t-row"><span>Brak</span><span>—</span><span>—</span></div>'}
          </div>
        </div>
        <div class="glass inner-card span-2">
          <h3>Historia portfela</h3>
          <div class="simple-table cols-5">
            ${walletHistory.map(item => `<div class="t-row"><span>${item.at}</span><span>${item.source}</span><span>${item.code || '—'}</span><span>${item.bonus ? `+${item.bonus}%` : '—'}</span><span>${item.amount > 0 ? '+' : ''}${formatMoney(item.amount)}</span></div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  if (section === 'orders') {
    const pkgOptions = state.packages
      .filter(p => p.active)
      .map(p => `<option value="${p.name}" ${selectedPackage === p.name ? 'selected' : ''}>${p.name} — ${p.price} zł / miesiąc</option>`)
      .join('');

    return `
      <div class="dashboard-grid">
        <div class="glass inner-card">
          <h3>Panel zamówień</h3>
          <p class="small">Dostęp wyłącznie dla zarejestrowanych i zalogowanych użytkowników.</p>
          <form id="orderForm" class="dashboard-form">
            <label><span>Pakiet</span><select name="packageName" required>${pkgOptions}</select></label>
            <label><span>Nazwa serwera / projektu</span><input name="projectName" required /></label>
            <label><span>Opis potrzeb społeczności</span><textarea name="needs" rows="4" required></textarea></label>
            <label><span>Dodatkowe informacje</span><textarea name="extra" rows="3"></textarea></label>
            <button type="submit" class="primary-btn">Złóż zamówienie</button>
          </form>
        </div>

        <div class="dashboard-grid cols-2">
          <div class="glass inner-card">
            <h3>Status realizacji</h3>
            <div class="simple-table cols-4">
              ${(myOrders.length ? myOrders : [{ id: '—', packageName: 'Brak zamówień', status: '—', paymentStatus: '—' }]).map(order => `
                <div class="t-row">
                  <span>${order.id}</span>
                  <span>${order.packageName}</span>
                  <span>${order.status}</span>
                  <span>${order.paymentStatus}</span>
                </div>`).join('')}
            </div>
          </div>

          <div class="glass inner-card">
            <h3>Historia i płatności</h3>
            <div class="notice">Sprawdź status realizacji zamówień, aktywność planu, termin płatności oraz ewentualne wezwania do zapłaty.</div>
            <div class="status-list">
              <span>nowe</span>
              <span>w trakcie realizacji</span>
              <span>oczekuje na kontakt</span>
              <span>zakończone</span>
              <span>wstrzymane</span>
              <span>oczekuje na płatność</span>
              <span>zaległość płatnicza</span>
              <span>wezwanie do zapłaty wysłane</span>
            </div>
          </div>
        </div>
      </div>`;
  }

  if (section === 'messages') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <h3>Napisz do obsługi</h3>
          <form id="supportMessageForm" class="dashboard-form">
            <label><span>Temat</span><input name="subject" required /></label>
            <label><span>Wiadomość</span><textarea name="body" rows="5" required></textarea></label>
            <button type="submit" class="primary-btn">Wyślij wiadomość</button>
          </form>
        </div>
        <div class="glass inner-card">
          <h3>Pomocne informacje</h3>
          <p>Obsługa odpowiada na pytania o pakiety, płatności, portfel, wdrożenie i działania dla community.</p>
          <div class="notice">Szybki kontakt • wsparcie przed i po zakupie • pytania techniczne</div>
        </div>
      </div>`;
  }

  if (section === 'forum') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <h3>Forum / strefa społeczności</h3>
          <div class="simple-table cols-3">
            ${state.forum.map(post => `
              <div class="t-row">
                <span>${post.title}</span>
                <span>${post.category}</span>
                <span>${post.replies} odpowiedzi</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="glass inner-card">
          <h3>Dodaj temat</h3>
          <form id="forumForm" class="dashboard-form">
            <label><span>Tytuł tematu</span><input name="title" required /></label>
            <label><span>Kategoria</span><input name="category" required /></label>
            <button class="primary-btn" type="submit">Dodaj temat</button>
          </form>
        </div>
      </div>`;
  }

  if (section === 'help') {
    return `
      <div class="glass inner-card">
        <h3>Pomoc / FAQ</h3>
        <div class="dashboard-grid">
          ${state.faq.map(item => `<div class="notice"><strong>${item.q}</strong><br>${item.a}</div>`).join('')}
        </div>
      </div>`;
  }

  return `
    <div class="dashboard-grid cols-3">
      <div class="glass inner-card">
        <span class="eyebrow">Mój plan</span>
        <h3>${plan.name}</h3>
        ${paymentAlert ? `<div class="notice danger">Masz zaległą płatność lub aktywne wezwanie do zapłaty. Opłać usługę, aby plan pozostał aktywny.</div>` : `<div class="notice">Plan działa poprawnie i nie wymaga pilnej akcji.</div>`}
        <ul class="info-list">
          <li><span>Koszt miesięczny planu</span><strong>${plan.price} zł</strong></li>
          <li><span>Status planu</span><strong>${plan.status}</strong></li>
          <li><span>Data końca planu</span><strong>${formatDate(plan.endDate)}</strong></li>
          <li><span>Termin kolejnej płatności</span><strong>${formatDate(plan.nextPayment)}</strong></li>
        </ul>
        <button class="primary-btn" data-action="extend-plan">Przedłuż plan</button>
      </div>
      <div class="glass inner-card">
        <span class="eyebrow">Portfel</span>
        <h3>${formatMoney(user.walletBalance || 0)}</h3>
        <div class="notice">Doładuj portfel i opłacaj plan bezpośrednio z dashboardu.</div>
        <div class="mini-actions">
          <button class="ghost-btn" data-dashboard-link="wallet">Doładuj portfel</button>
          <button class="ghost-btn" data-action="extend-plan">Opłać plan z portfela</button>
        </div>
      </div>
      <div class="glass inner-card">
        <h3>Moje dane</h3>
        <ul class="info-list">
          <li><span>Login</span><strong>${user.username}</strong></li>
          <li><span>E-mail</span><strong>${user.email}</strong></li>
          <li><span>Rola</span><strong>klient</strong></li>
        </ul>
        <div class="mini-actions">
          <button class="ghost-btn" data-dashboard-link="orders">Przejdź do zamówień</button>
          <button class="ghost-btn" data-dashboard-link="help">Pomoc / FAQ</button>
        </div>
      </div>
      <div class="glass inner-card span-2">
        <h3>Aktywne zamówienia</h3>
        <div class="simple-table cols-4">
          ${(myOrders.length ? myOrders : [{ id: '-', packageName: 'Brak aktywnych', status: '—', paymentStatus: '—' }]).map(order => `
            <div class="t-row"><span>${order.id}</span><span>${order.packageName}</span><span>${order.status}</span><span>${order.paymentStatus}</span></div>`).join('')}
        </div>
      </div>
      <div class="glass inner-card">
        <h3>Ostatnie operacje portfela</h3>
        <div class="simple-table cols-3">
          ${walletHistory.slice(0, 3).map(item => `<div class="t-row"><span>${item.source}</span><span>${item.code || '—'}</span><span>${item.amount > 0 ? '+' : ''}${formatMoney(item.amount)}</span></div>`).join('')}
        </div>
      </div>
    </div>`;
}

function adminDashboardMarkup(user, section) {
  const visibleOrders = state.orders;
  if (section === 'messages') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <h3>Wiadomości klientów</h3>
          <div class="simple-table cols-4">
            ${(state.contactMessages.length ? state.contactMessages : [{ name: 'Brak', project: '—', subject: '—', email: '' }]).map(msg => `
              <div class="t-row">
                <span>${msg.name}</span>
                <span>${msg.project}</span>
                <span>${msg.subject}</span>
                <span>${msg.email ? 'email ukryty' : '—'}</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="glass inner-card">
          <h3>Odpowiedź do klienta</h3>
          <form class="dashboard-form" id="adminReplyForm">
            <label><span>Id klienta / zamówienia</span><input name="ref" required /></label>
            <label><span>Treść odpowiedzi</span><textarea name="reply" rows="5" required></textarea></label>
            <button class="primary-btn" type="submit">Wyślij odpowiedź</button>
          </form>
        </div>
      </div>`;
  }

  if (section === 'notes') {
    return `
      <div class="glass inner-card">
        <h3>Notatki wewnętrzne do zamówień</h3>
        <div class="simple-table cols-4">
          ${visibleOrders.map(order => `
            <div class="t-row">
              <span>${order.id}</span>
              <span>${order.projectName}</span>
              <span>${order.status}</span>
              <span>${order.internalNote || 'Brak notatki'}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  if (section === 'orders') {
    return `
      <div class="glass inner-card">
        <h3>Przegląd zamówień</h3>
        <p class="small">Administrator ma ograniczony dostęp: bez wglądu w adresy e-mail, portfele, płatności i pełne dane klientów.</p>
        <div class="simple-table cols-5">
          ${visibleOrders.map(order => `
            <div class="t-row">
              <span>${order.clientRef}</span>
              <span>email ukryty</span>
              <span>${order.projectName}</span>
              <span>${order.packageName}</span>
              <span>${order.status}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  return `
    <div class="dashboard-grid cols-3">
      <div class="glass inner-card">
        <h3>Zakres dostępu</h3>
        <div class="notice">Odpowiedzi dla klientów, podgląd zamówień i notatki wewnętrzne.</div>
      </div>
      <div class="glass inner-card">
        <h3>Ograniczenia</h3>
        <div class="notice danger">Brak dostępu do e-maili klientów, portfeli, cen, pakietów, płatności i zarządzania kontami.</div>
      </div>
      <div class="glass inner-card">
        <h3>Podgląd aktywności</h3>
        <div class="simple-table cols-3">
          ${state.activityLogs.slice(0, 2).map(log => `<div class="t-row"><span>${log.actor}</span><span>${log.action}</span><span>${log.at}</span></div>`).join('')}
        </div>
      </div>
    </div>`;
}

function superAdminDashboardMarkup(user, section) {
  const clientUsers = state.users.filter(u => u.role === 'client');

  if (section === 'admins') {
    const admins = state.users.filter(u => u.role === 'admin' || u.role === 'superadmin');
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <h3>Administratorzy</h3>
          <div class="simple-table cols-4">
            ${admins.map(admin => `<div class="t-row"><span>${admin.username}</span><span>${admin.email}</span><span>${admin.role}</span><span>${admin.active ? 'aktywne' : 'zablokowane'}</span></div>`).join('')}
          </div>
        </div>
        <div class="glass inner-card">
          <h3>Utwórz konto administratora</h3>
          <form class="dashboard-form" id="createAdminForm">
            <label><span>Login</span><input name="username" required /></label>
            <label><span>E-mail</span><input name="email" type="email" required /></label>
            <label><span>Hasło</span><input name="password" required /></label>
            <button class="primary-btn" type="submit">Dodaj administratora</button>
          </form>
        </div>
      </div>`;
  }

  if (section === 'users') {
    return `
      <div class="glass inner-card">
        <h3>Wszyscy użytkownicy</h3>
        <div class="simple-table cols-6">
          ${state.users.map(u => `<div class="t-row"><span>${u.username}</span><span>${u.email}</span><span>${u.role}</span><span>${u.active ? 'aktywne' : 'wyłączone'}</span><span>${u.plan?.name || 'brak planu'}</span><span>${u.role === 'client' ? formatMoney(u.walletBalance || 0) : '—'}</span></div>`).join('')}
        </div>
      </div>`;
  }

  if (section === 'orders') {
    return `
      <div class="glass inner-card">
        <h3>Zarządzanie wszystkimi zamówieniami</h3>
        <div class="simple-table cols-5">
          ${state.orders.map(order => `<div class="t-row"><span>${order.id}</span><span>${order.projectName}</span><span>${order.packageName}</span><span>${order.status}</span><span>${order.paymentStatus}</span></div>`).join('')}
        </div>
      </div>`;
  }

  if (section === 'payments') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <span class="eyebrow">Portfel super admina</span>
          <h3>${formatMoney(state.platformWallet.balance)}</h3>
          <ul class="info-list">
            <li><span>Łączny przychód</span><strong>${formatMoney(state.platformWallet.totalIncome)}</strong></li>
            <li><span>Łącznie wypłacono</span><strong>${formatMoney(state.platformWallet.totalWithdrawn)}</strong></li>
          </ul>
          <form id="withdrawForm" class="dashboard-form">
            <label><span>Kwota wypłaty</span><input name="amount" type="number" min="1" step="0.01" required /></label>
            <label><span>Opis</span><input name="note" placeholder="np. wypłata firmowa" required /></label>
            <button class="primary-btn" type="submit">Wypłać środki</button>
          </form>
        </div>
        <div class="glass inner-card">
          <h3>Doładuj portfel klienta</h3>
          <form id="walletAdminForm" class="dashboard-form">
            <label><span>Login klienta</span><input name="username" required /></label>
            <label><span>Kwota</span><input name="amount" type="number" min="1" step="0.01" required /></label>
            <label><span>Powód</span><input name="reason" placeholder="np. rekompensata / bonus" required /></label>
            <button class="primary-btn" type="submit">Dodaj środki klientowi</button>
          </form>
          <div class="notice">Super admin widzi stan każdego portfela i może ręcznie dopisywać środki.</div>
        </div>
        <div class="glass inner-card span-2">
          <h3>Statusy płatności i portfele klientów</h3>
          <div class="simple-table cols-5">
            ${clientUsers.map(u => `<div class="t-row"><span>${u.username}</span><span>${u.plan?.name || 'brak planu'}</span><span>${u.plan?.paymentStatus || 'brak'}</span><span>${formatMoney(u.walletBalance || 0)}</span><span>${formatDate(u.plan?.nextPayment || '-')}</span></div>`).join('')}
          </div>
        </div>
        <div class="glass inner-card">
          <h3>Akcje płatności</h3>
          <form id="paymentUpdateForm" class="dashboard-form">
            <label><span>Login klienta</span><input name="username" required /></label>
            <label><span>Nowy status</span>
              <select name="paymentStatus">
                <option>opłacone</option>
                <option>oczekuje na płatność</option>
                <option>zaległość płatnicza</option>
                <option>wezwanie do zapłaty wysłane</option>
              </select>
            </label>
            <button class="primary-btn" type="submit">Zapisz status</button>
          </form>
        </div>
        <div class="glass inner-card">
          <h3>Kody rabatowe</h3>
          <div class="simple-table cols-3">
            ${state.discountCodes.map(code => `<div class="t-row"><span>${code.code}</span><span>+${code.bonusPercent}% środków</span><span>${code.active ? 'aktywny' : 'wyłączony'}</span></div>`).join('')}
          </div>
          <form id="discountCodeForm" class="dashboard-form top-space">
            <label><span>Nowy kod</span><input name="code" required /></label>
            <label><span>Bonus %</span><input name="bonusPercent" type="number" min="1" max="100" value="10" required /></label>
            <button class="primary-btn" type="submit">Dodaj kod</button>
          </form>
        </div>
        <div class="glass inner-card span-2">
          <h3>Historia portfela firmowego</h3>
          <div class="simple-table cols-4">
            ${(state.platformWallet.history.length ? state.platformWallet.history : [{ at: '—', type: '—', amount: 0, note: 'Brak operacji' }]).slice(0, 8).map(item => `<div class="t-row"><span>${item.at}</span><span>${item.type}</span><span>${item.amount > 0 ? '+' : ''}${formatMoney(item.amount)}</span><span>${item.note}</span></div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  if (section === 'packages') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <h3>Pakiety</h3>
          <div class="simple-table cols-3">
            ${state.packages.map(p => `<div class="t-row"><span>${p.name}</span><span>${p.price} zł</span><span>${p.active ? 'aktywny' : 'ukryty'}</span></div>`).join('')}
          </div>
        </div>
        <div class="glass inner-card">
          <h3>Dodaj pakiet</h3>
          <form class="dashboard-form" id="packageForm">
            <label><span>Nazwa pakietu</span><input name="name" required /></label>
            <label><span>Cena miesięczna</span><input name="price" type="number" min="0" required /></label>
            <button class="primary-btn" type="submit">Dodaj pakiet</button>
          </form>
        </div>
      </div>`;
  }

  if (section === 'content') {
    return `
      <div class="dashboard-grid cols-2">
        <div class="glass inner-card">
          <h3>FAQ</h3>
          <div class="simple-table cols-3">
            ${state.faq.map(item => `<div class="t-row"><span>${item.q}</span><span>${item.a}</span><span>aktywny</span></div>`).join('')}
          </div>
        </div>
        <div class="glass inner-card">
          <h3>Formularze kontaktowe</h3>
          <div class="simple-table cols-4">
            ${(state.contactMessages.length ? state.contactMessages : [{ name: 'Brak wiadomości', email: '—', project: '—', subject: '—' }]).map(msg => `<div class="t-row"><span>${msg.name}</span><span>${msg.email}</span><span>${msg.project}</span><span>${msg.subject}</span></div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  if (section === 'logs') {
    return `
      <div class="glass inner-card">
        <h3>Logi aktywności administratorów</h3>
        <div class="simple-table cols-3">
          ${state.activityLogs.map(log => `<div class="t-row"><span>${log.actor}</span><span>${log.action}</span><span>${log.at}</span></div>`).join('')}
        </div>
      </div>`;
  }

  return `
    <div class="dashboard-grid cols-3">
      <div class="glass inner-card"><h3>Użytkownicy</h3><p>${state.users.length} kont w systemie</p></div>
      <div class="glass inner-card"><h3>Zamówienia</h3><p>${state.orders.length} pozycji do nadzoru</p></div>
      <div class="glass inner-card"><h3>Pakiety</h3><p>${state.packages.length} aktywne warianty oferty</p></div>
      <div class="glass inner-card"><h3>Portfel firmowy</h3><p>${formatMoney(state.platformWallet.balance)} dostępne do wypłaty.</p></div>
      <div class="glass inner-card"><h3>Portfele klientów</h3><p>${clientUsers.length} klientów z saldem widocznym dla super admina.</p></div>
      <div class="glass inner-card"><h3>Kody bonusowe</h3><p>${state.discountCodes.filter(code => code.active).length} aktywne kody z bonusem do doładowań.</p></div>
    </div>`;
}

function bindDashboardActions(user) {
  document.querySelectorAll('[data-dashboard-link]').forEach(btn => {
    btn.addEventListener('click', () => renderDashboard(user, btn.dataset.dashboardLink));
  });

  document.querySelectorAll('[data-action="extend-plan"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const result = extendPlanUsingWallet(user);
      if (!result.ok) {
        showToast(result.message);
        return;
      }
      renderDashboard(user, result.section || 'overview');
      showToast(result.message);
    });
  });

  const walletTopupForm = document.getElementById('walletTopupForm');
  if (walletTopupForm) {
    walletTopupForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(walletTopupForm);
      const amount = round2(Number(fd.get('amount')));
      if (!amount || amount <= 0) {
        showToast('Podaj poprawną kwotę doładowania.');
        return;
      }
      const discount = applyDiscountCode(fd.get('coupon'));
      const bonusPercent = discount?.bonusPercent || 0;
      const bonusAmount = round2(amount * (bonusPercent / 100));
      const finalAmount = round2(amount + bonusAmount);
      user.walletBalance = round2((user.walletBalance || 0) + finalAmount);
      addClientWalletHistory(user, {
        type: 'topup',
        amount: finalAmount,
        bonus: bonusPercent,
        code: discount?.code || '',
        source: bonusPercent ? `Doładowanie + bonus ${bonusPercent}%` : 'Doładowanie portfela'
      });
      addActivityLog(user.username, `Doładowano portfel kwotą ${formatMoney(finalAmount)}${discount ? ` z kodem ${discount.code}` : ''}`);
      saveState();
      walletTopupForm.reset();
      renderDashboard(user, 'wallet');
      showToast(discount ? `Portfel doładowany. Kod ${discount.code} dodał ${bonusPercent}% bonusu.` : 'Portfel został doładowany.');
    });
  }

  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(orderForm);
      const packageName = fd.get('packageName');
      const selectedPkg = state.packages.find(p => p.name === packageName);
      const newOrder = {
        id: `TC-ORD-${Math.floor(Math.random() * 9000 + 1000)}`,
        userId: user.id,
        clientRef: `TC-${Math.floor(Math.random() * 9000 + 1000)}`,
        packageName,
        projectName: fd.get('projectName'),
        needs: fd.get('needs'),
        extra: fd.get('extra'),
        status: 'nowe',
        paymentStatus: 'oczekuje na płatność',
        internalNote: ''
      };
      state.orders.unshift(newOrder);
      user.plan = {
        name: packageName,
        price: selectedPkg?.price || 0,
        status: 'Wymaga płatności',
        endDate: todayISO(),
        nextPayment: todayISO(),
        paymentStatus: 'oczekuje na płatność'
      };
      addActivityLog(user.username, `Utworzono zamówienie ${newOrder.id} dla pakietu ${packageName}`);
      saveState();
      renderDashboard(user, 'orders');
      showToast('Zamówienie zostało dodane.');
    });
  }

  const supportMessageForm = document.getElementById('supportMessageForm');
  if (supportMessageForm) {
    supportMessageForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(supportMessageForm);
      state.contactMessages.unshift({
        name: user.username,
        email: user.email,
        project: user.plan?.name || 'brak planu',
        subject: fd.get('subject'),
        message: fd.get('body')
      });
      addActivityLog(user.username, `Wysłano wiadomość do obsługi: ${fd.get('subject')}`);
      saveState();
      supportMessageForm.reset();
      showToast('Wiadomość została wysłana do obsługi.');
    });
  }

  const forumForm = document.getElementById('forumForm');
  if (forumForm) {
    forumForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(forumForm);
      state.forum.unshift({ id: Date.now(), title: fd.get('title'), category: fd.get('category'), replies: 0 });
      addActivityLog(user.username, `Dodano temat forum: ${fd.get('title')}`);
      saveState();
      renderDashboard(user, 'forum');
      showToast('Dodano nowy temat na forum.');
    });
  }

  const adminReplyForm = document.getElementById('adminReplyForm');
  if (adminReplyForm) {
    adminReplyForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(adminReplyForm);
      addActivityLog(user.username, `Odpowiedź do ${fd.get('ref')}`);
      saveState();
      adminReplyForm.reset();
      showToast('Odpowiedź została zapisana w wersji demo.');
    });
  }

  const createAdminForm = document.getElementById('createAdminForm');
  if (createAdminForm) {
    createAdminForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(createAdminForm);
      const username = fd.get('username').toString().trim();
      if (state.users.some(u => u.username === username)) {
        showToast('Taki login już istnieje.');
        return;
      }
      state.users.push({
        id: crypto.randomUUID(),
        username,
        email: fd.get('email').toString().trim(),
        password: fd.get('password').toString(),
        role: 'admin',
        active: true
      });
      addActivityLog(user.username, `Utworzono konto administratora ${username}`);
      saveState();
      renderDashboard(user, 'admins');
      showToast('Dodano nowego administratora.');
    });
  }

  const paymentUpdateForm = document.getElementById('paymentUpdateForm');
  if (paymentUpdateForm) {
    paymentUpdateForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(paymentUpdateForm);
      const client = state.users.find(u => u.username === fd.get('username') && u.role === 'client');
      if (!client) {
        showToast('Nie znaleziono klienta.');
        return;
      }
      client.plan = client.plan || { name: 'Brak', price: 0, status: 'Nieaktywny', endDate: '-', nextPayment: '-', paymentStatus: 'brak' };
      client.plan.paymentStatus = fd.get('paymentStatus').toString();
      addActivityLog(user.username, `Zmieniono status płatności klienta ${client.username}`);
      saveState();
      renderDashboard(user, 'payments');
      showToast('Zmieniono status płatności.');
    });
  }

  const walletAdminForm = document.getElementById('walletAdminForm');
  if (walletAdminForm) {
    walletAdminForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(walletAdminForm);
      const client = state.users.find(u => u.username === fd.get('username') && u.role === 'client');
      const amount = round2(Number(fd.get('amount')));
      if (!client) {
        showToast('Nie znaleziono klienta.');
        return;
      }
      if (!amount || amount <= 0) {
        showToast('Podaj poprawną kwotę.');
        return;
      }
      client.walletBalance = round2((client.walletBalance || 0) + amount);
      addClientWalletHistory(client, { type: 'admin_credit', amount, bonus: 0, code: '', source: `Zasilenie od super admina: ${fd.get('reason')}` });
      addActivityLog(user.username, `Dodano ${formatMoney(amount)} do portfela klienta ${client.username}`);
      saveState();
      walletAdminForm.reset();
      renderDashboard(user, 'payments');
      showToast('Środki zostały dopisane klientowi.');
    });
  }

  const withdrawForm = document.getElementById('withdrawForm');
  if (withdrawForm) {
    withdrawForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(withdrawForm);
      const amount = round2(Number(fd.get('amount')));
      const note = fd.get('note').toString().trim();
      if (!amount || amount <= 0) {
        showToast('Podaj poprawną kwotę wypłaty.');
        return;
      }
      if (state.platformWallet.balance < amount) {
        showToast('Brak wystarczających środków w portfelu firmowym.');
        return;
      }
      state.platformWallet.balance = round2(state.platformWallet.balance - amount);
      state.platformWallet.totalWithdrawn = round2(state.platformWallet.totalWithdrawn + amount);
      state.platformWallet.history.unshift({ id: crypto.randomUUID(), type: 'withdrawal', amount: -amount, note, at: nowPL() });
      addActivityLog(user.username, `Wypłacono ${formatMoney(amount)} z portfela firmowego`);
      saveState();
      withdrawForm.reset();
      renderDashboard(user, 'payments');
      showToast('Środki zostały wypłacone z portfela firmowego.');
    });
  }

  const discountCodeForm = document.getElementById('discountCodeForm');
  if (discountCodeForm) {
    discountCodeForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(discountCodeForm);
      const code = fd.get('code').toString().trim().toUpperCase();
      const bonusPercent = Number(fd.get('bonusPercent'));
      if (state.discountCodes.some(item => item.code === code)) {
        showToast('Taki kod już istnieje.');
        return;
      }
      state.discountCodes.unshift({ code, bonusPercent, active: true, description: `Kod dodany przez super admina` });
      addActivityLog(user.username, `Dodano kod bonusowy ${code} (+${bonusPercent}%)`);
      saveState();
      discountCodeForm.reset();
      renderDashboard(user, 'payments');
      showToast('Dodano nowy kod bonusowy.');
    });
  }

  const packageForm = document.getElementById('packageForm');
  if (packageForm) {
    packageForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(packageForm);
      state.packages.push({ name: fd.get('name').toString().trim(), price: Number(fd.get('price')), active: true });
      addActivityLog(user.username, `Dodano nowy pakiet ${fd.get('name')}`);
      saveState();
      renderDashboard(user, 'packages');
      showToast('Dodano pakiet.');
    });
  }
}

function handleLogin(e) {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const username = fd.get('username').toString().trim();
  const password = fd.get('password').toString();
  const user = state.users.find(u => u.username === username && u.password === password && u.active !== false);
  if (!user) {
    showToast('Nieprawidłowy login lub hasło.');
    return;
  }
  state.currentUserId = user.id;
  saveState();
  closeAuth();
  openDashboard('overview');
  showToast(`Zalogowano jako ${user.username}.`);
}

function handleRegister(e) {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const username = fd.get('username').toString().trim();
  const email = fd.get('email').toString().trim();
  const password = fd.get('password').toString();
  if (state.users.some(u => u.username === username)) {
    showToast('Ta nazwa użytkownika jest już zajęta.');
    return;
  }
  const user = ensureUserDefaults({
    id: crypto.randomUUID(),
    username,
    email,
    password,
    role: 'client',
    active: true,
    walletBalance: 0,
    walletHistory: [],
    plan: { name: 'Brak aktywnego pakietu', price: 0, status: 'Nieaktywny', endDate: '-', nextPayment: '-', paymentStatus: 'brak' }
  });
  state.users.push(user);
  state.currentUserId = user.id;
  addActivityLog(user.username, 'Utworzono nowe konto klienta');
  saveState();
  e.currentTarget.reset();
  closeAuth();
  openDashboard('overview');
  showToast('Konto zostało utworzone.');
}

function handleContactForm(e) {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  state.contactMessages.unshift({
    name: fd.get('name').toString(),
    email: fd.get('email').toString(),
    project: fd.get('project').toString(),
    subject: fd.get('subject').toString(),
    message: fd.get('message').toString()
  });
  saveState();
  e.currentTarget.reset();
  showToast('Wiadomość została wysłana.');
}

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.toggle('active', panel.id === `tab-${btn.dataset.tab}`));
    });
  });
}

function initApp() {
  initTabs();

  document.querySelectorAll('[data-open-auth]').forEach(btn => btn.addEventListener('click', () => openAuth(btn.dataset.openAuth)));
  document.querySelectorAll('[data-close-auth]').forEach(btn => btn.addEventListener('click', closeAuth));
  document.querySelectorAll('[data-close-dashboard]').forEach(btn => btn.addEventListener('click', closeDashboard));
  document.querySelectorAll('.package-select').forEach(btn => btn.addEventListener('click', () => handlePackageSelect(btn.dataset.package)));
  document.querySelectorAll('.auth-switch').forEach(btn => btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab)));

  els.loginForm.addEventListener('submit', handleLogin);
  els.registerForm.addEventListener('submit', handleRegister);
  document.getElementById('contactForm').addEventListener('submit', handleContactForm);
  document.getElementById('logoutBtn').addEventListener('click', () => {
    state.currentUserId = null;
    saveState();
    closeDashboard();
    showToast('Wylogowano.');
  });

  document.getElementById('menuToggle').addEventListener('click', () => {
    els.mobileMenu.classList.toggle('hidden');
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => els.mobileMenu.classList.add('hidden'));
  });

  const selects = document.createElement('style');
  selects.textContent = `select{width:100%;border-radius:16px;border:1px solid rgba(255,255,255,.8);background:rgba(255,255,255,.74);padding:14px 16px;color:var(--text);outline:none}`;
  document.head.appendChild(selects);

  saveState();

  const currentUser = getCurrentUser();
  if (currentUser) renderDashboard(currentUser, 'overview');
}

initApp();
