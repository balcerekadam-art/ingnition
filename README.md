# INGNITION

**English for Emergency Services** · Powered by LEXICON

Portal dla studentów Akademii Pożarniczej. Prezentacje, World of Grammar, Writing Lab, Speaking Lab, filmy Rock Your English i powtórki.

## Wersja 0.6.2 — Visual Identity Update

Zatwierdzone logo INGNITION, favicon, Apple Touch Icon oraz ikony PWA 192/512 px. Manifest używa względnych ścieżek dla GitHub Pages. Wersja pamięci podręcznej zasobów: `0.6.2` (parametry `?v=0.6.2`); aplikacja nie używa service workera. Nawigacja v0.6.1, kolorystyka i materiały edukacyjne pozostają zachowane.

## Wersja 0.6.0 — Language & Accessibility Update

Nawigacja, komunikaty, porady, instrukcje i informacje organizacyjne są po polsku. Nazwy własne działów oraz terminologia pozostają po angielsku lub dwujęzycznie. Zdania, modele i odpowiedzi ćwiczeń pozostają po angielsku. Oryginalny plik LEXICON pozostaje bez zmian; tłumaczenia poleceń są nakładane w interfejsie.

## Panel nauczyciela — publikacja Prezi

Panel jest dostępny wyłącznie dla osób z odpowiednimi uprawnieniami do repozytorium. Student nie ma przycisku publikacji na portalu. Konfiguracja i katalog prezentacji są publiczne: nie wpisuj informacji poufnych.

1. W Settings → Pages ustaw źródło publikacji na **GitHub Actions**.
2. Otwórz **Actions → Panel nauczyciela — publikacja Prezi → Run workflow** na gałęzi `main`.
3. Wybierz kierunek, wpisz tytuł i publiczny link HTTPS Prezi. Semestr domyślnie 1, rok akademicki bieżący (od października). Pusty numer zajęć oznacza następny wolny numer; można wpisywać np. 1, P10, 1 and 2, 1/2, 1–3.
4. Kliknij **Run workflow** i poczekaj na zakończenie publikacji.
5. Studenci wybierają kierunek i semestr, następnie rok akademicki. Domyślnie wyświetlany jest najnowszy dostępny rok.

Ten sam kierunek, semestr, rok i numer aktualizują istniejący wpis. Pusty numer wraz z identycznym linkiem dla tego samego kierunku, semestru i roku również aktualizuje wpis. Inny rok tworzy osobny wpis archiwalny. Pozostałe materiały zajęć są zachowane. Publikacja nie zmienia uprawnień prywatnego Prezi: sprawdź ustawienia udostępniania.

Aby opublikować zmiany bez dodawania prezentacji, wybierz **Actions → Deploy INGNITION → Run workflow** lub zapisz zmiany na gałęzi głównej.

## Uruchomienie lokalne

W katalogu repozytorium uruchom `python -m http.server 8000`.

## Dane

- `data/lessons.json` — katalog prezentacji z kierunkami, semestrami, latami i aliasami. Tylko ten plik jest edytowany przez panel publikacji.
- `data/grammar.json` — niezmieniona kopia LEXICON (SHA: ede1c7cb23978faf5aaceb3f9c515eb6650ce37f). Zawiera wyjaśnienia i pytania do samodzielnej nauki, nie dane egzaminacyjne.
- `data/writing.json` — autorskie przewodniki, wzory, zwroty, listy kontrolne i pytania. Przykłady, dane wykresów oraz teksty źródłowe są fikcyjne.
- `data/speaking.json` — autorski przewodnik, karty z hasłami, retoryka, zwroty i zadania. Minutnik i karty działają lokalnie; nie zapisują ani nie transmitują wpisywanych treści.
- `data/videos.json` — publiczne odnośniki Rock Your English. Filmy należą do ich twórców; portal ich nie przechowuje.

Nie publikuj danych poufnych, kluczy egzaminacyjnych, danych osobowych studentów ani cudzych materiałów bez zgody.

## Źródła

LEXICON: https://github.com/balcerekadam-art/lexicon

Rock Your English: https://www.youtube.com/@rockyourenglish
