// Plan ceremonii dnia (dane demonstracyjne). Docelowo: tabele w Supabase, edycja w panelu obiektu (manage-plan.html).
// Klucz = id obiektu z AUFGUSS_OBJECTS.
//  base:    plan bazowy wg typu dnia: weekday (pn–pt), sat, sun (brak sun = sat, brak sat = weekday)
//           wiersz: { t:'HH:MM', end?:'HH:MM', d?:minuty, n:nazwa, s:sauna, tmp:temperatura, quiet?:true }
//  duty:    dyżur saunamistrzów wg dnia tygodnia (0 = niedziela … 6 = sobota), dutyDefault gdy brak
//  assign:  true = obiekt przypisuje saunamistrza do konkretnego seansu; false = pokazuje tylko dyżur dnia
//  special: dni specjalne. W prototypie data względna (offset od dziś), docelowo date:'RRRR-MM-DD'.
//           mode: 'plus' = plan bazowy + ceremonie dodatkowe, 'only' = tylko plan specjalny
window.AUFGUSS_DAYPLANS = {
  55: { // Satama Sauna Resort & Spa
    city:'Wendisch-Rietz',
    note:'W święta obowiązuje plan sobotni. Zmiany zastrzeżone.',
    assign:true,
    base:{
      weekday:[
        {t:'11:00',n:'Kräuterstube, aufguss ziołowy',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'12:00',n:'Wenik-Aufguss',s:'Sibirische Banja',tmp:'70°C'},
        {t:'12:00',end:'13:00',n:'Godzina ciszy',s:'Tuli & Maa',tmp:'90/120°C',quiet:true},
        {t:'13:00',n:'Traumzauberbaudenzeit',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'14:00',n:'Well-Tainment-Zeit',s:'SATAMA-Theater',tmp:'85°C'},
        {t:'15:00',n:'Traumzauberbaudenzeit',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'16:00',n:'Wenik-Aufguss',s:'Sibirische Banja',tmp:'70°C'},
        {t:'17:00',n:'Well-Tainment-Zeit',s:'SATAMA-Theater',tmp:'85°C'},
        {t:'18:00',n:'Rytuał dymny (Räucher)',s:'Sibirische Banja',tmp:'70°C'},
        {t:'18:30',d:40,n:'SATAMA Klangreise, podróż dźwiękowa',s:'Traumzauberbaude',tmp:'cisza'},
        {t:'19:00',n:'Traumzauberbaudenzeit',s:'SATAMA-Theater',tmp:'80°C'},
        {t:'20:00',n:'Wenik-Aufguss',s:'Sibirische Banja',tmp:'70°C'},
        {t:'21:00',n:'Schlafmützenzeit',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'22:00',n:'Aufguss Nocnego Stróża',s:'Sibirische Banja',tmp:'70°C'},
      ],
      sat:[
        {t:'10:00',n:'Poranny aufguss miętowy',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'11:00',n:'Kräuterstube, aufguss ziołowy',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'12:00',n:'Wenik-Aufguss',s:'Sibirische Banja',tmp:'70°C'},
        {t:'13:00',n:'Traumzauberbaudenzeit',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'14:00',n:'Well-Tainment-Zeit',s:'SATAMA-Theater',tmp:'85°C'},
        {t:'15:00',n:'Aufguss z peelingiem miodowym',s:'Tuli & Maa',tmp:'90°C'},
        {t:'16:00',n:'Wenik-Aufguss',s:'Sibirische Banja',tmp:'70°C'},
        {t:'17:00',n:'Well-Tainment-Zeit',s:'SATAMA-Theater',tmp:'85°C'},
        {t:'18:00',n:'Rytuał dymny (Räucher)',s:'Sibirische Banja',tmp:'70°C'},
        {t:'19:00',n:'Traumzauberbaudenzeit',s:'SATAMA-Theater',tmp:'80°C'},
        {t:'20:00',n:'Well-Tainment-Zeit',s:'SATAMA-Theater',tmp:'85°C'},
        {t:'21:00',n:'Schlafmützenzeit',s:'Traumzauberbaude',tmp:'80°C'},
        {t:'22:00',n:'Aufguss Nocnego Stróża',s:'Sibirische Banja',tmp:'70°C'},
      ],
    },
    duty:{ 1:['Arek Dan','Sanne de Vries'], 2:['Arek Dan','Sanne de Vries'], 3:['Arek Dan','Lukas Weber'], 4:['Arek Dan','Lukas Weber'],
           5:['Arek Dan','Lukas Weber','Sanne de Vries'], 6:['Arek Dan','Lukas Weber','Sanne de Vries'], 0:['Lukas Weber','Sanne de Vries'] },
    special:[
      { offset:1, mode:'plus', label:'Noc aufguss z gośćmi specjalnymi', eventId:9, scope:'lokalne',
        duty:['Robert Zídek','David Zatočil'],
        rows:[
          {t:'22:45',n:'Aufguss gościnny: Bohemian Forest',s:'SATAMA-Theater',tmp:'90°C',m:['Robert Zídek']},
          {t:'23:30',n:'Aufguss gościnny: Pražské jaro',s:'SATAMA-Theater',tmp:'90°C',m:['David Zatočil']},
          {t:'00:15',n:'Aufguss finałowy, wspólny',s:'SATAMA-Theater',tmp:'90°C',m:['Robert Zídek','David Zatočil']},
        ] },
    ],
  },

  14: { // Chochołowskie Termy: obiekt podaje tylko dyżur dnia (bez przypisań do seansów)
    city:'Chochołów',
    note:'Ceremonie w cenie biletu strefy saun. Wejście do sauny na 5 minut przed seansem.',
    assign:false,
    base:{
      weekday:[
        {t:'13:00',n:'Aufguss klasyczny',s:'Sauna Góralska',tmp:'90°C'},
        {t:'15:00',n:'Aufguss z lodem i miętą',s:'Sauna Góralska',tmp:'90°C'},
        {t:'17:00',n:'Ceremonia autorska saunamistrza',s:'Sauna Tatrzańska',tmp:'95°C'},
        {t:'19:00',n:'Aufguss z peelingiem solnym',s:'Łaźnia parowa',tmp:'48°C'},
        {t:'21:00',n:'Aufguss wieczorny, olejki leśne',s:'Sauna Tatrzańska',tmp:'95°C'},
      ],
      sat:[
        {t:'12:00',n:'Aufguss klasyczny',s:'Sauna Góralska',tmp:'90°C'},
        {t:'14:00',n:'Aufguss z lodem i miętą',s:'Sauna Góralska',tmp:'90°C'},
        {t:'16:00',n:'Ceremonia autorska saunamistrza',s:'Sauna Tatrzańska',tmp:'95°C'},
        {t:'18:00',n:'Show aufguss pod Tatrami',s:'Sauna Tatrzańska',tmp:'95°C'},
        {t:'20:00',n:'Aufguss z peelingiem miodowym',s:'Łaźnia parowa',tmp:'48°C'},
        {t:'22:00',n:'Aufguss nocny',s:'Sauna Góralska',tmp:'90°C'},
      ],
    },
    duty:{ 6:['Maciej Piczura','Jeremi Dygas'], 0:['Maciej Piczura','Jeremi Dygas'] },
    dutyDefault:['Maciej Piczura'],
    special:[],
  },

  20: { // Suntago
    city:'Wręcza',
    note:'Seanse w Saunarium. Liczba miejsc w saunie jest ograniczona, decyduje kolejność wejścia.',
    assign:true,
    base:{
      weekday:[
        {t:'12:30',n:'Aufguss klasyczny',s:'Sauna Aufguss',tmp:'85°C'},
        {t:'14:30',n:'Aufguss owocowy',s:'Sauna Ogień',tmp:'90°C'},
        {t:'16:30',n:'Aufguss z wenikiem',s:'Banya',tmp:'75°C'},
        {t:'18:30',n:'Show aufguss',s:'Sauna Aufguss',tmp:'85°C'},
        {t:'20:30',n:'Aufguss relaksacyjny',s:'Sauna Ziemia',tmp:'80°C'},
      ],
      sat:[
        {t:'11:30',n:'Aufguss klasyczny',s:'Sauna Aufguss',tmp:'85°C'},
        {t:'13:30',n:'Aufguss owocowy',s:'Sauna Ogień',tmp:'90°C'},
        {t:'15:30',n:'Aufguss z wenikiem',s:'Banya',tmp:'75°C'},
        {t:'17:30',n:'Show aufguss',s:'Sauna Aufguss',tmp:'85°C'},
        {t:'19:30',n:'Show aufguss z muzyką na żywo',s:'Sauna Aufguss',tmp:'85°C'},
        {t:'21:30',n:'Aufguss relaksacyjny',s:'Sauna Ziemia',tmp:'80°C'},
      ],
    },
    duty:{ 5:['Tomasz Kowal','Arek Dan'], 6:['Tomasz Kowal','Arek Dan'] },
    dutyDefault:['Tomasz Kowal'],
    special:[],
  },

  13: { // Termy Rzymskie: dzień turniejowy zastępuje zwykły plan
    city:'Czeladź',
    note:'Ceremonie w strefie saun rzymskich. W dni turniejowe plan może się zmienić.',
    assign:true,
    base:{
      weekday:[
        {t:'14:00',n:'Aufguss klasyczny',s:'Colosseum Sauna Arena',tmp:'90°C'},
        {t:'16:00',n:'Aufguss aromaterapeutyczny',s:'Sauna Pompejańska',tmp:'85°C'},
        {t:'18:00',n:'Aufguss z peelingiem',s:'Łaźnia rzymska',tmp:'48°C'},
        {t:'20:00',n:'Show aufguss',s:'Colosseum Sauna Arena',tmp:'90°C'},
      ],
    },
    dutyDefault:['Jeremi Dygas'],
    special:[
      { offset:2, mode:'only', label:'The Battle of Gladiators, dzień turniejowy', tournament:'battle-of-gladiators', scope:'miedzynarodowe',
        note:'Tego dnia nie ma zwykłych ceremonii. Wynik turnieju ogłaszamy na zakończenie dnia.',
        duty:['Robert Zídek','Maciej Piczura','Lukas Weber','Arek Dan','David Zatočil','Jeremi Dygas'],
        rows:[
          {t:'10:00',d:45,n:'Otwarcie turnieju i losowanie kolejności',s:'Colosseum Sauna Arena',tmp:'',m:[]},
          {t:'11:00',n:'Ceremonia turniejowa 1',s:'Colosseum Sauna Arena',tmp:'90°C',m:['Robert Zídek']},
          {t:'12:00',n:'Ceremonia turniejowa 2',s:'Colosseum Sauna Arena',tmp:'90°C',m:['Maciej Piczura']},
          {t:'13:00',n:'Ceremonia turniejowa 3',s:'Colosseum Sauna Arena',tmp:'90°C',m:['Lukas Weber']},
          {t:'14:00',end:'15:00',n:'Przerwa, sauna nieczynna',s:'Colosseum Sauna Arena',tmp:'',quiet:true,m:[]},
          {t:'15:00',n:'Ceremonia turniejowa 4',s:'Colosseum Sauna Arena',tmp:'90°C',m:['Arek Dan']},
          {t:'16:00',n:'Ceremonia turniejowa 5',s:'Colosseum Sauna Arena',tmp:'90°C',m:['David Zatočil']},
          {t:'17:00',n:'Ceremonia turniejowa 6',s:'Colosseum Sauna Arena',tmp:'90°C',m:['Jeremi Dygas']},
          {t:'19:30',d:45,n:'Ogłoszenie wyników i dekoracja',s:'Hol główny',tmp:'',m:[]},
        ] },
    ],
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
