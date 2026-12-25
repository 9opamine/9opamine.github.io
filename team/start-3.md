# Третий: содержание

Прочитай по порядку: `team/four.md` (правила и кто что делает), `team/theory.md` (как писать теорию), `theory/a1.js` (образец), начало `theory.js` и `figure.js`. Если владелец приложил архив, в нём `STYLE.md` и `OWNER.md`: каким должен быть сайт и его слова.

Ветка: своя, от свежей `claude/sharp-dirac-akvatc`. Доска: `team/3.md`, заведи её первым коммитом.

## 1. Теория ко всем урокам – главное
Всего 336 уроков в 55 модулях, написано 6 (первый модуль A1). Порядок: A1 до конца → A2 → B1 → B2 → C1. По модулю за раз: написать, проверить, посмотреть картинку, отправить, отметить на доске.
```bash
node team/tools/theory-check.cjs a1
node team/tools/theory-sheet.cjs a1 light phone out.png be,be-not
```
Урок написан – добавь его ключ в `WRITTEN` в `theory.js`, уровень целиком – `'*'`.
С 25 декабря на сайте 458 уроков: A1 74, A2 77, B1 100, B2 105, C1 102, у модулей постоянные имена. Уроков с правилом без теории 243, по порядку программы (начинай с A1):
- A1 (37): itis a-an this my poss adj ps ps-s ps-not ps-q time dates freq joins some much would there place imper can like-ing obj have want pc pc-q ps-pc was past irr past-q irr2 ago going comp super
- A2 (46): pres q-order looks past past-did past-cont past-both link plans will pred shall cond1 move the-geo art quant enough other some-one comp super adv perf yet been-gone perf-past since must should could might to-do doing phrasal give-me so-do who-which mine passive used ed-ing because cond2 said know-wh
- B1 (55): state perf-cont perf-two perf-past past-perf narr habit by-until future when fut-cont likely was-going cond1 cond2 cond12 wish oblige able deduct better passive passive-mod the reported rep-q rep-to make-let ger-inf adj-to prep phrasal phr-work rel ed-ing so-such more-the tags indirect echo both cond3 should-have must-have words link colloc as-like little selves still w-order noun-noun in-at-on uncount1
- B2 (54): questions do-did perf narr had-been get-used adverbs fut-perf fut-long about-to cond cond3 mixed wish whether must-have neednt rather senses allowed passive said-to have-done rep-verbs reported ger-inf that-cl contrast rel part what-i the-moment uncount quant articles prefix agree-sv adj-order phrasal confused register markers time-win partly idioms rephrase linked it-is whatever seem substitute noun-prep get-make even-though2
- C1 (51): have habits perfect adv-place inversion cleft front unreal no-if mixed suppose hedge distance modals v-obj having participle get complement linkers comment ellipsis nominal cohesion nouns articles relative intens np-expand compare2 phrasal idioms colloc family linked stress accents impersonal future subj argument summary traps style prep-high it-obj rep-noun except past-fut as-though tense-mix

Список готовых уроков уровня впиши в `WRITTEN` в `theory.js`: кнопка «Теория» видна только у них.
Слова владельца: «показывает максимально подробно теорию, показывает примеры, анимации может какие то для большего понимания, и попутно спрашивает у ученика вопросы… чтобы было по живому на уроке».
Самое важное – верный английский и ровно один верный ответ у каждого задания. Каждый модуль перечитай ещё раз как строгий редактор, прежде чем отправлять.

## 2. Предметы к урокам
Слова владельца: «можешь нагенерировать картинок что под уроки подставлять? допустим тут подставить штучку которая щелкает между кадрами когда фильм снимают». Свои рендеры в Blender (`pip install bpy` в отдельное окружение), бесплатно, без генераторов картинок. Вид как у снимка вещи: чёрный сатин, анодированный алюминий, матовое стекло, немного синего света. Не мультяшно. Одна камера, прозрачный фон, около 720×720 webp, 15–40 КБ, `img/things/<имя>.webp`. Сначала три пробы (хлопушка, чемодан, чашка) и картинка владельцу; остальные около 40 – после его «да». На страницы их ставит первый.

## 3. Тест уровня
К `gauge/bank.js` (файл первого) нужно по 4 новых текста для чтения и по 4 для слуха на уровень, по тому же виду, что `G_READ` и `G_HEAR`. Клади их в `team/bank-3.js`, первый перенесёт. Звук не записывать.

## 4. Позже
Владелец пришлёт список тем для 500+ уроков. До этого список сам не придумывать, цифру на сайте не менять.
