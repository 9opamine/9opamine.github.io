# Стенды первого

Новее тех, что в пакете. Из пакета возьми сюда `accsrv.cjs` (сервер в открытый репозиторий не кладём) и папку `speech` (голоса; без неё идут все стенды, кроме речи). Запуск из этой папки, картинки ложатся в `v/`. Одновременно не больше 3–4 браузеров.

- **Основа:** `mock.cjs` (`open({ w, h, touch, dpr, store, work, api, guest, dark, calm, real, init … })`, `inside()` – данные вошедшего ученика, в странице `__teach __say __tool __heard __sent __mic`), `audit.js` (`AUD=1`: каждая картинка проверяется на наложения, обрезанный и мелкий текст), `sweep.sh <список> [N]` – прогон пачкой.
- **Домашнее задание:** `scheme.cjs "393x695t:dark,1440x900:light" 1,1t,2,3,4,4t,5,6,7,8,9` – кадры наброска владельца по одному (`t` – с открытым переводом, 8 – конец, 9 – разбор); `whole.cjs 393x695t dark 1` – всё задание целиком, как человек с ошибками. `fit.cjs "393x695t:dark,1440x900:light"` – «Впиши слово» в предложении и самые длинные вопросы проверок на одном листе.
- **Клавиатура iPhone:** `kbfilm.cjs имя 393x695 dark new|in|lost|code|name|page:<адрес>|js:<код> "селектор"`.
- **Движок Safari:** `webkit.py` (WebKitGTK; нужен `python3 -m http.server 8123` в корне): `PAUSE=2300 xvfb-run -a -s "-screen 0 1600x1000x24" /usr/bin/python3 webkit.py 393x695 dark имя "код||код" http://127.0.0.1:8123/`. Баг со словарём виден только в нём, в Chromium его нет.
- **Страницы ученика:** `dash daily cabn learn quizt quizr quizw bankt cardgap lowhelp flowstrip btns docktap stt sttest res resway guest hs2`, случайные нажатия `monkey.cjs <число> <размер> тема [с] [guest|student|lesson] ['#адрес']`.
- **Вход:** `en sign spam safe safe_tr meet film_ent film_nogl hurry finp`.
- **Урок:** `shot flows adapt course lines smoke chat thl gate deny theme wins nocredit sys mkpack navt addr`, без браузера `t_plan t_level t_answers t_gap t_text t_ear`.
- **Главная:** `landt menu calmland strip grid perf tourt`.
- **Код:** `dup.py` (одно имя в двух файлах), `deadcss.py`, `gridsheet.py`, `sheet.py`, `theory-check.cjs`, `theory-sheet.cjs`.

Известное: `sys.cjs` падает (причина не найдена), `wins.cjs` запускать на размере компьютера, у `thl.cjs` устарели ожидания.
