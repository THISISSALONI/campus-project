/*
  OUR CAMPUS — interactions
  This is a front-end project demo. It does not use a server or save student accounts.
  Try changing the arrays and functions below as you learn JavaScript.
*/

const viewNames = {
  overview: 'Overview',
  buildings: 'Campus Buildings',
  academics: 'Academics',
  dignitaries: 'Dignitaries',
  support: 'Student Support',
  sports: 'Sports',
  hostel: 'Hostel',
  map: 'Campus Map'
};

const views = [...document.querySelectorAll('.view')];
const navButtons = [...document.querySelectorAll('.nav-link')];
const sidebar = document.getElementById('sidebar');
const currentSection = document.getElementById('currentSection');
const toast = document.getElementById('toast');
let toastTimer;

// Show one section without navigating to a different HTML page.
function showView(name, scrollTarget) {
  if (!viewNames[name]) name = 'overview';

  views.forEach(view => view.classList.toggle('active', view.id === name));
  navButtons.forEach(button => {
    const selected = button.dataset.view === name;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  currentSection.textContent = viewNames[name];
  sidebar.classList.remove('open');
  document.getElementById('mobileMenu').setAttribute('aria-expanded', 'false');
  document.getElementById('searchResults').classList.remove('open');
  history.replaceState(null, '', `#${name}`);

  // A quick-link can point to a detail inside its section, still on this page.
  requestAnimationFrame(() => {
    if (scrollTarget) {
      const target = document.getElementById(scrollTarget);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

function followLink(element) {
  const name = element.dataset.view;
  const target = element.dataset.scroll || '';
  if (name) {
    showView(name, target);
    const destination = element.dataset.destination;
    if (destination) {
      const mapSelect = document.getElementById('mapTo');
      mapSelect.value = destination;
      updateMap(destination);
    }
  } else if (target) {
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

document.addEventListener('click', event => {
  const control = event.target.closest('[data-view], [data-scroll]');
  if (control) {
    if (control.matches('.brand')) event.preventDefault();
    followLink(control);
  }
});

// If a section name is in the URL hash, open that section when the site loads.
const firstView = location.hash.slice(1);
showView(viewNames[firstView] ? firstView : 'overview');

// Small-screen sidebar toggle.
document.getElementById('mobileMenu').addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('open');
  document.getElementById('mobileMenu').setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', event => {
  if (window.innerWidth <= 620 && sidebar.classList.contains('open') &&
      !event.target.closest('.sidebar') && !event.target.closest('#mobileMenu')) {
    sidebar.classList.remove('open');
    document.getElementById('mobileMenu').setAttribute('aria-expanded', 'false');
  }
});

// Search through the text and keywords on every section, then open the matching section.
const searchInput = document.getElementById('siteSearch');
const searchResults = document.getElementById('searchResults');
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
function runSearch() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    searchResults.innerHTML = '';
    searchResults.classList.remove('open');
    return;
  }

  const cards = [...document.querySelectorAll('.searchable')];
  const matches = cards.filter(card =>
    `${card.dataset.search || ''} ${card.innerText}`.toLowerCase().includes(query)
  ).slice(0, 7);

  if (!matches.length) {
    searchResults.innerHTML = '<div class="search-result"><strong>No match found</strong><small>Try “hostel”, “scholarship”, “library” or “sports”.</small></div>';
  } else {
    searchResults.innerHTML = matches.map(card => {
      const section = card.closest('.view')?.id || 'overview';
      const heading = card.querySelector('h3')?.innerText || card.querySelector('h2')?.innerText || 'Campus information';
      const preview = card.innerText.replace(/\s+/g, ' ').slice(0, 100);
      return `<button class="search-result" data-search-view="${section}"><strong>${escapeHtml(heading)}</strong><small>${escapeHtml(preview)}</small></button>`;
    }).join('');
  }
  searchResults.classList.add('open');
  searchResults.querySelectorAll('[data-search-view]').forEach(result => {
    result.addEventListener('click', () => {
      showView(result.dataset.searchView);
      searchInput.value = '';
    });
  });
}
searchInput.addEventListener('input', runSearch);
searchInput.addEventListener('keydown', event => {
  if (event.key === 'Escape') searchResults.classList.remove('open');
  if (event.key === 'Enter') searchResults.querySelector('[data-search-view]')?.click();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.search-wrap') && !event.target.closest('.search-results')) {
    searchResults.classList.remove('open');
  }
});
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    searchInput.focus();
  }
});

// Building directory in exact display order.
// Note: Entry 05 (Central Library) can be replaced with Admin Block later.
const campusBuildings = [
  {
    number: '01',
    featured: true,
    category: 'learning',
    categoryLabel: 'LEARNING · ENGINEERING',
    name: 'IPS College of Technology & Management',
    summary: 'Engineering block (est. 2007) housing CSE, IT, ECE, EE, Mechanical, Civil, Applied Sciences, a 1,000 sqm Central Workshop, Language Lab, and ~300 networked PCs.',
    zone: 'Engineering Wing',
    highlights: 'Central Workshop & Labs',
    timings: '9:00 AM – 4:30 PM',
    image: 'images/buildings/01-engineering.jpg',
    fallbackClass: 'art-class',
    isPlaceholder: false,
    mapDestination: 'IPS College of Technology & Management',
    keywords: 'engineering ips ctm technology management cse it ece ee mechanical civil workshop labs'
  },
  {
    number: '02',
    category: 'learning',
    categoryLabel: 'LEARNING · EDUCATION',
    name: 'College of Education & IPS Block',
    summary: 'Founded in July 2005 for B.Ed., M.Ed., Ph.D. research, BCA, Commerce & Science, featuring Science & Math, Psychology, and Ed-Tech labs plus a 60-seat library.',
    zone: 'IPS Academic Block',
    highlights: 'Ed-Tech & Psychology Labs',
    timings: '9:00 AM – 4:00 PM',
    image: 'images/buildings/02-education.jpg',
    fallbackClass: 'art-class',
    isPlaceholder: false,
    mapDestination: 'College of Education & IPS Block',
    keywords: 'education ips block bed med bca commerce science psychology lab'
  },
  {
    number: '03',
    category: 'learning',
    categoryLabel: 'LEARNING · PHARMACY',
    name: 'IPS College of Pharmacy',
    summary: 'Offers D.Pharm, B.Pharm & M.Pharm with 15+ labs, Central Instrumentation Lab, Pilot Scale-up Plant, 100-seat AC Conference Hall, Health Center, and Medicinal Garden.',
    zone: 'Pharmacy Wing',
    highlights: '15+ Labs & Medicinal Garden',
    timings: '9:00 AM – 4:30 PM',
    image: 'images/buildings/03-pharmacy.jpg',
    fallbackClass: 'art-admin',
    isPlaceholder: false,
    mapDestination: 'IPS College of Pharmacy',
    keywords: 'pharmacy dpharm bpharm mpharm medicinal garden instrumentation lab health center'
  },
  {
    number: '04',
    category: 'learning',
    categoryLabel: 'LEARNING · MANAGEMENT',
    name: 'Department of Management (MBA)',
    summary: 'Dedicated Management building inaugurated in 2009 with 5 lecture halls (60 seats each), air-cooled faculty chambers, conference room, computer lab, and 600+ title library.',
    zone: 'Management Wing',
    highlights: '5 Lecture Halls & Conf. Room',
    timings: '9:00 AM – 4:30 PM',
    image: 'images/buildings/04-mba.jpg',
    fallbackClass: 'art-admin',
    isPlaceholder: true,
    mapDestination: 'Department of Management (MBA)',
    keywords: 'mba management business studies lecture halls conference room'
  },
  // Replace this entry with Admin Block later when needed.
  {
    number: '05',
    category: 'learning',
    categoryLabel: 'LEARNING · LIBRARY',
    name: 'Central Library (IPS-CTM)',
    summary: 'Air-cooled, CCTV-monitored library automated with LibSys v7 and DELNET, housing 25,091+ textbooks, 56 print & 125+ online journals, and a quiet reading hall.',
    zone: 'Central Academic Wing',
    highlights: '25,091+ Books & DELNET',
    timings: '9:30 AM – 4:00 PM',
    image: 'images/buildings/05-central-library.jpg',
    fallbackClass: 'art-library',
    isPlaceholder: false,
    mapDestination: 'Central Library (IPS-CTM)',
    keywords: 'central library books journals delnet libsys reading study room'
  },
  {
    number: '06',
    category: 'life',
    categoryLabel: 'CAMPUS LIFE · SPORTS',
    name: 'Indoor Stadium & Sports Complex',
    summary: 'International-standard complex with wooden badminton & basketball courts, 10m shooting range, 2-floor Multi-Gym, swimming pool, sauna/steam/jacuzzi, and outdoor grounds.',
    zone: 'Sports Zone',
    highlights: 'Indoor Courts, Pool & Gym',
    timings: 'Morning & Evening',
    image: 'images/buildings/06-sports.jpg',
    fallbackClass: 'art-hub',
    isPlaceholder: false,
    mapDestination: 'Indoor Stadium & Sports Complex',
    keywords: 'sports complex indoor stadium badminton basketball shooting gym swimming pool'
  },
  {
    number: '07',
    category: 'services',
    categoryLabel: 'STUDENT SERVICES · HOSTEL',
    name: 'Boys Hostel',
    summary: 'On-campus 3-storied, centrally air-cooled residential block (180-bed capacity) with furnished rooms, Wi-Fi, modular kitchen, recreation room, power backup, and 24/7 security.',
    zone: 'Residential Zone',
    highlights: '180 Beds · Wi-Fi & 24/7 Power',
    timings: '24/7 Residential',
    image: '',
    fallbackClass: 'art-health',
    isPlaceholder: false,
    icon: '⌂',
    mapDestination: 'Boys Hostel',
    keywords: 'boys hostel accommodation rooms warden rahul khanna 7989271914 wifi electricity residential'
  },
  {
    number: '08',
    category: 'life',
    categoryLabel: 'CAMPUS LIFE · DINING',
    name: 'Campus Cafeteria',
    summary: 'Hygienic, spacious, and well-ventilated campus cafeteria serving freshly prepared snacks and meals, conveniently located near the on-campus SBI ATM.',
    zone: 'Central Courtyard',
    highlights: 'In-House Dining & SBI ATM',
    timings: 'Campus Hours',
    image: 'images/buildings/08-cafeteria.jpg',
    fallbackClass: 'art-cafe',
    isPlaceholder: false,
    mapDestination: 'Campus Cafeteria',
    keywords: 'cafeteria canteen food snacks dining tea coffee atm'
  }
];

function renderBuildings() {
  const container = document.getElementById('building-list');
  if (!container) return;

  container.innerHTML = campusBuildings.map((b, index) => `
    <article class="place-card searchable${b.featured ? ' place-card--featured' : ''}"
      data-category="${b.category}"
      data-search="${escapeHtml(b.keywords)}">
      <div class="place-art ${b.fallbackClass}">
        <span>${b.number}</span>
        ${b.image
          ? `<img src="${b.image}" alt="${escapeHtml(b.name)}" loading="lazy" onerror="this.style.display='none'">`
          : `<div class="place-art-icon" aria-hidden="true">${b.icon || '⌖'}</div>`}
        ${b.isPlaceholder ? '<div class="place-badge-note">Placeholder pic</div>' : ''}
      </div>
      <div class="place-body">
        <span class="place-label">${escapeHtml(b.categoryLabel)}</span>
        <h3>${escapeHtml(b.name)}</h3>
        <p>${escapeHtml(b.summary)}</p>
        <div class="place-facts">
          <span>${escapeHtml(b.highlights)}</span>
          <span>${escapeHtml(b.timings)}</span>
        </div>
        <div class="place-meta">
          <span>⌖ ${escapeHtml(b.zone)}</span>
          <div class="place-meta-actions">
            <button type="button" class="place-details-btn" data-building-index="${index}">Details →</button>
            <button type="button" data-view="map" data-destination="${escapeHtml(b.mapDestination)}">Map ↗</button>
          </div>
        </div>
      </div>
    </article>
  `).join('');
}

renderBuildings();

const buildingModal = document.getElementById('buildingModal');
function openBuildingModal(index) {
  const b = campusBuildings[index];
  if (!b || !buildingModal) return;

  const modalImg = document.getElementById('modalImg');
  const photoWrap = modalImg?.closest('.modal-photo-wrap');
  if (b.image) {
    modalImg.style.display = 'block';
    modalImg.src = b.image;
    modalImg.alt = b.name;
    if (photoWrap) photoWrap.className = 'modal-photo-wrap';
  } else {
    modalImg.style.display = 'none';
    modalImg.removeAttribute('src');
    if (photoWrap) photoWrap.className = `modal-photo-wrap ${b.fallbackClass}`;
  }
  document.getElementById('modalNumber').textContent = `Building ${b.number}${b.isPlaceholder ? ' · Placeholder image' : ''}`;
  document.getElementById('modalCategory').textContent = b.categoryLabel;
  document.getElementById('modalTitle').textContent = b.name;
  document.getElementById('modalSummary').textContent = b.summary;
  document.getElementById('modalZone').textContent = `⌖ ${b.zone}`;
  document.getElementById('modalMapBtn').dataset.destination = b.mapDestination;
  document.getElementById('modalFacts').innerHTML = `
    <div><strong>Highlights</strong>${escapeHtml(b.highlights)}</div>
    <div><strong>Timings</strong>${escapeHtml(b.timings)}</div>
    <div><strong>Campus Zone</strong>${escapeHtml(b.zone)}</div>
    <div><strong>Category</strong>${escapeHtml(b.categoryLabel)}</div>
  `;
  buildingModal.classList.add('open');
  buildingModal.setAttribute('aria-hidden', 'false');
}

