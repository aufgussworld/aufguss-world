/* aufguss.world: kogo można obserwować jako organizatora (window.AUFGUSS_ORGANIZERS).
   Źródło: pole org prawdziwych turniejów (data/tournaments-data.js) i training.organizer szkoleń (data/events-data.js). Niczego tu nie dopowiadamy.
     id            zapisuje się u obserwujących, więc raz nadany się nie zmienia
     group         'org' organizator turniejów, 'trn' szkoła albo akademia (w „Moim kalendarzu” stoi w grupie Szkoleniowcy)
     tournaments   numery turniejów: do kalendarza trafiają wszystkie ich terminy
     training      dokładne brzmienie training.organizer: do kalendarza trafiają kursy
   Pilnuje tego tools/testy/mycal-logika.js: każdy prawdziwy turniej i każdy organizator szkolenia ma być tu dokładnie raz. */
window.AUFGUSS_ORGANIZERS = [
  { id:'pts', name:'Polskie Towarzystwo Saunowe', short:'PTS', group:'org', flag:'pl', country:'Polska', tournaments:['mp-pts-classic','puchar-polski-aufguss'], training:['Polskie Towarzystwo Saunowe (PTS)'] },
  { id:'aufguss-wm', name:'Aufguss WM', short:'WM', group:'org', flag:'de', country:'Niemcy', tournaments:['aufguss-wm','deutsche-meisterschaft','dutch-aufguss-open','mp-aufguss-wm','modern-classic-cup'], training:[] },
  { id:'aufguss-wcf', name:'Aufguss WCF', short:'WCF', group:'org', flag:'', country:'', tournaments:['battle-of-gladiators'], training:[] },
  { id:'ceska-asociace-sauneru', name:'Česká asociace saunérů', short:'ČAS', group:'org', flag:'cz', country:'Czechy', tournaments:['sauna-herbal-cup'], training:[] },
  { id:'saunafest', name:'SaunaFest', short:'SF', group:'org', flag:'cz', country:'Czechy', tournaments:['mistrzostwa-czech'], training:[] },
  { id:'saunamasters', name:'Saunamasters, Kristall Bäder', short:'SM', group:'org', flag:'de', country:'Niemcy', tournaments:['masters-freestyle-aufguss'], training:[] },
  { id:'natural-harmony', name:'Natural Harmony', short:'NH', group:'org', flag:'pl', country:'Polska', tournaments:['fan-masters'], training:[] },
  { id:'aufguss-trieste', name:'Aufguss Trieste', short:'AT', group:'org', flag:'it', country:'Włochy', tournaments:['atlantis-freestyle-trophy','womens-aufguss-trophy'], training:[] },
  { id:'silesian-towel-fight', name:'Aquadrom, Silesian Towel Fight', short:'STF', group:'org', flag:'pl', country:'Polska', tournaments:['silesian-towel-fight'], training:[] },
  { id:'showmesterek-ligaja', name:'Showmesterek Ligája', short:'SL', group:'org', flag:'hu', country:'Węgry', tournaments:['showmesterek-ligaja'], training:[] },
  { id:'sommer-residence', name:'Sommer Residence', short:'SR', group:'org', flag:'pl', country:'Polska', tournaments:['turniej-trzech-saun'], training:[] },

  { id:'saunowy-staw', name:'Saunowy Staw, szkolenia', short:'SS', group:'trn', flag:'pl', country:'Polska', tournaments:[], training:['Saunowy Staw'] },
  { id:'artguss-academy', name:'Artguss Academy', short:'AA', group:'trn', flag:'pl', country:'Polska', tournaments:[], training:['Artguss Academy (Pomorska Akademia Sztuki Saunowej)'] },
  { id:'termy-maltanskie', name:'Termy Maltańskie, szkolenia', short:'TM', group:'trn', flag:'pl', country:'Polska', tournaments:[], training:['Termy Maltańskie'] },
  { id:'anada', name:'Anada', short:'A', group:'trn', flag:'gb', country:'Wielka Brytania', tournaments:[], training:['Anada'] },
  { id:'saunovy-mag', name:'Saunový mág', short:'SM', group:'trn', flag:'cz', country:'Czechy', tournaments:[], training:['Saunový mág i Česká asociace saunérů'] },
  { id:'ff-academy', name:'FF Academy', short:'FA', group:'trn', flag:'cz', country:'Czechy', tournaments:[], training:['FF Academy'] },
  { id:'inprov-brno', name:'INPROV Brno', short:'IB', group:'trn', flag:'cz', country:'Czechy', tournaments:[], training:['INPROV Brno'] },
  { id:'world-banya-association', name:'World Banya Association', short:'WBA', group:'trn', flag:'cz', country:'Czechy', tournaments:[], training:['World Banya Association'] },
  { id:'saunas-vltava', name:'Saunas Vltava', short:'SV', group:'trn', flag:'cz', country:'Czechy', tournaments:[], training:['Saunas Vltava'] },
  { id:'aufguss-roots', name:'Aufguss Roots', short:'AR', group:'trn', flag:'de', country:'Niemcy', tournaments:[], training:['Aufguss Roots'] },
  { id:'deutscher-sauna-bund', name:'Deutscher Sauna-Bund, Akademie', short:'DSB', group:'trn', flag:'de', country:'Niemcy', tournaments:[], training:['Deutscher Sauna-Bund, Akademie'] },
  { id:'badegaerten-eibenstock', name:'Badegärten Eibenstock, szkolenia', short:'BE', group:'trn', flag:'de', country:'Niemcy', tournaments:[], training:['Badegärten Eibenstock, centrum szkoleniowe'] },
  { id:'wifi-tirol', name:'WIFI Tirol', short:'WT', group:'trn', flag:'at', country:'Austria', tournaments:[], training:['WIFI Tirol'] },
  { id:'schweizer-sauna-bund', name:'Schweizer Sauna Bund', short:'SSB', group:'trn', flag:'ch', country:'Szwajcaria', tournaments:[], training:['Schweizer Sauna Bund'] },
  { id:'aufguss-creations', name:'Aufguss Creations', short:'AC', group:'trn', flag:'nl', country:'Holandia', tournaments:[], training:['Aufguss Creations'] },
  { id:'vnswb-academy', name:'VNSWB Academy', short:'VA', group:'trn', flag:'nl', country:'Holandia', tournaments:[], training:['VNSWB Academy'] },
  { id:'west-wind-sauna-team', name:'West Wind Sauna Team', short:'WWS', group:'trn', flag:'hu', country:'Węgry', tournaments:[], training:['West Wind Sauna Team'] },
  { id:'wszfi', name:'WSZFI i SzaunaSzeánsz', short:'WS', group:'trn', flag:'hu', country:'Węgry', tournaments:[], training:['WSZFI i SzaunaSzeánsz'] },
  { id:'flow-aufguss-academy', name:'Flow Aufguss Academy', short:'FAA', group:'trn', flag:'ro', country:'Rumunia', tournaments:[], training:['Flow Aufguss Academy'] },
  { id:'sauna-master-uk', name:'Sauna Master UK', short:'SMU', group:'trn', flag:'gb', country:'Wielka Brytania', tournaments:[], training:['Sauna Master UK'] },
  { id:'aufguss-fusion', name:'Aufguss Fusion', short:'AF', group:'trn', flag:'it', country:'Włochy', tournaments:[], training:['Aufguss Fusion'] },
  { id:'art-of-aufguss', name:'Art of Aufguss', short:'AA', group:'trn', flag:'it', country:'Włochy', tournaments:[], training:['Art of Aufguss'] },
  { id:'professional-sauna-coaching', name:'Professional Sauna Coaching', short:'PSC', group:'trn', flag:'it', country:'Włochy', tournaments:[], training:['Professional Sauna Coaching'] },
  { id:'aufguss-masters', name:'Aufguss Masters', short:'AM', group:'trn', flag:'it', country:'Włochy', tournaments:[], training:['Aufguss Masters'] },
  { id:'aufguss-it', name:'Aufguss.it', short:'AI', group:'org', flag:'it', country:'Włochy', tournaments:['friends-challenge'], training:['Aufguss.it Training School'] },
];
