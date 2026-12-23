// Dodatki portalu do planów ceremonii. Klucz = id obiektu z AUFGUSS_OBJECTS.
// Prawdziwe godziny, sauny i dni wyjątkowe są w data/dayplan-venues-data.js (ze stron obiektów) i zawsze mają pierwszeństwo.
// Tu zostają tylko dwie rzeczy:
//  1) PRZYKŁADOWY dyżur saunamistrzów (dutyDemo:true), dopóki obiekt sam go nie poda. To nie jest informacja od obiektu:
//     widać go tylko w podglądzie (AW.preview w assets/aw.js), z podpisem „Przykład”, i są w nim wyłącznie osoby wymyślone. Nazwisk nie przypisujemy do konkretnych seansów (assign:false),
//     a jedna osoba jest danego dnia tygodnia tylko w jednym obiekcie.
//  2) prawdziwe dni wyjątkowe, których nie ma w dayplan-venues-data.js.
// Pola: duty (0 = niedziela … 6 = sobota), dutyDefault (gdy dnia nie ma w duty), dutyDemo, assign, note,
//       special: [{ date:'RRRR-MM-DD', mode:'only'|'plus'|'hours', label, rows, … }] (opis trybów: assets/aw-dayplan.js).
//       Przykładowy dzień wyjątkowy musi mieć demo:true: datę przesuwa wtedy aw.js, tak jak daty przykładowych wydarzeń.
//       Nie dodajemy przykładowych dni, które przeczą planowi albo godzinom obiektu (turniej, którego nie ma; seans po zamknięciu).
window.AUFGUSS_DAYPLANS = {
  55: { // Satama Sauna Resort & Spa
    city:'Wendisch Rietz', assign:false, dutyDemo:true,
    duty:{ 1:['Lukas Weber','Sanne de Vries'], 2:['Lukas Weber','Sanne de Vries'], 3:['Lukas Weber','Sanne de Vries'], 4:['Lukas Weber','Sanne de Vries'],
           5:['Lukas Weber','Sanne de Vries'], 6:['Lukas Weber','Sanne de Vries'], 0:['Lukas Weber','Sanne de Vries'] },
    special:[],
  },
  14: { // Chochołowskie Termy
    city:'Chochołów', assign:false, dutyDemo:true,
    dutyDefault:['Hubert Halny'],
    special:[],
  },
  20: { // Suntago
    city:'Wręcza', assign:false, dutyDemo:true,
    duty:{ 5:['Tomasz Kowal','Andrea Rossi'], 6:['Tomasz Kowal','Andrea Rossi'] },
    dutyDefault:['Tomasz Kowal'],
    special:[],
  },
  13: { // Termy Rzymskie
    city:'Czeladź', assign:false, dutyDemo:true,
    dutyDefault:['Marek Grzenia'],
    special:[],
  },

  // Strefa 360 Park Redzikowo: świąteczne przerwy (360redzikowo.pl, sprawdzone 2026-12-23). Usunąć po 1.01.2027.
  277: { city:'Redzikowo', assign:false, special:[
      { date:'2026-12-24', mode:'only', label:'Saunarium nieczynne', rows:[] },
      { date:'2026-12-25', mode:'only', label:'Saunarium nieczynne', rows:[] },
      { date:'2026-12-31', mode:'only', label:'Saunarium nieczynne', rows:[] },
      { date:'2027-01-01', mode:'only', label:'Saunarium nieczynne', rows:[] },
  ] },
};

// Flagi osób spoza AUFGUSS_PEOPLE (goście z planów)
window.AUFGUSS_DAYPLAN_FLAGS = { 'David Zatočil':'cz' };