function closeBuildingModal() {
  if (!buildingModal) return;
  buildingModal.classList.remove('open');
  buildingModal.setAttribute('aria-hidden', 'true');
}

document.getElementById('building-list')?.addEventListener('click', event => {
  if (event.target.closest('[data-view], [data-scroll]')) return;
  const card = event.target.closest('.place-card');
  const btn = card?.querySelector('.place-details-btn');
  if (btn) {
    openBuildingModal(Number(btn.dataset.buildingIndex));
  }
});

document.getElementById('closeBuildingModal')?.addEventListener('click', closeBuildingModal);
document.getElementById('modalMapBtn')?.addEventListener('click', closeBuildingModal);
buildingModal?.addEventListener('click', event => {
  if (event.target === buildingModal) closeBuildingModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (buildingModal?.classList.contains('open')) closeBuildingModal();
    if (courseModal?.classList.contains('open')) closeCourseModal();
    if (dignitaryModal?.classList.contains('open')) closeDignitaryModal();
    if (sportModal?.classList.contains('open')) closeModal(sportModal);
    if (coachModal?.classList.contains('open')) closeModal(coachModal);
  }
});

// Verified admission contacts from ipsgwalior.org (Contactus.php & PrincipalDesk pages).
const commonAdmissionEmails = ['admissionips@yahoo.com', 'info@ipsgwalior.org'];
const commonCampusPhones = ['7247551411', '9285022400', '9285032400'];

function getCourseContact(course) {
  if (course.stream === 'engineering') {
    return {
      helplineLabel: 'Engineering Counseling Cell',
      helplines: ['7247551411', '8718805030'],
      faculty: 'Dr. Anurag Garg (Principal, IPSCTM)'
    };
  }
  if (course.stream === 'pharmacy') {
    return {
      helplineLabel: 'Pharmacy Counseling Cell',
      helplines: ['9329467739'],
      faculty: 'Dr. Sandeep Jain (Principal, IPS College of Pharmacy)'
    };
  }
  if (course.title.includes('M.B.A.')) {
    return {
      helplineLabel: 'MBA Counseling Cell',
      helplines: ['7247551411'],
      faculty: 'Dr. Anurag Garg (Principal, IPSCTM)'
    };
  }
  if (course.title.includes('PGDCA')) {
    return {
      helplineLabel: 'Campus Admission Helpline',
      helplines: commonCampusPhones,
      faculty: 'Dr. Rama Tyagi (Principal, IPS – College of Education)'
    };
  }
  return {
    helplineLabel: 'IPS Counseling Cell',
    helplines: ['9826735558'],
    faculty: 'Dr. Rama Tyagi (Principal, IPS – College of Education)'
  };
}

// Verified academic programs with full intake tables from ipsgwalior.org (no fees shown).
const academicCourses = [
  {
    stream: 'engineering',
    streamLabel: 'ENGINEERING',
    level: 'UG',
    levelClass: '',
    duration: '4 Years',
    title: 'Bachelor of Technology (B.Tech.)',
    college: 'IPS College of Technology & Management',
    affiliation: 'AICTE / DTE M.P. / RGPV (IPS-CTM)',
    totalIntake: '330 seats total',
    highlights: ['CSE · 120', 'ME · 60', 'EE · 60', 'CE · 60', 'ECE · 30'],
    branches: [
      { name: 'Computer Science & Engineering', seats: '120 seats' },
      { name: 'Mechanical Engineering', seats: '60 seats' },
      { name: 'Electrical Engineering', seats: '60 seats' },
      { name: 'Civil Engineering', seats: '60 seats' },
      { name: 'Electronics & Communication Engineering', seats: '30 seats' }
    ],
    eligibility: 'As per AICTE / DTE M.P. admission norms (APH 20-21 guidelines linked on ipsgwalior.org).',
    keywords: 'btech be engineering cse mechanical electrical civil ece electronics computer science'
  },
  {
    stream: 'engineering',
    streamLabel: 'ENGINEERING',
    level: 'PG',
    levelClass: 'course-level--pg',
    duration: '2 Years (4 Semesters)',
    title: 'Master of Technology (M.Tech.)',
    college: 'IPS College of Technology & Management',
    affiliation: 'Affiliated to RGPV · Approved by AICTE',
    totalIntake: '36 seats total',
    highlights: ['Machine Design · 18', 'Construction Tech. & Mgmt. · 18'],
    branches: [
      { name: 'Mechanical Engg. — Machine Design', seats: '18 seats' },
      { name: 'Civil Engg. — Construction Tech. & Mgmt.', seats: '18 seats' }
    ],
    eligibility: 'As per AICTE / DTE M.P. admission norms (APH 20-21 guidelines linked on ipsgwalior.org).',
    keywords: 'mtech me engineering postgraduate machine design construction civil mechanical'
  },
  {
    stream: 'pharmacy',
    streamLabel: 'PHARMACY',
    level: 'Diploma',
    levelClass: 'course-level--diploma',
    duration: '2 Years',
    title: 'Diploma in Pharmacy (D.Pharm.)',
    college: 'IPS College of Pharmacy',
    affiliation: 'AICTE / PCI / DTE M.P. / RGPV',
    totalIntake: '60 seats',
    highlights: ['Pharmacy Diploma · 60'],
    branches: [
      { name: 'Diploma in Pharmacy (D.Pharm.)', seats: '60 seats' }
    ],
    eligibility: '10+2 (Higher Secondary) or equivalent examination with Physics, Chemistry, and Mathematics or Biology, with pass marks in each subject separately.',
    keywords: 'dpharm diploma pharmacy pcm pcb'
  },
  {
    stream: 'pharmacy',
    streamLabel: 'PHARMACY',
    level: 'UG',
    levelClass: '',
    duration: '4 Years',
    title: 'Bachelor of Pharmacy (B.Pharm.)',
    college: 'IPS College of Pharmacy',
    affiliation: 'AICTE / PCI / DTE M.P. / RGPV',
    totalIntake: '100 seats',
    highlights: ['Pharmacy Degree · 100'],
    branches: [
      { name: 'Bachelor of Pharmacy (B.Pharm.)', seats: '100 seats' }
    ],
    eligibility: '10+2 (Higher Secondary) or equivalent examination with Physics, Chemistry, and Mathematics or Biology, with pass marks in each subject separately.',
    keywords: 'bpharm bachelor pharmacy pci rgpv'
  },
  {
    stream: 'pharmacy',
    streamLabel: 'PHARMACY',
    level: 'PG',
    levelClass: 'course-level--pg',
    duration: '2 Years',
    title: 'Master of Pharmacy (M.Pharm.)',
    college: 'IPS College of Pharmacy',
    affiliation: 'Affiliated to RGPV · AICTE & DTE M.P.',
    totalIntake: '36 seats total',
    highlights: ['Pharmaceutics · 18', 'Pharmacology · 18'],
    branches: [
      { name: 'Pharmaceutics', seats: '18 seats' },
      { name: 'Pharmacology', seats: '18 seats' }
    ],
    eligibility: 'B.Pharm.',
    keywords: 'mpharm master pharmacy pharmaceutics pharmacology'
  },
  {
    stream: 'education',
    streamLabel: 'EDUCATION',
    level: 'UG',
    levelClass: '',
    duration: '2 Years (4 Semesters)',
    title: 'Bachelor of Education (B.Ed.)',
    college: 'Institute of Professional Studies (College of Education)',
    affiliation: 'Jiwaji University · NCTE & NAAC Accredited',
    totalIntake: '50 seats',
    highlights: ['Teacher Education · 50'],
    branches: [
      { name: 'Bachelor of Education (B.Ed.)', seats: '50 seats' }
    ],
    eligibility: 'Graduation in any discipline from any university recognized by the UGC with 50% marks at graduate / post-graduate level (relaxation for SC/ST/OBC as per government norms).',
    keywords: 'bed teacher education ncte jiwaji'
  },
  {
    stream: 'education',
    streamLabel: 'EDUCATION',
    level: 'PG',
    levelClass: 'course-level--pg',
    duration: '2 Years (4 Semesters)',
    title: 'Master of Education (M.Ed.)',
    college: 'Institute of Professional Studies (College of Education)',
    affiliation: 'Affiliated to Jiwaji University · Recognized by NCTE',
    totalIntake: '50 seats',
    highlights: ['Postgraduate Education · 50'],
    branches: [
      { name: 'Master of Education (M.Ed.)', seats: '50 seats' }
    ],
    eligibility: 'At least 50% marks or equivalent grade in B.Ed., B.A.B.Ed., B.Sc.B.Ed., B.El.Ed., or D.El.Ed. with an undergraduate degree (50% marks in each). Reservations for SC/ST/OBC as per government norms.',
    keywords: 'med master education teacher training ncte'
  },
  {
    stream: 'education',
    streamLabel: 'EDUCATION · PHYSICAL ED.',
    level: 'UG',
    levelClass: '',
    duration: '2 Years',
    title: 'Bachelor of Physical Education (B.P.Ed.)',
    college: 'Institute of Professional Studies (Physical Education)',
    affiliation: "Jiwaji University · NCTE & NAAC 'A' Grade",
    totalIntake: '100 seats',
    highlights: ['Physical Education · 100'],
    branches: [
      { name: 'Bachelor of Physical Education (B.P.Ed.)', seats: '100 seats' }
    ],
    eligibility: 'Graduate in any discipline from a UGC-recognized university with 40% marks in aggregate; age not more than 25 years (relaxable up to 40 years for employed candidates with NOC).',
    keywords: 'bped physical education sports ncte naac'
  },
  {
    stream: 'education',
    streamLabel: 'EDUCATION · PHYSICAL ED.',
    level: 'PG',
    levelClass: 'course-level--pg',
    duration: '2 Years',
    title: 'Master of Physical Education (M.P.Ed.)',
    college: 'Institute of Professional Studies (Physical Education)',
    affiliation: 'Affiliated to Jiwaji University · Recognized by NCTE',
    totalIntake: '30 seats',
    highlights: ['PG Physical Education · 30'],
    branches: [
      { name: 'Master of Physical Education (M.P.Ed.)', seats: '30 seats' }
    ],
    eligibility: '50% marks in B.P.Ed. / B.P.Ed. integrated course (reservations for SC/ST/OBC as per government norms).',
    keywords: 'mped master physical education sports jiwaji'
  },
  {
    stream: 'management',
    streamLabel: 'MANAGEMENT & COMMERCE',
    level: 'PG',
    levelClass: 'course-level--pg',
    duration: '2 Years (4 Semesters)',
    title: 'Master of Business Administration (M.B.A.)',
    college: 'IPS College of Technology & Management (DoM)',
    affiliation: 'Jiwaji University · AICTE & DTE M.P.',
    totalIntake: '120 seats',
    highlights: ['Marketing', 'Finance', 'HR', 'IB'],
    branches: [
      { name: 'Marketing, Finance, HR & International Business (IB)', seats: '120 seats' }
    ],
    eligibility: 'As per AICTE / DTE M.P. admission norms (APH 20-21 guidelines linked on ipsgwalior.org).',
    keywords: 'mba management marketing finance hr ib jiwaji'
  },
  {
    stream: 'management',
    streamLabel: 'MANAGEMENT & COMMERCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years (6 Semesters)',
    title: 'Bachelor of Business Administration (B.B.A.)',
    college: 'Institute of Professional Studies (Commerce & Business)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '120 seats',
    highlights: ['Business Administration · 120'],
    branches: [
      { name: 'Bachelor of Business Administration (B.B.A.)', seats: '120 seats' }
    ],
    eligibility: '10+2 in any stream (except Agriculture) with a minimum of 50% marks for General and 45% for SC/ST/OBC categories in aggregate.',
    keywords: 'bba business administration management undergraduate'
  },
  {
    stream: 'management',
    streamLabel: 'MANAGEMENT & COMMERCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years',
    title: 'Bachelor of Commerce (B.Com.)',
    college: 'Institute of Professional Studies (Commerce & Business)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '60 seats',
    highlights: ['B.Com. Plain · 60'],
    branches: [
      { name: 'Bachelor of Commerce (Plain)', seats: '60 seats' }
    ],
    eligibility: '10+2 in any discipline from a recognized board (Art & Agriculture not allowed) with minimum 50% marks (45% for SC/ST/OBC) in aggregate.',
    keywords: 'bcom commerce plain accounting finance'
  },
  {
    stream: 'management',
    streamLabel: 'MANAGEMENT & COMMERCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years',
    title: 'B.Com. (Computer Application)',
    college: 'Institute of Professional Studies (Commerce & Business)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '60 seats',
    highlights: ['Computer Application · 60'],
    branches: [
      { name: 'B.Com. (Computer Application)', seats: '60 seats' }
    ],
    eligibility: '10+2 in any discipline from a recognized board (Art & Agriculture not allowed) with minimum 50% marks (45% for SC/ST/OBC) in aggregate.',
    keywords: 'bcom computer application commerce science'
  },
  {
    stream: 'management',
    streamLabel: 'MANAGEMENT & COMMERCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years',
    title: 'Bachelor of Tourism Management (B.T.M.)',
    college: 'Institute of Professional Studies (Tourism & Mgmt.)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '30 seats',
    highlights: ['Tourism Management · 30'],
    branches: [
      { name: 'Bachelor of Tourism Management (B.T.M.)', seats: '30 seats' }
    ],
    eligibility: '10+2 in any stream (Agriculture, Arts/Humanities, Biology, Commerce, Home Science, Maths, or Professional Course) with a minimum of 50% marks.',
    keywords: 'btm tourism management hospitality travel'
  },
  {
    stream: 'science',
    streamLabel: 'COMPUTER & SCIENCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years (6 Semesters)',
    title: 'Bachelor of Computer Application (B.C.A.)',
    college: 'Institute of Professional Studies (Computer Application)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '60 seats',
    highlights: ['Computer Application · 60'],
    branches: [
      { name: 'Bachelor of Computer Application (B.C.A.)', seats: '60 seats' }
    ],
    eligibility: '10+2 in any discipline with Mathematics from a recognized board with a minimum of 45% marks for General and 40% for SC/ST/OBC.',
    keywords: 'bca computer application programming software it'
  },
  {
    stream: 'science',
    streamLabel: 'COMPUTER & SCIENCE',
    level: 'Diploma',
    levelClass: 'course-level--diploma',
    duration: '1 Year (2 Semesters)',
    title: 'PG Diploma in Computer Application (PGDCA)',
    college: 'Institute of Professional Studies (Computer Application)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '60 seats',
    highlights: ['PG Diploma · 60'],
    branches: [
      { name: 'Post Graduate Diploma in Computer Application', seats: '60 seats' }
    ],
    eligibility: 'Graduation in any discipline from a recognized university with minimum 50% marks and as per university norms (reservation as per government norms).',
    keywords: 'pgdca computer diploma postgraduate application'
  },
  {
    stream: 'science',
    streamLabel: 'COMPUTER & SCIENCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years',
    title: 'B.Sc. (Computer Science)',
    college: 'Institute of Professional Studies (Dept. of Science)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '60 seats',
    highlights: ['Computer Science · 60'],
    branches: [
      { name: 'Bachelor of Science — Computer Science', seats: '60 seats' }
    ],
    eligibility: '10+2 with Physics, Chemistry & Mathematics (PCM) from any recognized board approved by Jiwaji University.',
    keywords: 'bsc computer science mathematics pcm'
  },
  {
    stream: 'science',
    streamLabel: 'COMPUTER & SCIENCE',
    level: 'UG',
    levelClass: '',
    duration: '3 Years',
    title: 'B.Sc. (Math / PCM)',
    college: 'Institute of Professional Studies (Dept. of Science)',
    affiliation: 'Affiliated to Jiwaji University, Gwalior',
    totalIntake: '60 seats',
    highlights: ['Physics, Chemistry, Math · 60'],
    branches: [
      { name: 'Bachelor of Science — Math / PCM', seats: '60 seats' }
    ],
    eligibility: '10+2 with Physics, Chemistry & Mathematics (PCM) from any recognized board approved by Jiwaji University.',
    keywords: 'bsc math pcm physics chemistry mathematics science'
  }
];

