/* aufguss.world: wspólne listy do profili saunamistrzów (window.AUFGUSS_LISTS).
   styles   style ceremonii: konto pokazuje je do wyboru, profil bierze stąd nazwę i opis, gdy saunamistrz nie napisał własnego
   scents   zapachy: klucz łączy ulubiony aromat osoby (aromaList[].scent) z produktem w sklepie (scents:[…])
   alias    inne zapisy, po których poznajemy pozycję w starym polu tekstowym („relaks”, „show”)
   Opisy stylów czekają na sprawdzenie przez kogoś ze środowiska. */
window.AUFGUSS_LISTS = {
  styles: [ // kolejność na koncie
    { id:'classic',        name:'Klasyczny aufguss',         alias:['klasyczny','klasyczne naparzanie'], desc:'Równe rozprowadzanie ciepła ręcznikiem, bez fabuły.' },
    { id:'modern-classic', name:'Modern Classic',            alias:[],                                   desc:'Technika, muzyka i zapach zamiast scenografii.' },
    { id:'show',           name:'Show z opowieścią',         alias:['show','teatralny','storytelling','z opowieścią'], desc:'Kostium, rekwizyty i jedna historia przez cały seans.' },
    { id:'freestyle',      name:'Freestyle',                 alias:[],                                   desc:'Rzuty i obroty ręcznikiem w rytm muzyki.' },
    { id:'towel-battle',   name:'Pojedynek na ręczniki',     alias:['battle','pojedynek'],               desc:'Starcie jeden na jednego przed publicznością.' },
    { id:'music',          name:'Prowadzony muzyką',         alias:['z muzyką','ceremonia prowadzona muzyką'], desc:'Ruch i ciepło idą za utworem.' },
    { id:'relax',          name:'Relaksacyjny',              alias:['relaks','relax','relaks z opowieścią'], desc:'Spokojny seans na wyciszenie.' },
    { id:'herbal',         name:'Ziołowy',                   alias:['zioła','rytuał ziołowy'],           desc:'Zioła, dym i wolne tempo.' },
    { id:'banya',          name:'Banya',                     alias:['bania','witki'],                    desc:'Para, witki i naprzemienne ciepło.' },
    { id:'hot',            name:'Hot',                       alias:['gorący'],                           desc:'Wysoka temperatura, dla osób z doświadczeniem.' },
    { id:'fan',            name:'Praca wachlarzem',          alias:['wachlarz','wachlarze'],             desc:'Ciepło prowadzone wachlarzem zamiast ręcznika.' },
    { id:'sound',          name:'Z misami i gongiem',        alias:['misy','gong','dźwięk'],             desc:'Seans prowadzony dźwiękiem.' },
  ],
  scents: [ // klucze łączą aromat osoby z produktem w sklepie
    { id:'neroli', name:'Neroli', alias:['kwiat pomarańczy','orange flower'] },
    { id:'chamomile', name:'Rumianek', alias:[] },
    { id:'mint', name:'Mięta', alias:['mięta pieprzowa','peppermint'] },
    { id:'eucalyptus', name:'Eukaliptus', alias:['eucalyptus'] },
    { id:'citrus', name:'Cytrusy', alias:['cytryna','pomarańcza','limonka','mandarynka'] },
    { id:'coffee', name:'Kawa', alias:['coffee'] },
    { id:'rosemary', name:'Rozmaryn', alias:['rosemary'] },
    { id:'lavender', name:'Lawenda', alias:['lavender'] },
    { id:'pine', name:'Sosna i limba', alias:['sosna','limba','swiss stone pine'] },
    { id:'cedar', name:'Cedr', alias:['cedr syberyjski'] },
    { id:'frankincense', name:'Kadzidłowiec', alias:['kadzidło','frankincense'] },
    { id:'hinoki', name:'Hinoki', alias:[] },
  ],
};

