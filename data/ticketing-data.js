// Sprzedaż biletów: ustawienia uzgadniane z KAŻDYM obiektem osobno (dane demonstracyjne). Klucz = id obiektu z AUFGUSS_OBJECTS.
// Bilety nie są produktami sklepu: kupuje się je na stronie wydarzenia (design-v2/ticket.html), płatność trafia do obiektu.
//   mode:    'portal-qr'  = bilet portalu z kodem QR; obiekt skanuje go aplikacją aufguss.world dla recepcji (telefon wystarczy)
//            'venue-code' = kod z systemu kasowego obiektu (integracja API); obiekt odczytuje go swoim systemem jak bilet z kasy
//   wallet:  true = bilet można dodać do Portfela Google i Apple Wallet (karta w portfelu niesie kod obiektu albo kod portalu)
//   payee:   kto przyjmuje pieniądze (zawsze obiekt), gateway: operator płatności dzielonej, commission: prowizja portalu (tylko dla obiektu)
window.AUFGUSS_TICKETING = {
  14: { mode:'venue-code', system:'system kasowy obiektu', wallet:true, gateway:'Przelewy24, płatność dzielona', commission:0.01,
        refund:'Zwrot do 48 godzin przed wydarzeniem.', entry:'Pokaż kod przy kasie. Recepcja odczyta go w systemie obiektu, tak jak bilet kupiony na miejscu.' },
  20: { mode:'portal-qr', wallet:true, gateway:'Stripe Connect, płatność dzielona', commission:0.01,
        refund:'Zwrot do 7 dni przed wydarzeniem.', entry:'Pokaż kod QR w recepcji. Obsługa skanuje go telefonem w aplikacji aufguss.world dla recepcji.' },
  55: { mode:'venue-code', system:'Kassensystem der Therme', wallet:true, gateway:'Stripe Connect, płatność dzielona', commission:0.01,
        refund:'Zwrot do 72 godzin przed wydarzeniem.', entry:'Pokaż kod przy kasie Satamy. Obiekt odczytuje go w swoim systemie kasowym.' },
};
// gdy obiekt nie ma jeszcze ustawień, a wydarzenie ma bilety w portalu
window.AUFGUSS_TICKETING_DEFAULT = { mode:'portal-qr', wallet:true, gateway:'Stripe Connect, płatność dzielona', commission:0.01,
  refund:'Zwrot do 7 dni przed wydarzeniem.', entry:'Pokaż kod QR w recepcji. Obsługa skanuje go telefonem w aplikacji aufguss.world dla recepcji.' };