function renderCourses() {
  const container = document.getElementById('course-list');
  if (!container) return;

  container.innerHTML = academicCourses.map((c, index) => `
    <article class="course-card searchable"
      data-stream="${c.stream}"
      data-search="${escapeHtml(c.keywords)}">
      <div class="course-top">
        <span class="course-level ${c.levelClass}">${escapeHtml(c.level)}</span>
        <span class="course-duration">${escapeHtml(c.duration)}</span>
      </div>
      <span class="place-label">${escapeHtml(c.streamLabel)}</span>
      <h3>${escapeHtml(c.title)}</h3>
      <p class="course-college">${escapeHtml(c.college)}</p>
      <div class="course-branches">
        ${c.highlights.map(item => `<span>${escapeHtml(item)}</span>`).join('')}
      </div>
      <div class="course-meta">
        <span>Intake: ${escapeHtml(c.totalIntake)}</span>
        <button type="button" class="open-course-btn" data-course-index="${index}">Eligibility &amp; details →</button>
      </div>
    </article>
  `).join('');
}

renderCourses();

const courseModal = document.getElementById('courseModal');
const courseJoinPanel = document.getElementById('courseJoinPanel');
const courseModalJoinBtn = document.getElementById('courseModalJoinBtn');

function setCourseJoinOpen(open) {
  if (!courseJoinPanel || !courseModalJoinBtn) return;
  courseJoinPanel.hidden = !open;
  courseModalJoinBtn.setAttribute('aria-expanded', String(open));
  courseModalJoinBtn.innerHTML = open
    ? 'Hide contact details <span>↑</span>'
    : 'Want to join? <span>→</span>';
}

function openCourseModal(index) {
  const c = academicCourses[index];
  if (!c || !courseModal) return;

  const contact = getCourseContact(c);
  const telLinks = numbers => numbers.map(num => `<a href="tel:+91${num}">${escapeHtml(num)}</a>`).join(' · ');
  const mailLinks = commonAdmissionEmails.map(mail => `<a href="mailto:${mail}">${escapeHtml(mail)}</a>`).join(' · ');

  document.getElementById('courseModalLevel').textContent = `${c.level} · ${c.duration}`;
  document.getElementById('courseModalStream').textContent = c.streamLabel;
  document.getElementById('courseModalTitle').textContent = c.title;
  document.getElementById('courseModalCollege').textContent = c.college;
  document.getElementById('courseModalFacts').innerHTML = `
    <div><strong>Duration</strong>${escapeHtml(c.duration)}</div>
    <div><strong>Total Intake</strong>${escapeHtml(c.totalIntake)}</div>
  `;
  document.getElementById('courseModalBranches').innerHTML = c.branches.map(br => `
    <div class="course-branch-row">
      <strong>${escapeHtml(br.name)}</strong>
      <span>${escapeHtml(br.seats)}</span>
    </div>
  `).join('');
  document.getElementById('courseModalEligibility').textContent = c.eligibility;
  document.getElementById('courseModalAffiliation').textContent = c.affiliation;
  document.getElementById('courseJoinDetails').innerHTML = `
    <div class="course-join-item">
      <strong>${escapeHtml(contact.helplineLabel)}</strong>
      ${telLinks(contact.helplines)}
      <span class="course-join-note">General Campus: ${telLinks(commonCampusPhones)}</span>
    </div>
    <div class="course-join-item">
      <strong>Admission Email</strong>
      ${mailLinks}
    </div>
    <div class="course-join-item">
      <strong>Concerning College Head</strong>
      <span>${escapeHtml(contact.faculty)}</span>
      <span class="course-join-note">Direct faculty phone/email is not published on ipsgwalior.org; use the helpline or email above for admission enquiries.</span>
    </div>
  `;
  setCourseJoinOpen(false);
  courseModal.classList.add('open');
  courseModal.setAttribute('aria-hidden', 'false');
}

function closeCourseModal() {
  if (!courseModal) return;
  setCourseJoinOpen(false);
  courseModal.classList.remove('open');
  courseModal.setAttribute('aria-hidden', 'true');
}

document.getElementById('course-list')?.addEventListener('click', event => {
  const card = event.target.closest('.course-card');
  const btn = card?.querySelector('.open-course-btn');
  if (btn) {
    openCourseModal(Number(btn.dataset.courseIndex));
  }
});

document.getElementById('closeCourseModal')?.addEventListener('click', closeCourseModal);
courseModalJoinBtn?.addEventListener('click', () => {
  const next = Boolean(courseJoinPanel?.hidden);
  setCourseJoinOpen(next);
  if (next) {
    courseJoinPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});
courseModal?.addEventListener('click', event => {
  if (event.target === courseModal) closeCourseModal();
});

document.querySelectorAll('.course-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.course-chip').forEach(item => item.classList.toggle('selected', item === chip));
  const filter = chip.dataset.courseFilter;
  document.querySelectorAll('.course-card').forEach(card => {
    const show = filter === 'all' || card.dataset.stream === filter;
    card.classList.toggle('hidden', !show);
  });
}));

// Verified academic achievements from ipsgwalior.org.
const academicAchievements = [
  {
    category: 'accreditation',
    icon: '🏅',
    tag: 'NAAC · CYCLE II',
    title: 'NAAC B+ Grade Accreditation (CGPA 2.58)',
    summary: 'Institute of Professional Studies accredited by NAAC with CGPA 2.58 on a 4-point scale (valid up to March 07, 2027) with an active IQAC.',
    footer: 'Institute of Professional Studies · Jiwaji Univ.',
    keywords: 'naac accreditation cycle ii b+ cgpa 2.58 iqac ips'
  },
  {
    category: 'accreditation',
    icon: '★',
    tag: 'NAAC · GRADE A',
    title: "NAAC 'A' Grade (CGPA 3.12) — Physical Education",
    summary: 'Department of Physical Education accredited by NAAC with CGPA 3.12 on a 4-point scale at A Grade (certificate dated July 11, 2014).',
    footer: 'Dept. of Physical Education · IPS',
    keywords: 'naac grade a cgpa 3.12 physical education accreditation'
  },
  {
    category: 'accreditation',
    icon: '🌐',
    tag: 'NATIONAL RANK #9',
    title: '9th Rank in Digital India & Global Partnerships',
    summary: 'Ranked 9th for Digital India promotion by MHRD Govt. of India; Certified Microsoft IT Imagine Academy (free MTA exams) and Partner with Royal Academy of Engineering, U.K.',
    footer: 'MHRD · Microsoft Imagine Academy · NIRF',
    keywords: 'digital india 9th rank mhrd microsoft imagine academy royal academy nirf'
  },
  {
    category: 'toppers',
    icon: '🎓',
    tag: 'RGPV TOPPERS',
    title: "1st & 2nd Rank in RGPV + Chancellor's Scholarships",
    summary: "B.Pharm. students Aditya Kumar Dixit (1st in RGPV; Chancellor's Scholar 2008 & 2010) and Shivkumar Lakshakar (2nd in RGPV; Chancellor's Scholar 2015).",
    footer: 'IPS College of Pharmacy · RGPV',
    keywords: 'rgpv topper pharmacy aditya dixit shivkumar chancellor scholarship'
  },
  {
    category: 'toppers',
    icon: '📊',
    tag: 'UNIVERSITY TOPPER',
    title: 'Jiwaji University MBA Topper (85%)',
    summary: 'Ms. Arjita Kansana topped Jiwaji University in MBA with 85% marks; DOM students also won multiple prizes at the Tech-Parv technical fest.',
    footer: 'Department of Management (MBA)',
    keywords: 'mba topper jiwaji university arjita kansana 85 tech parv'
  },
  {
    category: 'toppers',
    icon: '⚙',
    tag: 'GATE · NPTEL · SAE',
    title: 'GATE AIR 265 & 547, NPTEL & SAE India Winners',
    summary: 'Ms. Prachi Shrivastava (CSE) scored GATE AIR 265; Mr. Jitendra Prajapati (Mech) got GATE AIR 547 (ONGC); CSE students qualified NPTEL 2023 & Mechanical teams won SAE India & MPCST awards.',
    footer: 'IPS-CTM · CSE & Mechanical Engg.',
    keywords: 'gate air 265 547 nptel sae india mpcst manit bhopal cse mechanical'
  },
  {
    category: 'research',
    icon: '💡',
    tag: '7 PATENTS',
    title: 'Seven Published Indian Patents (2019–2023)',
    summary: 'Published patents by IPS-CTM faculty including Dr. Anurag Garg (2 antenna patents), Dr. Premanand Singh Chauhan (2 AI/die patents), Mr. Vineet Raj Singh, Dr. Karunendra Verma & Dr. Manoj Narwariya.',
    footer: 'R&D Cell · IPS College of Technology & Mgmt.',
    keywords: 'patents published research r&d cell ips ctm antenna health monitoring apparel'
  },
  {
    category: 'research',
    icon: '📑',
    tag: 'SCOPUS & ATAL FDP',
    title: 'ICSMMCT 2024–2025 Conferences & ATAL FDP',
    summary: 'R&D Cell organised ICSMMCT 2024 & 2nd ICSMMCT 2025 International Conferences (Scopus-indexed proceedings) and a 6-day AICTE ATAL Sponsored FDP on GENGEOAI (Nov 2025).',
    footer: 'ICSMMCT · AICTE ATAL FDP · GAMS',
    keywords: 'icsmmct scopus conference atal fdp gengeoai research symposium'
  },
  {
    category: 'research',
    icon: '🔬',
    tag: 'FUNDED R&D & JOURNALS',
    title: 'DRDE & MPCST Funded Projects + Official Journals',
    summary: "Pharmacy R&D projects funded by DRDE Gwalior, MPCST Bhopal & Arjuna Natural Extracts alongside SAIL lab; publishes 'Pharmacia' & 'IJSC' journals and hosts an approved Ph.D. Research Centre.",
    footer: 'SAIL Lab · Pharmacia · IJSC · Ph.D. Centre',
    keywords: 'drde mpcst funded projects sail lab pharmacia ijsc phd research centre'
  },
  {
    category: 'mous',
    icon: '🤝',
    tag: 'INDUSTRY MOUS',
    title: 'MoUs with Garuda Aerospace & SNS Systems (USA)',
    summary: 'Signed MoU with Garuda Aerospace Pvt. Ltd. (Chennai) for a Center of Excellence and with US-based M/S SNS Systems to run an on-campus live project work centre.',
    footer: 'Training & Placement · Industry Partnerships',
    keywords: 'mou garuda aerospace sns systems center of excellence live project'
  },
  {
    category: 'mous',
    icon: '🧭',
    tag: 'CHAPTERS & SKILLS',
    title: 'IPS Finishing School, ISTE (150+) & CSI Chapters',
    summary: 'Launched IPS Finishing School (2011) for employability; hosts ISTE Institutional Chapter (150 students, 28 faculty), CSI Branch (est. 2012–13, Best Chapter award), and BIS Standards Club.',
    footer: 'Finishing School · ISTE · CSI · BIS Club',
    keywords: 'finishing school iste csi chapter standards club bis'
  },
  {
    category: 'mous',
    icon: '🏆',
    tag: 'MERIT HONOURS',
    title: 'Sita Tyagi Memorial Award & Topper Scholarships',
    summary: 'Best performer of the year receives the Sita Tyagi Memorial Award alongside annual University Class & Engineering Branch Topper Scholarships and Class XII Merit Fee Concessions (80%+).',
    footer: 'Merit Scholarships · NCC (18 Medals) & NSS',
    keywords: 'sita tyagi memorial award topper scholarship merit fee concession ncc nss'
  }
];

