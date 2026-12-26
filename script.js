/* ===================================
     script.js — cleaned & style50-formatted
     - consistent 2-space indentation
     - guard clauses for DOM access
     - concise, readable blocks
=================================== */

'use strict';

/* -----------------------------------
     LANGUAGE (English is in the HTML, French is in fr.js)
----------------------------------- */
const I18N_ATTRIBUTES = { i18nAlt: 'alt', i18nPlaceholder: 'placeholder', i18nAria: 'aria-label' };
const translatable = [];

// Remember the English text of every translatable element, so we can switch back.
document.querySelectorAll('[data-i18n]').forEach(el => {
    translatable.push({ key: el.dataset.i18n, english: el.innerHTML, set: v => { el.innerHTML = v; } });
});
Object.entries(I18N_ATTRIBUTES).forEach(([dataName, attribute]) => {
    const selector = `[data-${dataName.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]`;
    document.querySelectorAll(selector).forEach(el => {
        translatable.push({
            key: el.dataset[dataName],
            english: el.getAttribute(attribute),
            set: v => el.setAttribute(attribute, v)
        });
    });
});

const isHome = location.pathname === '/' || location.pathname === '/index.html';
if (isHome) translatable.push({ key: 'page.title', english: document.title, set: v => { document.title = v; } });

const currentLang = () => document.documentElement.lang;

function applyLanguage(lang) {
    document.documentElement.lang = lang;
    translatable.forEach(item => {
        item.set(lang === 'fr' && FR[item.key] ? FR[item.key] : item.english);
    });
    document.querySelectorAll('.post-meta time').forEach(el => {
        el.textContent = new Date(el.dateTime + 'T00:00:00Z').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB',
            { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    });
    document.querySelectorAll('[data-set-lang]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
    });
}

document.querySelectorAll('[data-set-lang]').forEach(button => {
    button.addEventListener('click', () => {
        const lang = button.dataset.setLang;
        if (lang === currentLang()) return;
        try { localStorage.setItem('lang', lang); } catch (e) { /* private mode: not remembered */ }

        // A post with a translation: open the other version instead.
        const translatedPost = document.body.dataset.altUrl;
        if (translatedPost) {
            location.href = translatedPost;
            return;
        }
        applyLanguage(lang);
        restartTyping();
    });
});

applyLanguage(currentLang());


/* -----------------------------------
     LOADER
----------------------------------- */
window.addEventListener('load', () => {
    const loader = document.querySelector('.loader');
    if (!loader) return;
    loader.style.opacity = '0';
    loader.style.visibility = 'hidden';
});


/* -----------------------------------
     TYPING EFFECT
----------------------------------- */
const titlesByLang = {
    en: ['Computer Science Student', 'Aspiring Data Scientist', 'Software Engineering Enthusiast'],
    fr: ['Étudiant en informatique', 'Futur data scientist', 'Passionné de génie logiciel']
};

let titleIndex = 0;
let charIndex = 0;
let deleting = false;
let typingTimer;
const typingElement = document.getElementById('typing');

function typeEffect() {
    if (!typingElement) return;
    const titles = titlesByLang[currentLang()];
    const currentTitle = titles[titleIndex];

    if (!deleting) {
        typingElement.textContent = currentTitle.substring(0, charIndex + 1);
        charIndex++;

        if (charIndex === currentTitle.length) {
            deleting = true;
            typingTimer = setTimeout(typeEffect, 1500);
            return;
        }
    } else {
        typingElement.textContent = currentTitle.substring(0, charIndex - 1);
        charIndex--;

        if (charIndex === 0) {
            deleting = false;
            titleIndex++;
            if (titleIndex >= titles.length) titleIndex = 0;
        }
    }

    typingTimer = setTimeout(typeEffect, deleting ? 70 : 120);
}

function restartTyping() {
    clearTimeout(typingTimer);
    titleIndex = 0;
    charIndex = 0;
    deleting = false;
    typeEffect();
}

typeEffect();


/* -----------------------------------
     PORTFOLIO FILTER
----------------------------------- */
const filterButtons = document.querySelectorAll('.portfolio-filter button');
const portfolioCards = document.querySelectorAll('.portfolio-card');

if (filterButtons.length && portfolioCards.length) {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filter = button.dataset.filter || 'all';

            portfolioCards.forEach(card => {
                const category = card.dataset.category || '';

                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    requestAnimationFrame(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    });
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(.8)';
                    setTimeout(() => { card.style.display = 'none'; }, 300);
                }
            });
        });
    });
}


/* -----------------------------------
     SCROLL PROGRESS BAR
----------------------------------- */
window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop;
    const scrollHeight = doc.scrollHeight - doc.clientHeight;
    const progress = (scrollTop / scrollHeight) * 100 || 0;
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) progressBar.style.width = `${progress}%`;
}, { passive: true });


/* -----------------------------------
     BACK TO TOP BUTTON
----------------------------------- */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
    if (!backToTop) return;
    if (window.scrollY > 500) backToTop.classList.add('show');
    else backToTop.classList.remove('show');
}, { passive: true });

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


/* -----------------------------------
     SCROLL REVEAL
----------------------------------- */
const hiddenElements = document.querySelectorAll('.stat-card, .info-card, .project-card');

hiddenElements.forEach(el => el.classList.add('hidden'));

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('show');
    });
}, { threshold: 0.15 });

hiddenElements.forEach(el => observer.observe(el));


/* -----------------------------------
     CONTACT FORM VALIDATION
----------------------------------- */
const form = document.querySelector('.contact-form');

if (form) {
    form.addEventListener('submit', (e) => {
        const inputs = form.querySelectorAll('input, textarea');
        let valid = true;

        inputs.forEach(input => {
            if (input.value.trim() === '') {
                input.style.border = '1px solid red';
                valid = false;
            } else {
                input.style.border = '1px solid #d4b08c';
            }
        });

        // Valid: the form's mailto action opens the visitor's email app
        if (!valid) {
            e.preventDefault();
            alert(currentLang() === 'fr' ? 'Merci de remplir tous les champs.' : 'Please fill all fields.');
        }
    });
}


/* -----------------------------------
     SMOOTH NAVBAR HIGHLIGHT
----------------------------------- */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a, .tabbar a');

function highlightNav() {
    if (!sections.length) return;   // blog pages: the Blog link is already marked
    let current = 'home';

    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 150) current = section.id;
    });

    navItems.forEach(link => {
        // data-sections: one link can stand for several sections (phone tab bar)
        const covers = link.dataset.sections
            ? link.dataset.sections.split(' ').includes(current)
            : link.getAttribute('href').endsWith(`#${current}`);
        link.classList.toggle('active', covers);
    });
}

window.addEventListener('scroll', highlightNav, { passive: true });
highlightNav();


/* -----------------------------------
     OPTIONAL FLOAT EFFECT
----------------------------------- */
const profile = document.querySelector('.profile-container');
if (profile) profile.classList.add('float');
