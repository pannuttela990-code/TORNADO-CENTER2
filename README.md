# Tornado Center — demo strony i paneli

To jest nowoczesny frontend demo dla marki **Tornado Center**.

## Zawartość
- `index.html` — strona główna i widoki paneli
- `styles.css` — styl glassmorphism / liquid / premium
- `app.js` — logika demo: logowanie, rejestracja, role, pakiety, zamówienia, forum, kontakt, portfel klienta i portfel firmowy

## Jak uruchomić
Wystarczy otworzyć plik `index.html` w przeglądarce.

## Demo konta
- klient / demo123
- admin / demo123
- superadmin / demo123

## Co zostało dodane
- portfel klienta z możliwością doładowania
- automatyczne przedłużanie planu z portfela
- kody bonusowe dające dodatkowe środki do portfela
- widoczność salda klientów dla super admina
- ręczne dopisywanie środków klientom przez super admina
- portfel firmowy / super admina, do którego trafiają płatności za plany
- historia wpływów i możliwość wypłaty środków z portfela firmowego

## Ważne
To jest **interaktywny prototyp frontendowy**, nie gotowy system produkcyjny.
Dla wdrożenia na żywo trzeba dodać prawdziwy backend, bazę danych, bezpieczne hashowanie haseł,
autoryzację po stronie serwera, walidację formularzy, ochronę CSRF, rate limiting i integrację płatności.