function renderAchievements() {
  const container = document.getElementById('achievement-list');
  if (!container) return;

  container.innerHTML = academicAchievements.map(a => `
    <article class="achievement-card searchable"
      data-achievement-cat="${a.category}"
      data-search="${escapeHtml(a.keywords)}">
      <div class="achievement-top">
        <span class="achievement-icon">${a.icon}</span>
        <span class="achievement-tag">${escapeHtml(a.tag)}</span>
      </div>
      <h3>${escapeHtml(a.title)}</h3>
      <p>${escapeHtml(a.summary)}</p>
      <div class="achievement-foot">${escapeHtml(a.footer)}</div>
    </article>
  `).join('');
}

renderAchievements();

document.querySelectorAll('.achievement-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.achievement-chip').forEach(item => item.classList.toggle('selected', item === chip));
  const filter = chip.dataset.achievementFilter;
  document.querySelectorAll('.achievement-card').forEach(card => {
    const show = filter === 'all' || card.dataset.achievementCat === filter;
    card.classList.toggle('hidden', !show);
  });
}));

// Verified recruiters across ipsgwalior.org (marquee, CompanyVisited.php, and homepage PLACEMENTS table).
const campusRecruiters = [
  {
    sector: 'it',
    wide: true,
    eyebrow: 'IT, SOFTWARE & TECHNOLOGY',
    title: 'Software, Cloud & Digital Services',
    subtitle: 'Verified campus & open-campus tech recruiters across B.Tech. (CSE/IT/ECE), BCA & MCA/MBA analytics roles.',
    companies: [
      { name: 'TCS', note: 'Up to 3.63 LPA' },
      { name: 'Wipro', note: '' },
      { name: 'Infosys', note: '' },
      { name: 'Accenture', note: '' },
      { name: 'IBM', note: '' },
      { name: 'HCL Technologies & HCL Comnet', note: '' },
      { name: 'Tech Mahindra', note: '' },
      { name: 'Mphasis (an HP Company)', note: '' },
      { name: 'Persistent Systems', note: '' },
      { name: 'Nagarro Software', note: '' },
      { name: 'Impetus Technologies', note: '' },
      { name: 'Hexaware Technologies', note: '2.5 LPA' },
      { name: 'L&T InfoTech', note: '3.0 LPA' },
      { name: 'Netsmartz Pvt. Ltd.', note: '' },
      { name: 'Radixweb Ltd.', note: '3.0 LPA' },
      { name: 'Collabera', note: '2.53 LPA' },
      { name: 'iGATE Global Solutions', note: '3.15 LPA' },
      { name: 'Syntel', note: '' },
      { name: 'Amdocs', note: '' },
      { name: 'Citrix', note: '' },
      { name: 'Mu Sigma', note: '' },
      { name: 'Genpact', note: '' },
      { name: 'Huawei', note: '' },
      { name: 'Mahindra Satyam', note: '' },
      { name: 'SNS Systems (MoU)', note: '' },
      { name: 'Consagous', note: '' },
      { name: 'Craizen Technologies', note: '' },
      { name: 'Cloud Analogy', note: '' },
      { name: 'Antino', note: '' },
      { name: 'Empaxis', note: '' },
      { name: 'Systime', note: '' },
      { name: 'Allentis', note: '' },
      { name: 'Rofous', note: '' }
    ]
  },
  {
    sector: 'core',
    eyebrow: 'CORE ENGINEERING & AUTO',
    title: 'Automotive, Manufacturing & Infra',
    subtitle: 'Core Mechanical, Electrical, Civil & Electronics recruiters plus aerospace MoU & PSU alumni.',
    companies: [
      { name: 'Ford Motor Pvt. Ltd.', note: '' },
      { name: 'Renault Nissan', note: '' },
      { name: 'Force Motors', note: '' },
      { name: 'Reliance Industries', note: '' },
      { name: 'Bajaj Electricals', note: '' },
      { name: 'Jamna Auto Industries', note: '2.16 LPA' },
      { name: 'Sandhar Technologies', note: '' },
      { name: 'Tork Fasteners', note: '' },
      { name: 'DuPont', note: '' },
      { name: 'Satnam Global Infraprojects', note: '' },
      { name: 'Gems Cable', note: '' },
      { name: 'QACA', note: '' },
      { name: 'Emerald', note: '2.4 LPA' },
      { name: 'Garuda Aerospace (MoU)', note: '' },
      { name: 'Taxtron', note: '' },
      { name: 'Synergy', note: '' },
      { name: 'Malwa Mirage', note: '' }
    ]
  },
  {
    sector: 'pharma',
    eyebrow: 'PHARMA & HEALTHCARE',
    title: 'Pharmaceuticals & Government Health',
    subtitle: 'Recruiters for D.Pharm., B.Pharm. & M.Pharm. graduates across industry and medical institutions.',
    companies: [
      { name: 'Cipla', note: '' },
      { name: 'Eli Lilly', note: '' },
      { name: 'Aventis', note: '' },
      { name: 'IPCA Labs', note: '' },
      { name: 'Macleods', note: '' },
      { name: "Dey's Medical", note: '' },
      { name: 'Centaur', note: '' },
      { name: 'Shreya Life Science', note: '2.8 LPA' },
      { name: 'Deccan Healthcare', note: '' },
      { name: 'Alves Pharma', note: '1.8 LPA' },
      { name: 'Invert Sugar', note: '1.8 LPA' },
      { name: 'Govt. Pharmacist (BMC Sagar / Jail)', note: '2.5 LPA' }
    ]
  },
  {
    sector: 'finance',
    eyebrow: 'MANAGEMENT, BANKING & CONSUMER',
    title: 'Finance, Telecom, Logistics & Retail',
    subtitle: 'Campus recruiters for MBA, BBA, B.Com. & corporate leadership roles.',
    companies: [
      { name: 'William Penn Pvt. Ltd.', note: 'Up to 4.5 LPA' },
      { name: 'Bharti Airtel Ltd.', note: '3.0 LPA' },
      { name: 'Reliance Communication', note: 'Up to 2.96 LPA' },
      { name: 'Wheelseye Technology', note: '' },
      { name: 'Angel Broking', note: '' },
      { name: 'Karvy Group', note: '' },
      { name: 'Capvision Investment Advisors', note: '2.96 LPA' },
      { name: 'Club Mahindra', note: '' },
      { name: 'IndiaMART', note: '' },
      { name: 'Naukri.com', note: '' },
      { name: '99acres', note: '' },
      { name: 'GA Petro', note: '2.16 LPA' },
      { name: 'Bulls Eye', note: '3.0 LPA' },
      { name: 'Fidelity', note: '' }
    ]
  },
  {
    sector: 'edtech',
    eyebrow: 'EDTECH, MEDIA & DEFENCE',
    title: 'EdTech, Media & Armed Forces',
    subtitle: 'Education technology, training platforms, media and defence selections documented on ipsgwalior.org.',
    companies: [
      { name: 'Jaro Education', note: '12 LPA' },
      { name: "Byju's", note: '10 LPA' },
      { name: 'PlanetSpark', note: '' },
      { name: 'EduSports', note: '' },
      { name: 'Acadecraft', note: '' },
      { name: 'Teachnook', note: '' },
      { name: 'Codeyoung', note: '' },
      { name: 'Corizo', note: '' },
      { name: 'InternElite', note: '' },
      { name: 'Balaji Telefilms', note: '' },
      { name: 'Indian Army / Navy / Air Force', note: '3.15 LPA' },
      { name: 'Resdon Group', note: '' },
      { name: 'Aaptatt & AIM India', note: '' },
      { name: 'ExpertLancing & Ommam', note: '' }
    ]
  }
];

function renderRecruiters() {
  const container = document.getElementById('recruiter-list');
  if (!container) return;

  container.innerHTML = campusRecruiters.map(group => {
    const names = group.companies.map(c => c.name).join(' ');
    return `
      <article class="recruiter-card searchable${group.wide ? ' recruiter-card--wide' : ''}"
        data-sector="${group.sector}"
        data-search="${escapeHtml(`${group.title} ${group.eyebrow} ${names}`)}">
        <div class="recruiter-head">
          <div>
            <span class="place-label">${escapeHtml(group.eyebrow)}</span>
            <h3>${escapeHtml(group.title)}</h3>
            <p>${escapeHtml(group.subtitle)}</p>
          </div>
          <span class="recruiter-count">${group.companies.length} companies</span>
        </div>
        <div class="recruiter-tags">
          ${group.companies.map(c => c.note
            ? `<span class="recruiter-tag recruiter-tag--pkg">${escapeHtml(c.name)} · ${escapeHtml(c.note)}</span>`
            : `<span class="recruiter-tag">${escapeHtml(c.name)}</span>`).join('')}
        </div>
      </article>
    `;
  }).join('');
}

renderRecruiters();

document.querySelectorAll('.recruiter-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.recruiter-chip').forEach(item => item.classList.toggle('selected', item === chip));
  const filter = chip.dataset.recruiterFilter;
  document.querySelectorAll('.recruiter-card').forEach(card => {
    const show = filter === 'all' || card.dataset.sector === filter;
    card.classList.toggle('hidden', !show);
  });
}));

// Dignitaries & Staff Directory (descending tier layout: Exec -> Heads -> Faculty -> Staff)
const dignitaryTiers = [
  {
    key: 'exec',
    eyebrow: 'TIER 01 · GOVERNANCE & LEADERSHIP',
    title: 'Executive management & director',
    subtitle: 'Sponsoring society leadership and Group Director guiding IPS Group of Colleges.',
    cardClass: 'dig-card--exec',
    tierLabel: 'Executive Management'
  },
  {
    key: 'head',
    eyebrow: 'TIER 02 · INSTITUTIONAL & ACADEMIC HEADS',
    title: 'Principals, deans & department heads',
    subtitle: 'College Principals, Dean R&D, Training & Placement Head, and Department HODs.',
    cardClass: 'dig-card--head',
    tierLabel: 'Principal / Head'
  },
  {
    key: 'faculty',
    eyebrow: 'TIER 03 · ACADEMIC CORPS',
    title: 'Teaching faculty',
    subtitle: 'Professors, Associate Professors and Assistant Professors across Engineering, MBA, Pharmacy & IPS.',
    cardClass: 'dig-card--faculty',
    tierLabel: 'Teaching Faculty'
  },
  {
    key: 'staff',
    eyebrow: 'TIER 04 · CAMPUS SUPPORT & SERVICES',
    title: 'Library, sports & administrative staff',
    subtitle: 'Central & departmental librarians, sports officers, trainers and campus committee staff.',
    cardClass: 'dig-card--staff',
    tierLabel: 'Campus Staff'
  }
];

