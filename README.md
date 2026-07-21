# Tribal Arena — Showcase

Grywalny prototyp mobilnej gry 2D dark fantasy wykonany bez Base44, jako HTML5 Canvas/PWA.

## Gra na iPhonie

Gra działa na iPhonie w przeglądarce Safari. Po opublikowaniu jej na hostingu HTTPS otwórz stronę w Safari, wybierz **Udostępnij → Do ekranu początkowego**, a następnie uruchamiaj ją jak aplikację. Sterowanie dotykowe jest dostosowane do telefonu: joystick po lewej, przycisk miecza po prawej.

## Najszybszy podgląd

Otwórz plik `Tribal_Arena_Showcase.html` przekazany osobno. Jest samodzielny i nie wymaga instalacji zależności.

## Uruchomienie wersji PWA

W katalogu projektu uruchom lokalny serwer:

```bash
python3 -m http.server 8080
```

Następnie otwórz `http://localhost:8080`. Po umieszczeniu katalogu na hostingu HTTPS grę można dodać do ekranu głównego telefonu.

## Sterowanie

- Telefon: joystick po lewej, przycisk miecza po prawej.
- Komputer: WASD/strzałki, spacja lub Enter.

## Zakres wersji

- jedna grywalna postać,
- jedna niewielka mapa,
- mobilne sterowanie dotykowe,
- kolizje z obiektami obozu,
- atak mieczem i reakcja przycisku,
- kurz podczas ruchu,
- animowane światło ogniska,
- brak minimapy,
- tryb instalowalnej aplikacji PWA.
