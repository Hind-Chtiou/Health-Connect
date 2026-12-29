/* HEALTH CONNECT — demo data. Everything the pages render comes from here. */
window.HC = (function () {
  const img = (name, w) => `img/${name}-${w || 800}.jpg`;

  const specialties = [
    { id: 'general', name: 'General medicine', icon: 'stethoscope', count: 128 },
    { id: 'cardiology', name: 'Cardiology', icon: 'heart', count: 42 },
    { id: 'pediatrics', name: 'Pediatrics', icon: 'baby', count: 36 },
    { id: 'dermatology', name: 'Dermatology', icon: 'sparkle', count: 29 },
    { id: 'neurology', name: 'Neurology', icon: 'brain', count: 18 },
    { id: 'orthopedics', name: 'Orthopedics', icon: 'bone', count: 24 },
    { id: 'dentistry', name: 'Dentistry', icon: 'tooth', count: 51 },
    { id: 'psychology', name: 'Mental health', icon: 'mind', count: 33 }
  ];

  const doctors = [
    {
      id: 'salma-bennani', name: 'Dr. Salma Bennani', specialty: 'cardiology', specialtyName: 'Cardiologist',
      clinic: 'Clinique Al Manar', area: 'Belfaa', city: 'Belfaa et Massa',
      rating: 4.9, reviews: 214, price: 400, photo: 'doc-1', next: 'Today, 17:30',
      languages: ['Arabic', 'French', 'English'], years: 14,
      tags: ['Hypertension', 'Echocardiography', 'Preventive cardiology'],
      bio: 'Consultant cardiologist with 14 years of practice in Belfaa et Massa. Focuses on prevention and long-term follow-up for patients living with hypertension or a family history of heart disease.',
      education: ['MD, Université Ibn Zohr, Agadir', 'Residency in Cardiology, CHU Ibn Rochd', 'Fellowship, Hôpital Pitié-Salpêtrière, Paris'],
      insurance: ['CNSS', 'CNOPS', 'AXA', 'Saham'],
      address: 'Route de Massa, Belfaa, Belfaa et Massa'
    },
    {
      id: 'youssef-el-amrani', name: 'Dr. Youssef El Amrani', specialty: 'general', specialtyName: 'General practitioner',
      clinic: 'Cabinet Biougra Santé', area: 'Massa', city: 'Belfaa et Massa',
      rating: 4.8, reviews: 386, price: 250, photo: 'doc-2', next: 'Today, 15:00',
      languages: ['Arabic', 'French'], years: 9,
      tags: ['Family medicine', 'Chronic care', 'Health check-ups'],
      bio: 'Family doctor seeing adults and children for everyday care, follow-up of chronic conditions and annual check-ups. Known for same-day appointments and clear explanations.',
      education: ['MD, Université Mohammed V, Rabat', 'Diploma in Family Medicine, Université de Bordeaux'],
      insurance: ['CNSS', 'CNOPS', 'Wafa Assurance'],
      address: 'Avenue Hassan II, Biougra, Belfaa et Massa'
    },
    {
      id: 'karim-haddad', name: 'Dr. Karim Haddad', specialty: 'neurology', specialtyName: 'Neurologist',
      clinic: 'Centre Neuro Souss', area: 'Aït Amira', city: 'Belfaa et Massa',
      rating: 4.7, reviews: 143, price: 500, photo: 'doc-3', next: 'Tomorrow, 09:20',
      languages: ['Arabic', 'French', 'English'], years: 16,
      tags: ['Migraine', 'Epilepsy', 'Sleep disorders'],
      bio: 'Neurologist treating migraine, epilepsy and sleep disorders. Runs a dedicated migraine clinic and works with a neurophysiology lab on site.',
      education: ['MD, Université Ibn Zohr, Agadir', 'Specialisation in Neurology, CHU Ibn Rochd', 'Master in Sleep Medicine, Lyon'],
      insurance: ['CNOPS', 'AXA', 'Allianz'],
      address: 'Rue Ibn Battouta, Aït Amira, Belfaa et Massa'
    },
    {
      id: 'imane-cherkaoui', name: 'Dr. Imane Cherkaoui', specialty: 'pediatrics', specialtyName: 'Pediatrician',
      clinic: 'Espace Enfance Massa', area: 'Biougra', city: 'Belfaa et Massa',
      rating: 5.0, reviews: 298, price: 300, photo: 'doc-4', next: 'Today, 18:10',
      languages: ['Arabic', 'French', 'English', 'Spanish'], years: 11,
      tags: ['Newborn care', 'Vaccination', 'Growth follow-up'],
      bio: 'Pediatrician for newborns through adolescence, with a gentle approach for first-time parents. Vaccination schedules, growth follow-up and allergy assessment.',
      education: ['MD, Université Ibn Zohr, Agadir', 'Residency in Pediatrics, Hôpital Aharrache'],
      insurance: ['CNSS', 'CNOPS', 'Saham', 'MCMA'],
      address: 'Avenue des FAR, Massa, Belfaa et Massa'
    },
    {
      id: 'omar-tazi', name: 'Dr. Omar Tazi', specialty: 'general', specialtyName: 'Internal medicine',
      clinic: 'Polyclinique Tiznit', area: 'Tiznit', city: 'Belfaa et Massa',
      rating: 4.6, reviews: 121, price: 350, photo: 'doc-5', next: 'Tomorrow, 11:40',
      languages: ['Arabic', 'French'], years: 19,
      tags: ['Diabetes', 'Respiratory care', 'Second opinion'],
      bio: 'Internal medicine specialist focused on diabetes and respiratory conditions, and a careful second opinion for complex cases.',
      education: ['MD, Université Mohammed V, Rabat', 'Specialisation in Internal Medicine, CHU Ibn Sina'],
      insurance: ['CNSS', 'CNOPS', 'Wafa Assurance'],
      address: 'Route de Tiznit, Tiznit, Belfaa et Massa'
    },
    {
      id: 'mehdi-ouazzani', name: 'Dr. Mehdi Ouazzani', specialty: 'orthopedics', specialtyName: 'Orthopedic surgeon',
      clinic: 'Clinique Atlas Orthopédie', area: 'Chtouka', city: 'Belfaa et Massa',
      rating: 4.8, reviews: 176, price: 450, photo: 'doc-6', next: 'Thu, 08:30',
      languages: ['Arabic', 'French', 'English'], years: 13,
      tags: ['Knee & shoulder', 'Sports injuries', 'Joint injection'],
      bio: 'Orthopedic surgeon specialising in knee and shoulder injuries, with a strong preference for non-surgical treatment first.',
      education: ['MD, Université Ibn Zohr, Agadir', 'Residency in Orthopedic Surgery, CHU Ibn Rochd', 'Sports Medicine Diploma, FIFA Centre'],
      insurance: ['CNOPS', 'AXA', 'Allianz'],
      address: 'Rue Al Massira, Inezgane, Belfaa et Massa'
    },
    {
      id: 'adam-berrada', name: 'Dr. Adam Berrada', specialty: 'dermatology', specialtyName: 'Dermatologist',
      clinic: 'Skin Institute Souss', area: 'Inezgane', city: 'Belfaa et Massa',
      rating: 4.7, reviews: 205, price: 380, photo: 'doc-7', next: 'Today, 16:45',
      languages: ['Arabic', 'French', 'English'], years: 8,
      tags: ['Acne', 'Eczema', 'Skin cancer screening'],
      bio: 'Dermatologist for medical and cosmetic skin care, with a special interest in acne in adults and skin cancer screening.',
      education: ['MD, Université Ibn Zohr, Agadir', 'Residency in Dermatology, CHU Ibn Rochd'],
      insurance: ['CNSS', 'CNOPS', 'Saham'],
      address: 'Avenue du Souss, Chtouka, Belfaa et Massa'
    },
    {
      id: 'nadia-alaoui', name: 'Dr. Nadia Alaoui', specialty: 'dermatology', specialtyName: 'Dermatologist',
      clinic: 'Clinique Massa Dermatologie', area: 'Biougra', city: 'Belfaa et Massa',
      rating: 4.9, reviews: 158, price: 420, photo: 'doc-8', next: 'Fri, 10:15',
      languages: ['Arabic', 'French'], years: 12,
      tags: ['Hair loss', 'Psoriasis', 'Laser treatment'],
      bio: 'Dermatologist treating hair loss, psoriasis and pigmentation, with laser treatments done in-clinic.',
      education: ['MD, Université Mohammed V, Rabat', 'Residency in Dermatology, CHU Ibn Sina'],
      insurance: ['CNOPS', 'MCMA'],
      address: 'Avenue des FAR, Massa, Belfaa et Massa'
    }
  ];

  const pharmacies = [
    { id: 'pharmacie-anfa', name: 'Pharmacie Massa Plateau', area: 'Biougra', city: 'Belfaa et Massa', photo: 'pharm-1',
      rating: 4.8, reviews: 96, distance: 0.6, open: 'Open until 21:00', hours24: false, delivery: true,
      services: ['Prescription refills', 'Baby care', 'Blood pressure check'],
      address: 'Avenue des FAR, Massa, Belfaa et Massa', phone: '+212 522 22 14 08', price: '€' },
    { id: 'pharmacie-gauthier', name: 'Pharmacie Belfaa Centrale', area: 'Belfaa', city: 'Belfaa et Massa', photo: 'pharm-2',
      rating: 4.6, reviews: 132, distance: 1.1, open: 'Open 24 hours', hours24: true, delivery: true,
      services: ['24/7', 'Emergency stock', 'Home delivery'],
      address: 'Route de Massa, Belfaa, Belfaa et Massa', phone: '+212 522 27 03 91' },
    { id: 'pharmacie-maarif', name: 'Pharmacie Biougra Santé', area: 'Massa', city: 'Belfaa et Massa', photo: 'pharm-3',
      rating: 4.7, reviews: 74, distance: 1.8, open: 'Open until 20:30', hours24: false, delivery: false,
      services: ['Compounding', 'Veterinary medicines', 'Orthopedic supplies'],
      address: 'Avenue Hassan II, Biougra, Belfaa et Massa', phone: '+212 522 25 76 40' },
    { id: 'pharmacie-racine', name: 'Pharmacie Inezgane Nouvelle', area: 'Chtouka', city: 'Belfaa et Massa', photo: 'pharm-4',
      rating: 4.5, reviews: 61, distance: 2.4, open: 'Open until 21:30', hours24: false, delivery: true,
      services: ['Prescription refills', 'Home delivery', 'Diabetes supplies'],
      address: 'Rue Al Massira, Inezgane, Belfaa et Massa', phone: '+212 522 20 11 55' },
    { id: 'pharmacie-cil', name: 'Pharmacie Chtouka du Parc', area: 'Inezgane', city: 'Belfaa et Massa', photo: 'pharm-1',
      rating: 4.4, reviews: 48, distance: 3.2, open: 'Open until 20:00', hours24: false, delivery: false,
      services: ['Prescription refills', 'Baby care'],
      address: 'Avenue du Souss, Chtouka, Belfaa et Massa', phone: '+212 522 24 68 02' },
    { id: 'pharmacie-sidi', name: 'Pharmacie Tiznit Est', area: 'Tiznit', city: 'Belfaa et Massa', photo: 'pharm-2',
      rating: 4.6, reviews: 39, distance: 5.6, open: 'Open 24 hours', hours24: true, delivery: true,
      services: ['24/7', 'Home delivery', 'Nursing supplies'],
      address: 'Route de Tiznit, Tiznit, Belfaa et Massa', phone: '+212 522 58 90 17' }
  ];

  const labs = [
    { id: 'lab-atlas', name: 'Laboratoire Atlas Analyses', type: 'lab', area: 'Massa', city: 'Belfaa et Massa', photo: 'lab-1',
      rating: 4.8, reviews: 187, distance: 1.3, open: 'Open until 18:00', wait: 'No appointment needed',
      tests: ['Full blood count', 'HbA1c', 'Vitamin D', 'Thyroid panel'],
      address: 'Avenue Hassan II, Biougra, Belfaa et Massa', phone: '+212 522 25 44 12', home: true },
    { id: 'lab-anfa', name: 'BioLab Massa', type: 'lab', area: 'Biougra', city: 'Belfaa et Massa', photo: 'lab-2',
      rating: 4.7, reviews: 143, distance: 0.9, open: 'Open until 19:00', wait: 'Results in 6 hours',
      tests: ['Allergy panel', 'Hormone panel', 'PCR tests'],
      address: 'Avenue des FAR, Massa, Belfaa et Massa', phone: '+212 522 36 78 90', home: true },
    { id: 'lab-ibn-rochd', name: 'Centre Ibn Rochd Imaging', type: 'lab', area: 'Aït Amira', city: 'Belfaa et Massa', photo: 'lab-3',
      rating: 4.5, reviews: 98, distance: 2.7, open: 'Open until 17:30', wait: 'Appointment required',
      tests: ['MRI', 'CT scan', 'Ultrasound', 'X-ray'],
      address: 'Rue Ibn Battouta, Aït Amira, Belfaa et Massa', phone: '+212 522 48 21 30', home: false },
    { id: 'clinic-manar', name: 'Clinique Al Manar', type: 'clinic', area: 'Belfaa', city: 'Belfaa et Massa', photo: 'clinic-1',
      rating: 4.7, reviews: 412, distance: 0.7, open: 'Emergency 24/7', wait: 'Walk-in emergencies',
      tests: ['Emergency', 'Maternity', 'Surgery', 'Intensive care'],
      address: 'Route de Massa, Belfaa, Belfaa et Massa', phone: '+212 522 47 90 00', home: false },
    { id: 'clinic-anfa', name: 'Polyclinique Massa', type: 'clinic', area: 'Biougra', city: 'Belfaa et Massa', photo: 'clinic-2',
      rating: 4.6, reviews: 264, distance: 1.6, open: 'Open until 22:00', wait: 'Appointment required',
      tests: ['Cardiology', 'Pediatrics', 'Imaging', 'Day surgery'],
      address: 'Avenue des FAR, Massa, Belfaa et Massa', phone: '+212 522 26 55 10', home: false },
    { id: 'clinic-atlas', name: 'Clinique Atlas Santé', type: 'clinic', area: 'Chtouka', city: 'Belfaa et Massa', photo: 'clinic-3',
      rating: 4.5, reviews: 151, distance: 2.9, open: 'Open until 21:00', wait: 'Appointment required',
      tests: ['Orthopedics', 'Dermatology', 'Physiotherapy'],
      address: 'Rue Al Massira, Inezgane, Belfaa et Massa', phone: '+212 522 20 44 87', home: false },
    { id: 'clinic-bourgogne', name: 'Centre Médical Aït Amira', type: 'clinic', area: 'Aït Amira', city: 'Belfaa et Massa', photo: 'clinic-4',
      rating: 4.4, reviews: 87, distance: 3.4, open: 'Open until 20:00', wait: 'Walk-in accepted',
      tests: ['General medicine', 'Lab on site', 'Vaccination'],
      address: 'Rue Ibn Battouta, Aït Amira, Belfaa et Massa', phone: '+212 522 40 12 06', home: false }
  ];

  const appointments = [
    { id: 'a1', doctor: 'Dr. Salma Bennani', specialty: 'Cardiology', date: 'Thu 18 Dec', time: '17:30', place: 'Clinique Al Manar, Belfaa', status: 'Confirmed' },
    { id: 'a2', doctor: 'Dr. Adam Berrada', specialty: 'Dermatology', date: 'Tue 30 Dec', time: '11:15', place: 'Skin Institute, CIL', status: 'Confirmed' },
    { id: 'a3', doctor: 'Laboratoire Atlas', specialty: 'Blood test', date: 'Mon 22 Dec', time: '08:00', place: 'Maârif', status: 'Pending results' }
  ];

  const records = [
    { id: 'r1', title: 'Full blood count', date: '02 Dec 2026', author: 'Laboratoire Atlas', type: 'Lab result' },
    { id: 'r2', title: 'Cardiology consultation', date: '14 Nov 2026', author: 'Dr. Salma Bennani', type: 'Consultation note' },
    { id: 'r3', title: 'Chest X-ray', date: '28 Oct 2026', author: 'Centre Ibn Rochd Imaging', type: 'Imaging' }
  ];

  const prescriptions = [
    { id: 'p1', name: 'Amlodipine 5 mg', dose: '1 tablet, morning', left: '24 days left', doctor: 'Dr. Salma Bennani' },
    { id: 'p2', name: 'Vitamin D3 1000 IU', dose: '1 drop daily', left: '2 refills left', doctor: 'Dr. Youssef El Amrani' }
  ];

  const reviews = [
    { name: 'Sofia M.', when: '2 weeks ago', stars: 5, text: 'Explained everything clearly and never rushed the appointment. The follow-up plan was written down for me.' },
    { name: 'Rachid B.', when: '1 month ago', stars: 5, text: 'Easy to book, seen on time, and the clinic handled the insurance paperwork without me chasing it.' },
    { name: 'Lina K.', when: '2 months ago', stars: 4, text: 'Very good care. Waiting room was busy but the consultation itself was thorough.' }
  ];

  const faqs = [
    { q: 'Do I need a referral to book a specialist?', a: 'No. You can book most specialists directly. If your insurance requires a referral, the booking confirmation tells you before you pay.' },
    { q: 'How does payment work?', a: 'You pay the practice directly after the appointment. HEALTH CONNECT never charges your card; the price shown is the consultation fee.' },
    { q: 'Which insurance plans are accepted?', a: 'Each professional profile lists the plans they work with. Filter the directory by your plan to see only the practices that accept it.' },
    { q: 'Can I cancel or move an appointment?', a: 'Yes, free of charge up to 12 hours before the appointment, from your patient dashboard.' },
    { q: 'Is my health data private?', a: 'Your records are visible only to you and the professionals you book with. This demo site stores nothing on a server.' }
  ];

  const stats = {
    doctors: 1240, pharmacies: 380, clinics: 96, patients: 42000
  };

  return { img, specialties, doctors, pharmacies, labs, appointments, records, prescriptions, reviews, faqs, stats };
})();