function getInitials(name) {
  const cleaned = String(name)
    .replace(/^(Dr\.?|Prof\.?|Mr\.?|Mrs\.?|Ms\.?|Shri|Smt\.?)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'IP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderAvatarHtml(person) {
  if (person.photo) {
    return `<img src="${person.photo}" alt="${escapeHtml(person.name)}" loading="lazy" onerror="this.remove()">`;
  }
  return `<span class="dig-monogram" aria-hidden="true">${escapeHtml(getInitials(person.name))}</span>`;
}

function renderDignitaries() {
  const container = document.getElementById('dignitaries-tiers');
  if (!container || typeof dignitariesData === 'undefined') return;

  container.innerHTML = dignitaryTiers.map(tier => {
    const members = dignitariesData
      .map((person, idx) => ({ person, idx }))
      .filter(entry => entry.person.tier === tier.key);
    if (!members.length) return '';

    return `
      <div class="dig-tier-block" data-tier-block="${tier.key}">
        <div class="section-heading inner-heading">
          <div>
            <p class="eyebrow">${tier.eyebrow}</p>
            <h2>${tier.title}</h2>
            <p>${tier.subtitle}</p>
          </div><span class="section-count">${members.length} MEMBERS</span>
        </div>
        <div class="dig-grid">
          ${members.map(({ person, idx }) => {
            const primaryRole = person.designations[0] || tier.tierLabel;
            const deptLine = person.depts.join(' · ');
            const searchStr = [
              person.name, primaryRole, person.designations.join(' '), deptLine,
              person.qual || '', person.exp || '', person.spec || '',
              person.phone || '', person.email || ''
            ].join(' ');
            const contactLine = person.phone || person.email || 'Campus office';
            return `
              <article class="dig-card ${tier.cardClass} searchable"
                data-dig-index="${idx}"
                data-wings="${escapeHtml(person.wings.join(','))}"
                data-dig-search="${escapeHtml(searchStr.toLowerCase())}">
                <div class="dig-card-top">
                  <div class="dig-avatar">${renderAvatarHtml(person)}</div>
                  <div class="dig-head-copy">
                    <span class="place-label">${escapeHtml(tier.tierLabel.toUpperCase())}</span>
                    <h3>${escapeHtml(person.name)}</h3>
                    <p class="dig-role">${escapeHtml(primaryRole)}</p>
                    <p class="dig-dept">${escapeHtml(deptLine)}</p>
                  </div>
                </div>
                <div class="dig-facts">
                  ${person.qual ? `<span>${escapeHtml(person.qual)}</span>` : ''}
                  ${person.exp ? `<span>Exp: ${escapeHtml(person.exp)}</span>` : ''}
                </div>
                <div class="dig-card-foot">
                  <span class="dig-contact-preview">${escapeHtml(contactLine)}</span>
                  <button type="button" class="dig-more-btn" data-dig-index="${idx}">Profile →</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');

  const govContainer = document.getElementById('governing-bodies-list');
  if (govContainer && typeof governingBodiesData !== 'undefined') {
    govContainer.innerHTML = governingBodiesData.map(g => `
      <article class="gov-card searchable" data-search="${escapeHtml(g.title + ' ' + g.members.map(m => m.name + ' ' + m.role).join(' '))}">
        <span class="place-label">GOVERNING BODY</span>
        <h3>${escapeHtml(g.title)}</h3>
        <ul class="gov-list">
          ${g.members.map(m => `<li><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.role)}</span></li>`).join('')}
        </ul>
      </article>
    `).join('');
  }
}

renderDignitaries();

let activeDigFilter = 'all';
function applyDignitaryFilters() {
  const query = (document.getElementById('dignitarySearch')?.value || '').trim().toLowerCase();
  document.querySelectorAll('.dig-card').forEach(card => {
    const wings = (card.dataset.wings || '').split(',');
    const matchesWing = activeDigFilter === 'all' || wings.includes(activeDigFilter);
    const matchesQuery = !query || (card.dataset.digSearch || '').includes(query);
    card.classList.toggle('hidden', !(matchesWing && matchesQuery));
  });
  document.querySelectorAll('.dig-tier-block').forEach(block => {
    const anyVisible = block.querySelector('.dig-card:not(.hidden)');
    block.classList.toggle('hidden', !anyVisible);
  });
}

document.querySelectorAll('.dignitary-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.dignitary-chip').forEach(item => item.classList.toggle('selected', item === chip));
  activeDigFilter = chip.dataset.digFilter || 'all';
  applyDignitaryFilters();
}));

document.getElementById('dignitarySearch')?.addEventListener('input', applyDignitaryFilters);

const dignitaryModal = document.getElementById('dignitaryModal');
function openDignitaryModal(index) {
  if (typeof dignitariesData === 'undefined') return;
  const p = dignitariesData[index];
  if (!p || !dignitaryModal) return;

  const tierObj = dignitaryTiers.find(t => t.key === p.tier);
  document.getElementById('digModalAvatar').innerHTML = renderAvatarHtml(p);
  document.getElementById('digModalTier').textContent = tierObj ? tierObj.tierLabel : 'Faculty & Staff';
  document.getElementById('digModalDept').textContent = p.depts.join(' · ');
  document.getElementById('digModalName').textContent = p.name;
  document.getElementById('digModalRole').textContent = p.designations[0] || '';

  const facts = [];
  facts.push(`<div><strong>Qualifications</strong>${escapeHtml(p.qual || 'Not published on ipsgwalior.org')}</div>`);
  facts.push(`<div><strong>Experience</strong>${escapeHtml(p.exp || 'Not published on ipsgwalior.org')}</div>`);
  document.getElementById('digModalFacts').innerHTML = facts.join('');

  const extras = [];
  if (p.designations.length > 1) extras.push(`Roles & Committees: ${p.designations.join(' | ')}`);
  if (p.spec) extras.push(`Specialization / Subjects: ${p.spec}`);
  if (p.research) extras.push(`Research & Publications: ${p.research}`);
  document.getElementById('digModalExtra').textContent = extras.length
    ? extras.join('\n')
    : 'No additional research or committee notes listed on ipsgwalior.org.';

  const contactBits = [];
  if (p.phone) contactBits.push(`☏ ${p.phone}`);
  if (p.email) contactBits.push(`✉ ${p.email}`);
  document.getElementById('digModalContact').textContent = contactBits.length
    ? contactBits.join('  ·  ')
    : 'Contact via Campus Helpline / info@ipsgwalior.org';
  document.getElementById('digModalSource').textContent = `Source: ${p.sources.join(', ')}`;

  dignitaryModal.classList.add('open');
  dignitaryModal.setAttribute('aria-hidden', 'false');
}

function closeDignitaryModal() {
  if (!dignitaryModal) return;
  dignitaryModal.classList.remove('open');
  dignitaryModal.setAttribute('aria-hidden', 'true');
}

document.getElementById('dignitaries-tiers')?.addEventListener('click', event => {
  const card = event.target.closest('.dig-card');
  if (card) openDignitaryModal(Number(card.dataset.digIndex));
});
document.getElementById('closeDignitaryModal')?.addEventListener('click', closeDignitaryModal);
dignitaryModal?.addEventListener('click', event => {
  if (event.target === dignitaryModal) closeDignitaryModal();
});

// Filter building cards by category.
const buildingChips = document.querySelectorAll('#buildings .chip');
buildingChips.forEach(chip => chip.addEventListener('click', () => {
  buildingChips.forEach(item => item.classList.toggle('selected', item === chip));
  document.querySelectorAll('.place-card').forEach(card => {
    const show = chip.dataset.filter === 'all' || card.dataset.category === chip.dataset.filter;
    card.classList.toggle('hidden', !show);
  });
}));

// ============================================================================
// SPORTS FACULTY (3 Teachers) & 12 CLICKABLE SPORTS DIRECTORY
// Add teacher-1.jpg, teacher-2.jpg, teacher-3.jpg in images/teachers/ anytime.
// ============================================================================
const sportsTeachers = [
  {
    id: 'coach-vinay',
    initials: 'VY',
    name: 'Mr. Vinay Kumar Yadav',
    role: 'LIEUTENANT · NIS CERTIFIED COACH',
    niche: '10m Air Pistol, Badminton & All Sports',
    experience: '11 Years Experience',
    photo: 'images/teachers/teacher-1.jpg',
    badges: ['Lieutenant', 'All India Player', '10m Air Pistol', '2018 Gold Medalist', 'NIS Certified'],
    description: 'NIS-certified coach, Lieutenant, and All India Player (2018 Gold Medalist in 10m Air Pistol) with 11 years of teaching experience. Personally coaches Badminton and Shooting while overseeing overall college sports.',
    primarySports: ['badminton', 'shooting'],
    handlesAllSports: true,
    phone: '8821966600',
    officeHours: 'Mon–Sat · Whole day / 2:00 PM – 4:00 PM',
    venue: '10m Shooting Range & Indoor Stadium',
    keywords: 'vinay kumar yadav lieutenant nis certified 10m air pistol gold medalist 2018 all india player badminton shooting 8821966600'
  },
  {
    id: 'coach-vikram',
    initials: 'VT',
    name: 'Mr. Vikram Singh Tomar',
    role: 'SPORTS OFFICER',
    niche: 'Overall Sports Coordination & Operations',
    experience: 'Sports Officer',
    photo: 'images/teachers/teacher-2.jpg',
    badges: ['Sports Officer', 'All Sports Operations', 'Trials & Tournaments'],
    description: 'College Sports Officer managing day-to-day sports operations, ground and court scheduling, trials from August to March, and overall coordination across all 12 college sports.',
    primarySports: ['cricket', 'football', 'basketball', 'volleyball', 'table-tennis', 'lawn-tennis', 'boxing', 'squash', 'billiards', 'chess'],
    handlesAllSports: true,
    phone: '831918830',
    officeHours: 'Mon–Sat · Whole day / 2:00 PM – 4:00 PM',
    venue: 'Sports Office Desk · Indoor Complex',
    keywords: 'vikram singh tomar sports officer all sports coordination 831918830'
  },
  {
    id: 'coach-bharatendu',
    initials: 'BS',
    name: 'Mr. Bharatendu Sharma',
    role: 'HOD · DEPARTMENT OF PHYSICAL EDUCATION',
    niche: 'Physical Education Leadership & Athletics',
    experience: 'Head of Department',
    photo: 'images/teachers/teacher-3.jpg',
    badges: ['HOD Physical Education', 'Department Head', 'Inter-College Oversight'],
    description: 'Head of the Department of Physical Education overseeing academic sports policy, Government tournament approvals, fitness standards, and institutional athletics development.',
    primarySports: [],
    handlesAllSports: true,
    phone: '',
    officeHours: 'Mon–Sat · Department Hours',
    venue: 'Physical Education Department Office',
    keywords: 'bharatendu sharma hod physical education head of department'
  }
];

