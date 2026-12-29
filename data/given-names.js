/* Imiona i ich zdrobnienia: po nich assets/aw-person-match.js wie, że Arek i Arkadiusz to może być ta sama osoba.
   Każda grupa: najpierw pełne imię, potem zdrobnienia. Bez polskich i czeskich znaków też zadziała, zapis ujednolica program.
   Są tu tylko imiona, które występują w danych portalu (pilnuje tego tools/testy/person-match.js). Imię w kilku grupach pasuje do każdej z nich.
   Imię bez zdrobnień też ma tu swoje miejsce: dzięki temu Arek i Marek nie wyglądają jak literówka. */
window.AUFGUSS_GIVEN_NAMES = [
  // polskie
  ['Adam', 'Adaś'], ['Adrianna', 'Ada', 'Adrianka'], ['Agnieszka', 'Aga'], ['Aleksandra', 'Ola', 'Olka'], ['Alina', 'Ala'], ['Amelia', 'Amelka'], ['Anastazja', 'Nastka'],
  ['Aneta', 'Anetka'], ['Angelika', 'Andzia'], ['Anita', 'Anitka'], ['Anna', 'Ania', 'Anka'], ['Antoni', 'Antek', 'Toni'], ['Arkadiusz', 'Arek'], ['Artur', 'Arturek'],
  ['Barbara', 'Basia', 'Baśka'], ['Bartłomiej', 'Bartek'], ['Bartosz', 'Bartek'], ['Beata', 'Beatka'], ['Błażej'], ['Bogdan', 'Boguś'], ['Bolesław', 'Bolek'], ['Celina', 'Celinka'],
  ['Damian'], ['Daniel', 'Danielek'], ['Dawid'], ['Diana'], ['Dominik'], ['Dominika', 'Domi'], ['Dorota', 'Dorotka'], ['Edyta', 'Edzia'], ['Emilia', 'Emilka'], ['Ewa', 'Ewka'],
  ['Ewelina', 'Ewelinka'], ['Filip'], ['Grzegorz', 'Grzesiek', 'Grześ'], ['Hanna', 'Hania', 'Hanka'], ['Hubert'], ['Hugo'], ['Ilona'], ['Iwona', 'Iwcia', 'Iwonka'], ['Izabela', 'Iza'],
  ['Jacek'], ['Jakub', 'Kuba'], ['Jan', 'Janek', 'Jasiek'], ['Jarosław', 'Jarek'], ['Jeremi'], ['Jerzy', 'Jurek'], ['Joanna', 'Asia', 'Aśka'], ['Julia', 'Julka'], ['Justyna'],
  ['Kacper'], ['Kamil'], ['Kamila', 'Kama'], ['Karol', 'Karolek'], ['Karolina', 'Karola', 'Karolinka'], ['Katarzyna', 'Kasia', 'Kaśka'], ['Konrad'], ['Krystian'],
  ['Krzysztof', 'Krzysiek', 'Krzysiu', 'Krzyś'], ['Łukasz', 'Łukaszek'], ['Maciej', 'Maciek'], ['Magdalena', 'Magda', 'Madzia'], ['Maja', 'Majka'], ['Maksymilian', 'Maks', 'Max'],
  ['Marcin', 'Marcinek'], ['Marek'], ['Mariusz'], ['Marta', 'Martusia'], ['Martyna'], ['Mateusz'], ['Michalina', 'Misia'], ['Michał', 'Michałek'], ['Monika', 'Monia'], ['Natalia', 'Natalka'],
  ['Nikola'], ['Patrycja', 'Patka'], ['Patryk'], ['Paula'], ['Paulina', 'Paulinka'], ['Paweł', 'Pawełek'], ['Piotr', 'Piotrek', 'Piotruś'], ['Przemysław', 'Przemek'], ['Radosław', 'Radek'],
  ['Rafał'], ['Robert', 'Robi'], ['Sandra'], ['Sebastian', 'Seba'], ['Seweryn'], ['Sławomir', 'Sławek'], ['Sylwia', 'Sylwka', 'Sylvka'], ['Szymon', 'Szymek'], ['Tomasz', 'Tomek'],
  ['Urszula', 'Ula'], ['Wiktoria', 'Wika'], ['Wojciech', 'Wojtek'], ['Zbigniew', 'Zbyszek'], ['Zuzanna', 'Zuza', 'Zuzia'],
  // czeskie i słowackie
  ['Adéla', 'Áďa'], ['Barbora', 'Barča', 'Bára'], ['Eliška', 'Eli'], ['Helena', 'Helča'], ['Iveta', 'Ivet', 'Ivetka'], ['Jana', 'Janča', 'Jani'], ['Jaroslav', 'Jarda'], ['Jiří', 'Jirka'],
  ['Josef', 'Pepa'], ['Juraj', 'Ďuro'], ['Kateřina', 'Katka', 'Káťa'], ['Lukáš'], ['Matouš'], ['Matěj', 'Maty'], ['Michal'], ['Milan'], ['Miloš'], ['Miroslav', 'Míra', 'Mirek'],
  ['Pavel', 'Pája'], ['Pavla', 'Pája'], ['Přemysl', 'Přemek'], ['Štěpán'], ['Tereza', 'Terka', 'Terezka'], ['Tomáš'], ['Václav', 'Vašek'], ['Veronika', 'Verča', 'Werka'], ['Vít', 'Víťa'],
  ['Vladimír', 'Vláďa'], ['Vojtěch', 'Vojta'], ['Zuzana', 'Zuzka', 'Zuza'],
  // niemieckie i angielskie
  ['Alexander', 'Alex'], ['Alexandra', 'Alex'], ['Andreas', 'Andi'], ['Anja'], ['Anton', 'Toni'], ['Armin'], ['Axel'], ['Bernd'], ['Bernhard'], ['Caroline', 'Caro'], ['Charlotte', 'Lotte'],
  ['Christof', 'Chris'], ['Christoph', 'Chris'], ['Christopher', 'Chris'], ['Daniel', 'Danny'], ['David', 'Dave'], ['Dennis'], ['Dirk'], ['Emma'], ['Erika'], ['Erwin'], ['Evelyn'], ['Felix'],
  ['Florian', 'Flo'], ['Gerald'], ['Hendrik'], ['Henrik'], ['Ingrid', 'Inge'], ['Iris'], ['James', 'Jamie', 'Jim'], ['Jennifer', 'Jenny'], ['John', 'Johnny', 'Jonny'], ['Katherine', 'Katie', 'Kate'],
  ['Kathrin', 'Kati'], ['Katrin', 'Kati'], ['Kevin'], ['Laura'], ['Lukas'], ['Marc'], ['Marcel'], ['Margaret', 'Meg'], ['Mark'], ['Martin'], ['Maximilian', 'Max'], ['Michael', 'Mike', 'Michi'],
  ['Natalie'], ['Nicklas'], ['Norman'], ['Oliver', 'Oli'], ['Patrick'], ['Patrik'], ['Peter', 'Pete'], ['Rebeka', 'Rebecca'], ['Rene'], ['Richard', 'Rick'], ['Roger'], ['Roland'], ['Samuel', 'Sammy'],
  ['Sarah'], ['Sara'], ['Siegfried', 'Sigi'], ['Sigrid', 'Sigi'], ['Simone'], ['Susanne', 'Susi'], ['Torsten'], ['Valerie'], ['Vincent'], ['Yvonne'],
];