const collegeSports = [
  {
    id: 'badminton',
    name: 'Badminton',
    icon: '🏸',
    filterCategory: 'racket-cue',
    categoryLabel: 'RACKET & CUE · INDOOR WOODEN COURT',
    image: 'images/sports/badminton.jpg',
    coachId: 'coach-vinay',
    venue: 'Indoor Stadium Wooden Courts',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Wooden Courts', 'Own Racket & Non-Marking Shoes'],
    summary: 'Fast-paced indoor racket sport played on international wooden courts inside the Indoor Stadium. Open for both recreational singles/doubles rallies and coached university squad training.',
    description: 'High-speed indoor badminton across wooden courts inside the Indoor Stadium, personally coached by Mr. Vinay Kumar Yadav. Sessions build quick footwork, net control, and tactical rally play for both beginners and inter-college contenders.',
    howToPlay: 'Played as singles (1v1) or doubles (2v2) in best-of-3 games to 21 points (rally scoring). Players serve diagonally without letting the shuttle touch the net or land outside the boundary lines.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or shorts), non-marking gum-sole indoor shoes, personal badminton racket, and shuttles for open practice.',
    howToJoin: 'Print/submit the Sports Joining Form, wear proper sports attire, and appear for Aug–Mar trials (or contact Sports Faculty to join in between).',
    whatYouGet: 'Free wooden court access, tournament nets, NIS-certified coaching, and Govt.-guided Nodal → State → MP West Zone/All-India pathway (50% sponsored trips).',
    howItOperates: 'Practice runs whole day during open hours or 2:00 PM – 4:00 PM; separate fee applies for personal coaching.',
    terms: 'Sports wear (lower/t-shirt/shorts), personal racket, and non-marking indoor shoes are mandatory on wooden courts.',
    keywords: 'badminton shuttlecock racket indoor wooden court'
  },
  {
    id: 'shooting',
    name: '10m Shooting',
    icon: '🎯',
    filterCategory: 'precision-mind',
    categoryLabel: 'PRECISION · 10M INDOOR RANGE',
    image: 'images/sports/shooting.jpg',
    coachId: 'coach-vinay',
    venue: '10m Air Rifle & Pistol Range (Sports Complex)',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['10m Indoor Range', 'Gold Medalist Coaching'],
    summary: 'Olympic-style 10-meter indoor air rifle and air pistol marksmanship inside our dedicated shooting bays. Personally guided by 2018 Gold Medalist and All India Player Mr. Vinay Kumar Yadav.',
    description: 'Precision 10-meter air rifle and air pistol training focused on breathing control, trigger steadiness, and mental calm. Personally mentored by Lieutenant Mr. Vinay Kumar Yadav (All India Player & 2018 Gold Medalist) under strict range safety.',
    howToPlay: 'Shooters stand at the 10m firing line and fire .177 caliber pellets at concentric bullseye targets (max 10.9 points per shot). Matches run 40 or 60 scored shots within a fixed time limit.',
    requiredEquipment: 'Comfortable sports wear (lower, t-shirt, or shorts), flat-sole shoes, personal .177 pellets/gloves if preferred, and a shooting jacket for advanced squad players.',
    howToJoin: 'Submit the Sports Joining Form with College ID, complete the mandatory safety orientation, and attend selection trials.',
    whatYouGet: '10m range lane access, target stands, expert Gold Medalist guidance, and 50% sponsored Nodal/State/West Zone tournament travel.',
    howItOperates: 'Supervised range slots during open hours and 2:00 PM – 4:00 PM; personal coaching carries a separate fee.',
    terms: 'Proper sports attire and strict range discipline are compulsory—any unsafe handling leads to immediate suspension.',
    keywords: 'shooting 10m air rifle pistol range target'
  },
  {
    id: 'basketball',
    name: 'Basketball',
    icon: '🏀',
    filterCategory: 'field-court',
    categoryLabel: 'COURT TEAM · INDOOR WOODEN COURT',
    image: 'images/sports/basketball.jpg',
    coachId: 'coach-vikram',
    venue: 'Indoor Wooden Basketball Court',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Indoor Wooden Court', '5v5 Full-Court Play'],
    summary: 'High-tempo 5v5 basketball played on the Indoor Stadium wooden court with glass backboards. Builds ball handling, defensive teamwork, and endurance for inter-college championships.',
    description: 'Fast-paced indoor basketball training covering dribbling, defensive rotations, shooting accuracy, and full-court 5v5 scrimmages. Open to beginners learning fundamentals and athletes targeting the college squad.',
    howToPlay: 'Two teams of 5 players score by shooting the ball through the opponent’s 10-foot hoop (2 points inside the arc, 3 points outside, 1 point per free throw) across four 10-minute quarters.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or shorts), non-marking high-ankle basketball shoes, and a personal basketball.',
    howToJoin: 'Submit the Sports Joining Form and attend Aug–Mar selection trials (contact Sports Faculty to join mid-season).',
    whatYouGet: 'Indoor wooden court & glass-backboard access, inter-college trials, and 50% sponsored Nodal → State → MP West Zone/All-India trips.',
    howItOperates: 'Open practice whole day plus 2:00 PM – 4:00 PM squad sessions; separate fee for personal coaching.',
    terms: 'Sports wear (lower/t-shirt/shorts) and non-marking shoes are compulsory on the wooden basketball floor.',
    keywords: 'basketball hoop court indoor team 5v5'
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    icon: '🏐',
    filterCategory: 'field-court',
    categoryLabel: 'COURT TEAM · OUTDOOR FLOODLIT COURT',
    image: 'images/sports/volleyball.svg',
    coachId: 'coach-vikram',
    venue: 'Campus Volleyball Courts',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Floodlit Courts', '6v6 Rotation Sets'],
    summary: 'Dynamic 6v6 outdoor volleyball played under campus floodlights across daily practice batches. Sharpens serve reception, setting precision, vertical jump, and net blocking.',
    description: 'Structured volleyball coaching focused on bump-set-spike coordination, serve consistency, and rotational court defense. Sessions welcome both casual players and varsity squad aspirants.',
    howToPlay: 'Two teams of 6 players separated by a net get up to 3 touches (pass, set, spike) to return the ball over the net without letting it drop. Played best-of-3 or best-of-5 sets to 25 points.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or shorts), grippy court shoes, knee pads (recommended), and a personal volleyball.',
    howToJoin: 'Submit the Sports Joining Form and appear for selection trials at the Volleyball Courts.',
    whatYouGet: 'Court & regulation net access, multi-sport event participation, and 50% sponsored inter-college tournament travel.',
    howItOperates: 'Whole-day open court access plus 2:00 PM – 4:00 PM coached sets; separate fee for personal coaching.',
    terms: 'Wear proper sports attire (lower/t-shirt/shorts) and remove watches or rings before entering the court.',
    keywords: 'volleyball net spike court team outdoor'
  },
  {
    id: 'cricket',
    name: 'Cricket',
    icon: '🏏',
    filterCategory: 'field-court',
    categoryLabel: 'FIELD TEAM · TURF PITCH & NETS',
    image: 'images/sports/cricket.jpg',
    coachId: 'coach-vikram',
    venue: 'Main Cricket Ground & Practice Nets',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Turf Pitch & Nets', '20-Over Fixtures'],
    summary: 'Full-scale campus cricket featuring dedicated practice nets and a turf pitch for leather-ball matches. Trains batting technique, bowling accuracy, and 20-over squad fixtures.',
    description: 'Complete campus cricket programme running structured batting/bowling nets and 20-over practice fixtures. Designed for both recreational cricketers and inter-college team selections.',
    howToPlay: 'Two teams of 11 players alternate between batting and bowling/fielding over fixed overs (typically 20 overs per side). Batters score runs while bowlers aim to take 10 wickets or restrict runs.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or shorts), cricket spikes/turf shoes, personal bat, gloves, pads, helmet, and abdominal guard.',
    howToJoin: 'Register via the Sports Joining Form and appear for batting, bowling, or wicket-keeping trials (Aug–Mar).',
    whatYouGet: 'Turf pitch & nets access, Nodal → State → MP West Zone/All-India representation under Govt. rules, and 50% trip sponsorship.',
    howItOperates: 'Whole-day ground availability and 2:00 PM – 4:00 PM trial/squad drills; personal coaching carries a separate fee.',
    terms: 'Proper sports wear, helmet, and abdominal guard are strictly compulsory during leather-ball net sessions.',
    keywords: 'cricket ground pitch nets bat ball team'
  },
  {
    id: 'football',
    name: 'Football',
    icon: '⚽',
    filterCategory: 'field-court',
    categoryLabel: 'FIELD TEAM · FULL-SIZE PITCH',
    image: 'images/sports/football.svg',
    coachId: 'coach-vikram',
    venue: 'Campus Football Field',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Full-Size Field', '7v7 & 11v11 Play'],
    summary: 'Full-field 11-a-side football focused on stamina, crisp passing triangles, and tactical positioning. Runs daily conditioning and match-play sessions on the campus ground.',
    description: 'High-energy campus football combining ball mastery, rondo drills, set-piece tactics, and full-field 11v11 endurance. Prepares students for Nodal, State, and inter-college leagues.',
    howToPlay: 'Two teams of 11 players (including goalkeepers) play two 45-minute halves using feet, head, and torso—no hands outside the keeper box—to score goals into the opponent’s net.',
    requiredEquipment: 'Sports wear (t-shirt, shorts, or track lower), football studs/turf boots, long socks, shin guards, and personal football.',
    howToJoin: 'Submit the Sports Joining Form with College ID and join selection trials on the Football Field.',
    whatYouGet: 'Full-size football pitch & goal nets, multi-sport attendance, and 50% sponsored official tournament trips.',
    howItOperates: 'Whole-day pitch access and 2:00 PM – 4:00 PM tactical scrimmages; separate fee for personal coaching.',
    terms: 'Sports wear and shin guards are mandatory during scrimmages; metal-screw studs are not permitted.',
    keywords: 'football soccer field ground goal studs team'
  },
  {
    id: 'table-tennis',
    name: 'Table Tennis',
    icon: '🏓',
    filterCategory: 'racket-cue',
    categoryLabel: 'RACKET & CUE · INDOOR TT HALL',
    image: 'images/sports/table-tennis.jpg',
    coachId: 'coach-vikram',
    venue: 'Indoor Recreation & TT Hall',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['ITTF Tables', 'Indoor Hall Access'],
    summary: 'High-reflex indoor table tennis played on ITTF-grade tables across campus hours. Ideal for mastering spin serves, loops, and fast singles or doubles rallies.',
    description: 'Precision spin and reflex training inside the Indoor Recreation & TT Hall. Students can enjoy quick challenge matches or compete in trials for college representation.',
    howToPlay: 'Played as singles or doubles in best-of-5 games to 11 points. Players alternate 2 serves each, tossing the ball cleanly behind the end line so it bounces once on each side.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or shorts), non-marking indoor sports shoes, and personal TT paddle/bat with 40+mm balls.',
    howToJoin: 'Show your College ID at the Sports Office and submit the Sports Joining Form for Aug–Mar trials.',
    whatYouGet: 'Tournament-grade tables, nets, campus ladder play, and 50% sponsored Nodal/State/West Zone travel.',
    howItOperates: 'Open all day and dedicated 2:00 PM – 4:00 PM training; personal coaching requires a separate fee.',
    terms: 'Sports attire and indoor shoes are required; never sit or lean on TT tables.',
    keywords: 'table tennis ping pong paddle indoor hall'
  },
  {
    id: 'lawn-tennis',
    name: 'Lawn Tennis',
    icon: '🎾',
    filterCategory: 'racket-cue',
    categoryLabel: 'RACKET & CUE · OUTDOOR HARDCOURT',
    image: 'images/sports/lawn-tennis.jpg',
    coachId: 'coach-vikram',
    venue: 'Campus Tennis Courts',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Synthetic Hardcourt', 'Singles & Doubles'],
    summary: 'Outdoor synthetic hardcourt tennis covering baseline rallies, topspin strokes, and doubles sets. Open for both skill clinics and competitive match play.',
    description: 'Technical stroke coaching and match play on synthetic campus hardcourts. Builds serve mechanics, forehand/backhand consistency, and net volley reactions.',
    howToPlay: 'Players win points (15, 30, 40, Game) to capture 6-game sets (best of 3 sets). The ball may bounce at most once before return inside the singles or doubles court lines.',
    requiredEquipment: 'Sports wear (t-shirt, lower, or shorts), flat non-marking tennis shoes, personal tennis racket, and tennis balls.',
    howToJoin: 'Register via the Sports Joining Form and appear for selection trials (contact Sports Faculty to join in between).',
    whatYouGet: 'Hardcourt & net access, multi-sport eligibility, and 50% sponsored inter-college tournament trips.',
    howItOperates: 'Whole-day open court slots and 2:00 PM – 4:00 PM practice; separate fee for personal coaching.',
    terms: 'Sports attire and flat non-marking court shoes are strictly mandatory to protect the synthetic surface.',
    keywords: 'lawn tennis court racket serve hardcourt'
  },
  {
    id: 'boxing',
    name: 'Boxing',
    icon: '🥊',
    filterCategory: 'precision-mind',
    categoryLabel: 'COMBAT · INDOOR BOXING RING',
    image: 'images/sports/boxing.jpg',
    coachId: 'coach-vinay',
    venue: 'Combat & Boxing Hall (Sports Complex)',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Boxing Ring', 'Medical & Safety First'],
    summary: 'Disciplined amateur boxing training featuring a full-size ring, heavy bags, and footwork drills. Develops explosive stamina, guard discipline, and weight-class ring readiness.',
    description: 'Structured amateur boxing inside the Combat & Boxing Hall emphasizing footwork, defensive guard, heavy-bag conditioning, and supervised technical sparring.',
    howToPlay: 'Amateur bouts consist of three 2- or 3-minute rounds scored on clean legal punches landed to the front/sides of the head and torso above the belt, judged by weight category.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or boxing shorts), personal cotton hand-wraps, custom mouthguard, boxing gloves, and boxing shoes.',
    howToJoin: 'Submit the Sports Joining Form with College ID and medical fitness declaration for trials.',
    whatYouGet: 'Full-size boxing ring, heavy & speed bags, supervised coaching, and 50% sponsored Govt.-guided tournament trips.',
    howItOperates: 'Supervised ring/bag conditioning during open hours & 2:00 PM – 4:00 PM; personal coaching carries a separate fee.',
    terms: 'Zero unsupervised sparring; students must wear sports attire, wraps, and mouthguard inside the ring.',
    keywords: 'boxing ring gloves punching bag combat fitness'
  },
  {
    id: 'squash',
    name: 'Squash',
    icon: '🟡',
    filterCategory: 'racket-cue',
    categoryLabel: 'RACKET & CUE · GLASS-BACK COURT',
    image: 'images/sports/squash.svg',
    coachId: 'coach-vikram',
    venue: 'Indoor Squash Court',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Glass-Back Court', '30-Min Pair Slots'],
    summary: 'Explosive indoor wall-racket sport played inside our glass-back wooden squash court. Delivers intense cardio fitness, sharp reflexes, and precision boast and drop-shot control.',
    description: 'High-intensity indoor squash combining fast court movement, solo ghosting drills, and competitive 1v1 matches inside the glass-back Squash Court.',
    howToPlay: 'Two players take turns hitting the rubber ball onto the front wall above the tin and below the out-line, allowing at most one bounce on the floor. Played best-of-5 games to 11 points.',
    requiredEquipment: 'Sports wear (lower, t-shirt, or shorts), non-marking gum-sole indoor shoes, personal squash racket, squash balls, and eyewear.',
    howToJoin: 'Submit the Sports Joining Form at the Sports Office and complete a court shoe & trial check.',
    whatYouGet: 'Glass-back wooden squash court access, inter-college trials, and 50% sponsored outstation trips.',
    howItOperates: 'Open all day in 30-min pair slots plus 2:00 PM – 4:00 PM training; separate fee for personal coaching.',
    terms: 'Sports wear, non-marking soles, and protective squash eyewear are compulsory on court.',
    keywords: 'squash indoor court racket wooden floor'
  },
  {
    id: 'billiards',
    name: 'Billiards & Snooker',
    icon: '🎱',
    filterCategory: 'racket-cue',
    categoryLabel: 'RACKET & CUE · INDOOR CUE ROOM',
    image: 'images/sports/billiards.svg',
    coachId: 'coach-vikram',
    venue: 'Indoor Cue Sports Lounge',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Baize Tables', '45-Min Frame Slots'],
    summary: 'Calm, focused cue-sports lounge equipped with standard green-baize tables for billiards and snooker. Ideal for developing cue alignment, spin control, and break-building strategy.',
    description: 'Precision English billiards and snooker inside the Indoor Cue Sports Lounge, offering students a quiet space to refine cue balance, safety play, and frame strategy.',
    howToPlay: 'Using the cue stick to strike the white cue ball, players pot red (1 pt) and colored balls (2–7 pts) in snooker, or score cannons, in-offs, and hazards in billiards.',
    requiredEquipment: 'Proper sports wear (lower & t-shirt) and personal cue stick or cue glove for regular/squad players.',
    howToJoin: 'Register at the Sports Office with College ID and complete a 15-minute table-care briefing.',
    whatYouGet: 'Standard baize tables, inter-college trials, and 50% sponsored tournament representation.',
    howItOperates: '45-minute frame bookings during open hours and 2:00 PM – 4:00 PM; food and drinks are prohibited near tables.',
    terms: 'Do not sit on table rails or damage the baize cloth with steep cue angles; report tip wear immediately.',
    keywords: 'billiards snooker pool cue table indoor'
  },
  {
    id: 'chess',
    name: 'Chess',
    icon: '♟',
    filterCategory: 'precision-mind',
    categoryLabel: 'MIND SPORT · TOURNAMENT HALL',
    image: 'images/sports/chess.svg',
    coachId: 'coach-vinay',
    venue: 'Indoor Mind-Sports & Seminar Room',
    timings: 'Whole day & 2:00 PM – 4:00 PM',
    cardHighlights: ['Boards & Digital Clocks', 'Swiss Rating Ladder'],
    summary: 'Competitive classical, rapid, and blitz chess played with Staunton sets and digital tournament clocks. Sharpens opening theory, tactical calculation, and composure under clock pressure.',
    description: 'Strategic mind-sport training inside the Indoor Mind-Sports Hall featuring daily rapid/blitz games, endgame study, and Swiss-system campus tournaments.',
    howToPlay: 'Two players move 16 pieces each across an 8×8 board aiming to checkmate the opponent’s King while managing their time on a digital chess clock.',
    requiredEquipment: 'Bring a pen and notebook for tournament game notation; personal travel board optional.',
    howToJoin: 'Submit the Sports Joining Form with College ID to enter the campus Swiss ladder and Aug–Mar trials.',
    whatYouGet: 'Staunton boards, digital clocks, multi-sport event access, and 50% sponsored Nodal → State → All-India travel.',
    howItOperates: 'Whole-day open hall play plus 2:00 PM – 4:00 PM rated pairings; separate fee for personal coaching.',
    terms: 'Maintain hall silence, press clocks gently with the moving hand only, and store pieces neatly after play.',
    keywords: 'chess board clock tournament mind sport indoor'
  }
];

function getTeacherById(id) {
  return sportsTeachers.find(teacher => teacher.id === id);
}

function getSportById(id) {
  return collegeSports.find(sport => sport.id === id);
}

function renderCoaches() {
  const container = document.getElementById('coachGrid');
  if (!container) return;

  container.innerHTML = sportsTeachers.map((coach, idx) => {
    const primaryPills = coach.primarySports.slice(0, 3).map(sportId => {
      const sport = getSportById(sportId);
      return sport
        ? `<button type="button" class="coach-sport-pill" data-open-sport="${sport.id}">${escapeHtml(sport.icon)} ${escapeHtml(sport.name)}</button>`
        : '';
    }).join('');
    const overallPill = coach.handlesAllSports
      ? `<span class="coach-overall-pill">${coach.primarySports.length ? '+ Overall All 12 Sports' : 'Oversees All 12 Sports'}</span>`
      : '';
    const badgesHtml = coach.badges.map(b => `<span class="coach-cred-chip">${escapeHtml(b)}</span>`).join('');
    const contactHtml = coach.phone
      ? `<a class="coach-phone-link" href="tel:${escapeHtml(coach.phone)}" onclick="event.stopPropagation()">📞 ${escapeHtml(coach.phone)}</a>`
      : `<span class="coach-venue-tag">⌖ ${escapeHtml(coach.venue)}</span>`;

    return `
      <article class="coach-card searchable" data-coach-id="${coach.id}" data-search="${escapeHtml(coach.keywords)}">
        <div class="coach-card-top">
          <div class="coach-avatar-slot" title="Add ${escapeHtml(coach.photo)} later">
            <span class="coach-initials">${escapeHtml(coach.initials)}</span>
            <img src="${coach.photo}" alt="${escapeHtml(coach.name)}" loading="lazy" onerror="this.style.display='none'">
          </div>
          <div class="coach-head-meta">
            <span class="coach-rank-num">0${idx + 1} · FACULTY</span>
            <span class="place-label">${escapeHtml(coach.role)}</span>
            <h3>${escapeHtml(coach.name)}</h3>
            <p class="coach-exp-line">${escapeHtml(coach.experience)}</p>
          </div>
        </div>
        <div class="coach-body">
          <div class="coach-cred-row">${badgesHtml}</div>
          <p class="coach-desc">${escapeHtml(coach.description)}</p>
          <div class="coach-sport-pills">
            ${primaryPills}
            ${overallPill}
          </div>
          <div class="coach-footer">
            ${contactHtml}
            <strong>Full profile →</strong>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderSports() {
  const container = document.getElementById('sportGrid');
  if (!container) return;

  container.innerHTML = collegeSports.map(sport => {
    const coach = getTeacherById(sport.coachId);
    const coachName = coach ? coach.name : 'Sports Faculty';
    const tagsHtml = (sport.cardHighlights || ['Whole Day / 2–4 PM', 'Campus Facility'])
      .map(tag => `<span>${escapeHtml(tag)}</span>`)
      .join('');

    return `
      <article class="sport-card searchable"
        data-sport-id="${sport.id}"
        data-sport-category="${sport.filterCategory}"
        data-search="${escapeHtml(`${sport.name} ${sport.keywords} ${coachName}`)}">
        <div class="sport-card-media">
          <img src="${sport.image}" alt="${escapeHtml(sport.name)}" loading="lazy" onerror="this.style.display='none'">
          <span class="sport-cat-pill">${escapeHtml(sport.categoryLabel.split('·')[0].trim())}</span>
          <span class="sport-icon-badge" aria-hidden="true">${sport.icon}</span>
          <div class="sport-media-title">
            <h3>${escapeHtml(sport.name)}</h3>
            <small>⌖ ${escapeHtml(sport.venue)}</small>
          </div>
        </div>
        <div class="sport-card-body">
          <p>${escapeHtml(sport.summary)}</p>
          <div class="sport-quick-tags">${tagsHtml}</div>
          <div class="sport-card-footer">
            <span>Lead: ${escapeHtml(coachName)}</span>
            <strong>Joining &amp; Gear →</strong>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

renderCoaches();
renderSports();

const sportModal = document.getElementById('sportModal');
const coachModal = document.getElementById('coachModal');

function openModal(modal) {
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function openSportModal(sportId) {
  const sport = getSportById(sportId);
  if (!sport || !sportModal) return;

  const teacher1 = getTeacherById('coach-vinay');
  const teacher2 = getTeacherById('coach-vikram');
  const leadCoach = getTeacherById(sport.coachId);

  document.getElementById('sportModalImg').src = sport.image;
  document.getElementById('sportModalImg').alt = sport.name;
  document.getElementById('sportModalBadge').textContent = `${sport.icon} ${sport.timings}`;
  document.getElementById('sportModalCategory').textContent = sport.categoryLabel;
  document.getElementById('sportModalTitle').textContent = sport.name;
  document.getElementById('sportModalSummary').textContent = sport.description;
  document.getElementById('sportModalVenue').textContent = `⌖ ${sport.venue}`;

  const coachStrip = document.getElementById('sportModalCoach');
  const contactCards = [teacher1, teacher2].filter(Boolean).map((t, idx) => {
    const isLead = leadCoach && leadCoach.id === t.id;
    return `
      <div class="sport-contact-person">
        <div class="sport-modal-coach-info">
          <div class="sport-modal-coach-thumb">
            <span>${escapeHtml(t.initials)}</span>
            <img src="${t.photo}" alt="${escapeHtml(t.name)}" onerror="this.style.display='none'">
          </div>
          <div>
            <strong>${escapeHtml(t.name)}${isLead ? ' · Lead' : ''}</strong>
            <span>${idx === 0 ? '1st Teacher · NIS Coach' : '2nd Teacher · Sports Officer'}</span>
          </div>
        </div>
        <div class="sport-contact-actions">
          ${t.phone ? `<a class="sport-call-pill" href="tel:${escapeHtml(t.phone)}">📞 ${escapeHtml(t.phone)}</a>` : ''}
          <button type="button" class="sport-coach-jump" data-jump-coach="${t.id}">Profile →</button>
        </div>
      </div>
    `;
  }).join('');

  coachStrip.innerHTML = `
    <span class="place-label">SPORTS CONTACTS FOR ENQUIRY &amp; JOINING</span>
    <div class="sport-contacts-grid">${contactCards}</div>
  `;

  document.getElementById('sportModalDetails').innerHTML = `
    <div class="sport-detail-box sport-detail-box--play">
      <strong>How to play</strong>
      <p>${escapeHtml(sport.howToPlay)}</p>
    </div>
    <div class="sport-detail-box sport-detail-box--buy">
      <strong>Required equipment &amp; sports attire</strong>
      <p>${escapeHtml(sport.requiredEquipment)}</p>
    </div>
    <div class="sport-detail-box sport-detail-box--join">
      <strong>How to join</strong>
      <p>${escapeHtml(sport.howToJoin)}</p>
    </div>
    <div class="sport-detail-box sport-detail-box--get">
      <strong>What you get from college</strong>
      <p>${escapeHtml(sport.whatYouGet)}</p>
    </div>
    <div class="sport-detail-box sport-detail-box--ops sport-detail-box--wide">
      <strong>How it operates &amp; timings</strong>
      <p>${escapeHtml(sport.howItOperates)} (${escapeHtml(sport.timings)})</p>
    </div>
  `;

  document.getElementById('sportModalTerms').innerHTML =
    `<strong>Terms &amp; Attire Rule:</strong> ${escapeHtml(sport.terms)}`;

  openModal(sportModal);
}

function openCoachModal(coachId) {
  const coach = getTeacherById(coachId);
  if (!coach || !coachModal) return;

  const coachModalAvatar = document.getElementById('coachModalAvatar');
  if (coachModalAvatar) coachModalAvatar.dataset.initials = coach.initials;
  const coachModalImg = document.getElementById('coachModalImg');
  coachModalImg.style.display = 'block';
  coachModalImg.src = coach.photo;
  coachModalImg.alt = coach.name;

  document.getElementById('coachModalRole').textContent = coach.role;
  document.getElementById('coachModalName').textContent = coach.name;
  document.getElementById('coachModalNiche').textContent = `Focus: ${coach.niche}`;
  document.getElementById('coachModalBadges').innerHTML = coach.badges
    .map(b => `<span>${escapeHtml(b)}</span>`)
    .join('');
  document.getElementById('coachModalBio').textContent = coach.description;
  document.getElementById('coachModalFacts').innerHTML = `
    <div><strong>Experience / Designation</strong>${escapeHtml(coach.experience)}</div>
    <div><strong>Contact Number</strong>${coach.phone ? escapeHtml(coach.phone) : 'Visit Physical Education Dept.'}</div>
    <div><strong>Availability</strong>${escapeHtml(coach.officeHours)}</div>
    <div><strong>Primary Location</strong>${escapeHtml(coach.venue)}</div>
  `;

  const handledList = coach.primarySports.length ? coach.primarySports : collegeSports.map(s => s.id);
  document.getElementById('coachModalSports').innerHTML = handledList.map(sportId => {
    const sport = getSportById(sportId);
    return sport
      ? `<button type="button" class="coach-sport-pill" data-jump-sport="${sport.id}">${escapeHtml(sport.icon)} ${escapeHtml(sport.name)} →</button>`
      : '';
  }).join('');
  document.getElementById('coachModalOffice').textContent = `⌖ ${coach.venue}`;

  const callBtn = document.getElementById('coachModalCall');
  if (coach.phone) {
    callBtn.href = `tel:${coach.phone}`;
    callBtn.textContent = `Call ${coach.phone} ↗`;
    callBtn.style.display = 'inline-flex';
  } else {
    callBtn.style.display = 'none';
  }

  openModal(coachModal);
}

document.getElementById('coachGrid')?.addEventListener('click', event => {
  const sportPill = event.target.closest('[data-open-sport]');
  if (sportPill) {
    event.stopPropagation();
    openSportModal(sportPill.dataset.openSport);
    return;
  }
  const card = event.target.closest('.coach-card');
  if (card) openCoachModal(card.dataset.coachId);
});

document.getElementById('sportGrid')?.addEventListener('click', event => {
  const card = event.target.closest('.sport-card');
  if (card) openSportModal(card.dataset.sportId);
});

document.getElementById('sportModalCoach')?.addEventListener('click', event => {
  const btn = event.target.closest('[data-jump-coach]');
  if (btn) {
    closeModal(sportModal);
    openCoachModal(btn.dataset.jumpCoach);
  }
});

document.getElementById('coachModalSports')?.addEventListener('click', event => {
  const btn = event.target.closest('[data-jump-sport]');
  if (btn) {
    closeModal(coachModal);
    openSportModal(btn.dataset.jumpSport);
  }
});

document.getElementById('closeSportModal')?.addEventListener('click', () => closeModal(sportModal));
document.getElementById('sportModalGuideBtn')?.addEventListener('click', () => closeModal(sportModal));
sportModal?.addEventListener('click', event => {
  if (event.target === sportModal) closeModal(sportModal);
});

document.getElementById('closeCoachModal')?.addEventListener('click', () => closeModal(coachModal));
coachModal?.addEventListener('click', event => {
  if (event.target === coachModal) closeModal(coachModal);
});

// Filter the 12 sport cards by category.
document.querySelectorAll('.sport-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.sport-chip').forEach(item => item.classList.toggle('selected', item === chip));
  const filter = chip.dataset.sportFilter;
  let visibleCount = 0;
  document.querySelectorAll('.sport-card').forEach(card => {
    const show = filter === 'all' || card.dataset.sportCategory === filter;
    card.classList.toggle('hidden', !show);
    if (show) visibleCount++;
  });
  const countBadge = document.getElementById('sportCountBadge');
  if (countBadge) countBadge.textContent = `${String(visibleCount).padStart(2, '0')} SPORTS`;
}));

// ============================================================================
// ANTI-RAGGING SQUAD (IPS College of Technology & Management, Gwalior)
// ============================================================================
const antiRaggingSquad = [
  { sno: '01', name: 'Mr. Raju Sharma', position: 'Chairperson', college: 'CTM (CS)', group: 'ctm', phone: '9826195010' },
  { sno: '02', name: 'Dr. Bharat Tyagi', position: 'Member', college: 'Pharmacy', group: 'pharmacy', phone: '9200560156' },
  { sno: '03', name: 'Dr. Sandeep Jain', position: 'Member', college: 'Pharmacy', group: 'pharmacy', phone: '9826579158' },
  { sno: '04', name: 'Dr. Kapil Tiwari', position: 'Member', college: 'Education', group: 'education', phone: '9993068880' },
  { sno: '05', name: 'Dr. Jitendra Shrivastava', position: 'Member', college: 'Education', group: 'education', phone: '8718805029' },
  { sno: '06', name: 'Dr. Seema Kushwah', position: 'Member', college: 'Education', group: 'education', phone: '9926239226' },
  { sno: '07', name: 'Mr. Shatrughan Mishra', position: 'Member', college: 'CTM (ME)', group: 'ctm', phone: '7000712510' },
  { sno: '08', name: 'Mr. Vineet Raj Singh', position: 'Member', college: 'CTM (CSE)', group: 'ctm', phone: '9131138596' },
  { sno: '09', name: 'Ms. Pratima Kushwah', position: 'Member', college: 'CTM (EE)', group: 'ctm', phone: '7987229539' },
  { sno: '10', name: 'Mr. Vinay Kumar Yadav', position: 'Member', college: 'CTM (Sports)', group: 'ctm', phone: '8821966600' },
  { sno: '11', name: 'Mr. Radha Raman Tiwari', position: 'Member', college: 'Pharmacy', group: 'pharmacy', phone: '9407412204' },
  { sno: '12', name: 'Mr. Aman Shrivastava', position: 'Member', college: 'Pharmacy', group: 'pharmacy', phone: '9926456940' }
];

function renderAntiRaggingSquad() {
  const container = document.getElementById('squadGrid');
  if (!container) return;

  container.innerHTML = antiRaggingSquad.map(member => {
    const isChair = member.position.toLowerCase() === 'chairperson';
    return `
      <article class="squad-card searchable${isChair ? ' squad-card--chair' : ''}"
        data-squad-group="${member.group}"
        data-search="${escapeHtml(`anti ragging squad ${member.name} ${member.position} ${member.college} ${member.phone}`)}">
        <div class="squad-card-top">
          <span class="squad-sno">${member.sno}</span>
          <span class="squad-role-badge${isChair ? ' is-chair' : ''}">${escapeHtml(member.position)}</span>
          <span class="squad-dept-pill">${escapeHtml(member.college)}</span>
        </div>
        <h3>${escapeHtml(member.name)}</h3>
        <div class="squad-card-footer">
          <a class="squad-call-btn" href="tel:${escapeHtml(member.phone)}">📞 ${escapeHtml(member.phone)}</a>
        </div>
      </article>
    `;
  }).join('');
}

renderAntiRaggingSquad();

document.querySelectorAll('.squad-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.squad-chip').forEach(item => item.classList.toggle('selected', item === chip));
  const filter = chip.dataset.squadFilter;
  let visibleCount = 0;
  document.querySelectorAll('.squad-card').forEach(card => {
    const show = filter === 'all' || card.dataset.squadGroup === filter;
    card.classList.toggle('hidden', !show);
    if (show) visibleCount++;
  });
  const countBadge = document.getElementById('squadCountBadge');
  if (countBadge) countBadge.textContent = `${String(visibleCount).padStart(2, '0')} MEMBERS`;
}));

const CAMPUS_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/vm2GPCc6bBrRjVhCA';

function updateMap(place) {
  document.querySelectorAll('.map-building').forEach(building => {
    building.classList.toggle('highlight', building.dataset.mapPlace === place);
  });
  const message = document.getElementById('routeMessage');
  if (!place) {
    message.textContent = 'Choose a destination or switch to Live Google Map to navigate IPS Gwalior.';
    return;
  }

  const building = campusBuildings.find(b => b.mapDestination === place || b.name === place);
  const metaText = building
    ? `${escapeHtml(building.zone)} · ${escapeHtml(building.timings)} (${escapeHtml(building.highlights)})`
    : 'IPS Group of Colleges, Shivpuri Link Road, Gwalior';

  message.innerHTML = `<strong>${escapeHtml(place)}</strong><br>${metaText}<br><a href="${CAMPUS_GOOGLE_MAPS_URL}" target="_blank" rel="noopener" style="color:var(--tangerine-dark);font-weight:700;">Open campus pin in Google Maps ↗</a>`;
}

document.querySelectorAll('.map-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mapMode;
    document.querySelectorAll('.map-mode-btn').forEach(b => {
      const active = b === btn;
      b.classList.toggle('selected', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.getElementById('mapLayoutView')?.classList.toggle('hidden', mode !== 'layout');
    document.getElementById('mapGoogleView')?.classList.toggle('hidden', mode !== 'google');
  });
});
document.getElementById('findRoute').addEventListener('click', () => {
  const place = document.getElementById('mapTo').value;
  if (!place) {
    document.getElementById('routeMessage').textContent = 'Please choose a destination first.';
    return;
  }
  updateMap(place);
});
document.querySelectorAll('.map-building').forEach(building => {
  building.addEventListener('click', () => {
    const place = building.dataset.mapPlace;
    document.getElementById('mapTo').value = place;
    updateMap(place);
  });
});

// Friendly demo chatbot: edit these answers or connect a real chatbot API later.
const chatPanel = document.getElementById('chatPanel');
const chatMessages = document.getElementById('chatMessages');
function toggleChat(force) {
  const open = force ?? !chatPanel.classList.contains('open');
  chatPanel.classList.toggle('open', open);
  chatPanel.setAttribute('aria-hidden', String(!open));
  if (open) document.getElementById('chatInput').focus();
}
document.getElementById('chatLauncher').addEventListener('click', () => toggleChat());
document.getElementById('closeChat').addEventListener('click', () => toggleChat(false));

function addMessage(text, sender = 'bot') {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble${sender === 'user' ? ' user' : ''}`;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function getAnswer(question) {
  const q = question.toLowerCase();
  if (/scholar|fee|financial|aid/.test(q)) return 'For scholarship help, contact [Name of scholarship coordinator] at [office and hours]. Replace this sample with your verified contact details.';
  if (/librar|book|delnet/.test(q)) return 'The Central Library (IPS-CTM) is open 9:30 AM – 4:00 PM on weekdays and weekend days (except Institute holidays), with 25,091+ textbooks, DELNET e-resources, and a quiet reading hall.';
  if (/map|where|find|direction|building/.test(q)) return 'Open Campus Buildings for photos and details of all 8 campus locations, or Campus Map to highlight any building on the layout.';
  if (/hostel|mess|meal|food|cafeteria|warden/.test(q)) return 'Open Hostel in the sidebar for boys-only 1st & 2nd year room details, Wi-Fi, 24/7 electricity, Warden contact, the printable IPS Hostel Admission Form, and the 7-day mess menu (with 5:00 PM tea).';
  if (/sport|game|team|join|coach|cricket|football|badminton|shooting|boxing|chess|squash|billiards|tennis|volleyball|basketball/.test(q)) return 'Open Sports to browse all 12 clickable sports (Badminton, 10m Shooting, Basketball, Volleyball, Cricket, Football, Table Tennis, Lawn Tennis, Boxing, Squash, Billiards & Chess), meet our 3 sports faculty, and print the Joining or Terms forms.';
  if (/club|societ|event/.test(q)) return 'Open Academics to see clubs, events and joining information. Replace the sample cards with your current campus listings.';
  if (/dignitar|director|principal|faculty|teacher|staff|librarian|shobha|tyagi|anurag|sandeep|rama/.test(q)) return 'Open Dignitaries in the sidebar to browse Executive Management, Principals, Heads, Teaching Faculty, Library & Sports staff, and all 6 Governing Bodies.';
  if (/achiev|award|naac|patent|rank|topper|gate|nptel|mou|research/.test(q)) return 'Open Academics → Achievements to see NAAC accreditations, MHRD Digital India Rank #9, RGPV/Jiwaji toppers, GATE AIRs, 7 published patents, and industry MoUs.';
  if (/recruit|place|compan|job|package|tcs|wipro|infosys|cipla|jaro|byju/.test(q)) return 'Open Academics → Our Recruiters to browse 80+ verified recruiters across IT, Core/Auto, Pharma, Management/Finance, and EdTech & Defence.';
  if (/course|degree|btech|mtech|pharm|mba|bba|bcom|bca|pgdca|bsc|bed|med|bped|mped|btm|eligib|intake/.test(q)) return 'Open Academics in the sidebar for all 18 verified courses across Engineering, Pharmacy, Education, Management & Commerce, and Computer & Science.';
  if (/ragging|squad|bully|safety|support|snehika|tc|narendra|atul|kaushik|wellness|rahul|khanna/.test(q)) return 'Open Student Support in the sidebar for Mr. Narendra (Scholarships), Mrs. Snehika Shrivastav (TC), Mr. Rahul Khanna (Assistant Professor & Hostel Warden · 7989271914), Dr. Atul Kaushik (Wellness · 8718805016), and the Anti-Ragging Squad.';
  return 'I can help with campus buildings, maps, academics, scholarships, clubs, sports and hostel information. Try asking about one of those topics.';
}
function sendChat(text) {
  const input = document.getElementById('chatInput');
  const question = (text || input.value).trim();
  if (!question) return;
  addMessage(question, 'user');
  input.value = '';
  window.setTimeout(() => addMessage(getAnswer(question)), 180);
}
document.getElementById('chatForm').addEventListener('submit', event => {
  event.preventDefault();
  sendChat();
});
document.querySelectorAll('.chat-suggestions button').forEach(button => {
  button.addEventListener('click', () => sendChat(button.dataset.question));
});

// The profile button is intentionally a visual demo, not a real login system.
document.querySelector('.profile-button').addEventListener('click', () => {
  showToast('Student profile is a visual demo. Real sign-in needs a secure backend.');
});
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3000);
}
