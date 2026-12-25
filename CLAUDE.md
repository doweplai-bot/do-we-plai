# Do we plAI? — guía del proyecto para Claude Code

Colección de juegos familiares para tablet, móviles y tele. Creada por **Ignacio Gómez del Agua**.
Todo el texto de la interfaz está en **español de España**. Responde al usuario en español.

## Estructura

```
index.html            ← TODA la app: HTML + CSS + JS en un solo archivo (~420 KB)
sw.js                 ← service worker (modo sin conexión). Sube V='doweplai-vN' en cada cambio publicado
manifest.webmanifest  ← app instalable (PWA)
img/                  ← ilustraciones de cada juego (<juego>.webp, 510×319) y mapas SVG (Natural Earth)
icons/  fonts/  og.png← icono, fuentes locales (Lilita One, Nunito) e imagen para compartir
tests/                ← pruebas con jsdom (ver abajo)
tools/                ← scripts auxiliares (cartas imprimibles de Stop relámpago, mapas)
```

No hay framework ni build: se edita `index.html` directamente. Mantén todo en ese único archivo
salvo imágenes, fuentes y mapas.

## Arquitectura de index.html

- **Estado global `S`** (const). `S.screen`: `home | setup | lobby | play | roulette | join`. `S.game` = clave del juego.
- **Pantallas**: `<section id="<clave>" class="play hide">` por juego; `#home`, `#setup`, `#zlobby`, `#zjoin`, `#roul`.
- **Menú**: el catálogo son las tarjetas `.gcard[data-game]` de `#home .games`, que no se ven: `renderMenu()` saca de ellas el juego destacado (`#hero`), las filas por categorías (`#hrows`) y la ficha de cada juego (`#gsh`). Datos de cada juego en `META` (categorías, jugadores mín/máx, minutos, edad) y `OPTS` (título, `sub`, reglas `how`, `groups` de opciones, `min` jugadores).
  Filtros en `HF` (tiempo y peques, `localStorage 'juegos-filtro'`); ningún filtro esconde juegos: los que no encajan salen apagados al final, con el motivo (`gWhy`). Jugadores, ajustes y velada se abren en ventanas `.sheet` (`shOpen(id)`): `#shp`, `#shc`, `#shn`. La velada se empieza desde el destacado `#velb` (ventana `#autom`; `AU.w`: sorteo, a mano o sobre la marcha; `S.auto.pool` son sus juegos (con `S.auto.draw` los sortea `progDraw()` al empezar, sin repetir los de sorteos anteriores: `localStorage 'juegos-sorteo'`; «Sortear otros juegos» lo repite) y se eligen en el cartel `#rgrid`, sin ruleta).
  Orden del inicio: buscador (`#hsq`, `hsFind()`; mientras hay texto, `#hrows` enseña los resultados y se oculta `#htwo`); destacado y velada (`#htwo`); título (`#hask`) con jugadores, tiempo y peques (`#hctl`); filas, preguntas frecuentes (`#hfaq`, HTML fijo con `<details>`: revisarlas si cambia lo que cuentan) y pie con los créditos (`#hcred`).
  El destacado (`#hero`) sale siempre con un motivo: `heroMot(L, ahora)` devuelve los que se cumplen (juego del mes, revancha, fechas `FECHAS`, novedades `NUEVOS`, olvidados, no jugados, `IDEAL` según jugadores), con datos solo de este dispositivo (`juegos-hist` y `juegos-uso`). Cambia cada día y «Otro» pasa al motivo siguiente. **Al añadir un juego, ponlo en `NUEVOS` con su fecha.** Prueba: `tests/destacado.js`.
  «¿Jugáis por equipos?» (`#autw`) usa los mismos equipos que el inicio (`S.tm`); con móviles se reparten en la sala. Con equipos hay un trofeo final «Equipo campeón».
  🏆 abre «Resultados» (`#shn`), sin botones. Al acabar la velada, `veladaFin()` ofrece la entrega de trofeos (`troOpen`), también en `#velm`.
  El menú de la partida es `menuOpen()` (`#ov.men`). Abrirlo no debe llamar a `nightRecord()`: solo se apuntan los puntos al salir o empezar de nuevo.
- **Modo con móviles** (`S.zn=true`): la tablet es anfitriona y difunde `gState()` cada 400 ms; los móviles envían `act(a,{...})`, que llega a `onAct(i,d)`.
  - Dentro de Claude usa `claude.use('room')`; fuera (GitHub Pages) usa PeerJS (id `juegosenfamilia-concurso-<CÓDIGO>`).
  - **Cuidado:** `gState()` ya usa las claves `g`, `code`, `ph`, `players`, `ov`, `paused`… El objeto que devuelve cada `stX()` no puede usar esas claves (un `g:` rompió Sopa de letras).
- **«Yo también juego en este aparato»** (`#yow` en la sala; prueba `tests/yojuego.js`): quien dirige es además un jugador de `NP` con id `YOID`. Usa el mismo mando de los móviles (`#zjoin.yo` sobre el tablero, `JS`, `renderPad`): `gSend` se lo pasa con `yoFeed` y `act()` llega a `onHostMsg` sin salir a la red (`jSend`).
  El mando sale solo cuando hay algo que tocar y vuelve al tablero al terminar (`yoPaint`). Excepciones: `YOM` (se juega ante la pantalla) y `YOX` (secretos), que solo avisan en el botón «Mi mando»; `YOS` (Geo 360, Zoom, Foto misteriosa, ¡Toca primero!) enseña las dos cosas a la vez. **Al añadir un juego, mirar si va en alguna de esas listas.** En código de móviles, usar `jOn()` y no `S.screen==='join'`. No se combina con el modo tele.
- **Cada uno con su imagen** (prueba `tests/cadauno.js`): si quien dirige juega en su aparato, `gState` lleva `xim` y en los juegos de `XIG` (Geo 360, Zoom, ¿Quién falta?, Foto misteriosa, el puzle, ¡Toca primero!) cada móvil enseña también la imagen (`xiOn(st)`). Geo usa un visor propio en `#zjgg` (`ggJ`), fuera de `#zjbody` para que no se destruya al repintar; las demás se dibujan en `#jxicv` (`XIP`). Sin `yoIn()` no se envía nada de esto.
  Foto misteriosa: el móvil pide la foto (`fmi`) y la tablet la envía aparte (`{fmimg,id}`); vive en `FMX`, en memoria. Si cambia a quién llegan las fotos, cambiar su aviso de privacidad.
  Pasar de ronda desde cualquier móvil: `xnx` lleva el texto del botón del tablero (`xnBtn`, por su texto: «Siguiente…», «Ver resultados», «Otra ronda»…). **Al añadir un juego en el que haya que mirar una imagen, ponerlo en `XIG`.**
- **Relevo** (prueba `tests/relevo.js`): la tablet manda a los móviles una copia de la partida (`relCopia`, `{bk}`, la misma que `hostSave`; como mucho cada 4 s y solo si cambia), que vive en `BK`, en memoria. Si se cierra el aparato que dirige, el móvil lo nota a los 10 s sin recibir nada (`vig` en `netJoin`) y otros 10 s después ofrece «Seguir la partida desde aquí» (`#zjrel`): abre la sala con el mismo código y sigue con `hostRestore(H,NET)`. El aparato que vuelve entra como jugador (`relPerd`).
  Al seguir (`rcGo`), en los juegos de `RND` se repite la ronda a medias. **Al añadir un juego a `RND`, ponerlo también en `RNF`.** `JS.jn` invalida las conexiones antiguas.
- **Revancha para dos** (`S.duel`, `duEnd`, `duGo`): al acabar una partida de dos, sin velada ni equipos, serie al mejor de 3 o 5; la recién acabada cuenta como la primera. El marcador usa `#autob`. Los empates no cuentan.
- **Jugar a distancia** (`#zlej` en la sala, ventana `#shl`; categoría `lejos`, lista `LEJ`): enlace `#sala-código`, llamarse por teléfono y jugar también en el aparato que dirige. **Al añadir un juego, ponerlo en `LEJ` si el móvil trae todo lo necesario** (nada de música, cámara, moverse o pulsar antes que nadie).
- **Nivel de cada jugador** (prueba `tests/niveles.js`): normal, peque o experto, por nombre, en `NIV` (`localStorage 'juegos-niv'`; `lvOf(p)`). Se cambia en «¿Quién juega?» y en la sala. En los juegos por turnos, `lvDo(i,'<config>',f,'<mazo>')` saca la carta con el nivel del jugador `i`.
  En el Concurso cada nivel tiene su pregunta (`S.q.v`, `zV(q,i)`). Si la pregunta es igual para todos, a los peques se les quitan dos respuestas (`KC`, `kcOf`). **Al añadir un juego de preguntas, usar uno de los dos.**
- **Para dos** (`DOS`, lista ordenada; categoría `dos`) sale la primera con 2 jugadores. **Favoritos**: `FAV` (`localStorage 'juegos-fav'`), corazón en la ficha del juego.
- **Reacciones** (`RXS`, `rxPaint`, `rxShow`): el móvil las ofrece solo cuando no hay nada que tocar; vuelan por el tablero, sin sonido (hay juegos que escuchan). Se quitan en Ajustes (`S.fx.rx`).
- **Mensajes** (`MSJ`, `msIn`, `msShow`, `msPaint`; prueba `tests/mensajes.js`): el botón 💬 del móvil está siempre a mano; el mensaje (80 letras) sale 6 s en el tablero y en los móviles (`st.xms`). Solo en memoria, siempre como texto (`textContent`). Se quitan en Ajustes (`S.fx.msj`).
- **Salir de la sala** (`XV`, `xvMsg`, `xvPad`; prueba `tests/salir.js`): el botón 🚪 del móvil propone salir, la partida se para y se pregunta a todos; si todos aceptan, la tablet manda `{bye:1}` y cierra la sala. No se espera a los móviles desconectados. En la sala de espera cada uno sale por su cuenta.
- **Modo tele** (`S.tv`, `tvSet`, `#tvx`; prueba `tests/tele.js`): se pone y se quita en la sala (no se combina con «Yo también juego»: al apuntarse, se quita), en el menú de la partida o desde el móvil con el mando (`tvoff`). Con él puesto, al tocar la pantalla o mover el ratón salen unos segundos los botones para quitarlo.
- **Seguir tras el menú**: `menuOpen()` guarda lo que quedaba de reloj (`TTP`) y «Seguir jugando» lo retoma. Los juegos nuevos con `turnTimer` o `tgClock` no tienen que hacer nada.
- **Compartir wifi** (`#zwifi` en la sala, ventana `#shw`): QR `WIFI:…` dibujado en la tablet (`wfStr`). Los datos se escriben a mano y viven solo en `localStorage 'juegos-wifi'`: nunca en `S` ni en `gState`. Prueba: `tests/wifi.js`.
- **Ajustes guardados** (`juegos-cfg`): al cargar se mezclan con los de serie, porque los guardados antes de añadir una opción no la tienen (Estatuas se quedó sin canciones por eso). Prueba: `tests/ajustes.js`.
- **Navegadores antiguos** (prueba `tests/antiguos.js`): nada de `?.`, `??` ni sintaxis posterior a 2018 en `index.html`: un navegador que no la entienda no ejecuta nada y la portada se queda congelada. Usar `nn(a,b)` y `foc(id)`. En CSS, `top/right/bottom/left` en vez de `inset`, y `vh` antes de cada `dvh`.
  La portada lleva su propio guion aparte (`cvReady`, aviso `#cverr` con el detalle del fallo) y pocas imágenes en movimiento.
- **Voz** (prueba `tests/voz.js`): `speak(t)` lee por frases, con pausas, con la mejor voz del aparato (`vzP` puntúa: España primero, luego calidad) o la elegida en Ajustes → «Elegir la voz» (`#shv`; `localStorage 'juegos-voz'`). `speak(t,v)` con velocidad fija lo dice de un tirón. Para callar, `calla()`, **nunca `speechSynthesis.cancel()` a secas** (seguiría con la frase siguiente). Si una espera depende de lo que tarda la voz, `vzSeg(t,c)`.
  Las voces «con internet» (`localService===false`) envían el texto a Google o Microsoft: no se usan solas salvo que no haya otra.
- **Reloj**: usa siempre `NOW()` (no `performance.now()`): la pausa congela el tiempo. `turnTimer(seg, alAcabar, idBarra)` y `turnTimerPaint(idBarra, total)`.
- **Utilidades**: `$()`, `esc()`, `pick()`, `shuffle()`, `nrm()` (mayúsculas sin tildes), `scH(P,{now,b})` (marcador), `podium(P)`, `show(t,p,botones)` (overlay), `speak(t)` (voz), sonidos `blip tock buzz roll whoosh fanfare applause`, `seenPop(clave,mazo)` (no repetir preguntas entre veladas), `avOf(p,i)` (avatar).
- **Juegos nuevos (desde Bingo)** usan helpers comunes: `gxP(prefijo,{n,w,sc,ic,t,p,g,f,bar,ph})`, `gxPass`, `gxPl`, `gxBar`, `mkPad` (pizarra de dibujo), `GXA[clave]=(i,a,d)=>{}` para acciones de móviles; en el móvil, botones `data-jx="accion:valor"` y `data-jxt="accion:idInput"`.

- **Juegos de mesa** (Colorines `co`, Dominó `dn`, Enlaza `en`, Conquista `tq`): un objeto `r` por partida (`TGK`), reloj común `tgClock` que se congela con pausa y menú, y botones `data-jtg="accion:valor"` (envía) o `data-jtl` (selección local) en el móvil. Conquista usa las preguntas `DAQ` de ¡Dale al botón!

- **¿Verdad o mito?** (`mito`, `S.vm`): frases en `VMD` `[nivel, 1/0, frase, explicación]`; usa también `TGK`/`tgClock`. Prueba: `tests/mito.js`.
- **El monstruo a trozos** (`monstruo`, `S.mn`), **La línea del tiempo** (`linea`, `S.lt`, sucesos en `LTD` `[nivel, año, texto, emoji]`), **Zoom** (`zoom`, `S.zo`, dibujos en `ZOD`)
  y **La orquesta** (`orquesta`, `S.oq`, instrumentos en `OQI`; el instrumento `k` es del jugador `k % n`) usan también `TGK`/`tgClock`. Prueba: `tests/nuevos.js`.
- **Dímelo sin cantar** (`sincantar`, `S.lc`): una voz lee la canción y se responde con pulsador. Canciones en `LCD` `[grupo, título, autor, pista 1, pista 2, 'L'?]`.
  Solo las populares de dominio público (`'L'`) citan la letra; en las demás la pista la cuenta con otras palabras. **No añadir letras con derechos.** Prueba: `tests/sincantar.js`.
  Al descubrirla suena la muestra de iTunes de la grabación elegida en `LCI` (título → trackId); si no está, se busca por título.
- **Los nueve de diciembre de 2026** (código seguido tras Dímelo sin cantar; todos usan `TGK`/`tgClock`; prueba `tests/nuevos2.js`):
  Habla al revés (`reves`, `S.rv`; graba con `MediaRecorder`, los audios solo viven en `RVA`: **ni se guardan ni se envían**), Desactivad la bomba (`bomba`, `S.bo`; cada módulo de `BOG` inventa su manual `man` y su solución `sol`, que nunca va a los móviles), El sombrero (`sombrero`, `S.sm`, mínimo 4),
  El reloj interno (`reloj`, `S.ri`; cada móvil mide su tiempo), El tesoro de casa (`tesoro`, `S.te`, retos en `TED`), Estatuas (`estatuas`, `S.et`; muestras de iTunes de las canciones bailables `ETS`, precargadas en `ETA`; **nunca música sintetizada**, el usuario no la quiere), Historias encadenadas (`historias`, `S.hs`), La isla (`isla`, `S.is`, reglas en `ISR`) y El amigo invisible (`amigo`, `S.am`; sin puntos, fuera de veladas y ruleta: `GK` y `auList`).
  Ayudantes: `data-jt1="accion:valor"` y `data-jt1t="accion:idInput"` (el móvil envía una sola vez por `qid`), `nwIn` (campo de texto en la tablet que no se pierde al abrir el menú), `r.mudo` (reloj sin tictac final) y `nwQuiet` (sin música de fondo).
- **Juegos con cámara** (24-12-2026; usan `TGK`/`tgClock`; prueba `tests/camara.js`): `CAM`, `camOn('user'|'environment')` (true, false sin permiso, null si ya no hace falta), `camOff`, `camNeed` (cuándo puede seguir encendida; si no, se apaga sola), `camDraw` y `camLoop`.
  **Privacidad:** la imagen se analiza en el aparato; nunca meter imágenes en `S` (se guarda en `localStorage`) ni en `gState`. El aviso verde (`privH`, texto en `OPTS.<clave>.priv`) sale en la ficha, las opciones y antes de encender la cámara: si cambia lo que se hace con la imagen, hay que cambiarlo.
  Un, dos, tres, pollito inglés (`pollito`, `S.pg`; `pgDiff` mide el movimiento por carriles descontando los cambios de luz; hasta 4 por carrera, umbrales en `pgT`),
  No te rías (`risa`, `S.rs`; sonrisas con MediaPipe Face Landmarker 0.10.14, unos 14 MB, desde jsDelivr y Google Storage, guardado por `sw.js` en la caché aparte `CARAS`; umbrales en `rsThr`; sin detector, los demás hacen de jueces; chistes en `RSJ` `'pregunta|respuesta'`)
  y Foto misteriosa (`misterio`, `S.fm`; las fotos viven solo en `FMF`; el móvil la envía con `act('fmf')`; nombres falsos en `FMW`).
- **Estatuas 2.0** (`estatuas2`, `S.ev`, partida en `S.ev2`; prueba en `tests/camara.js`): la música es la de Estatuas (`ETA`; `etC()`/`etR()` dan la configuración y la partida del juego que toque). La cámara queda tapada (`evOjo(0)`, pista con `enabled=false`) mientras se baila y se destapa al decir «¡Estatuas!».
  `evMove` busca la mancha de movimiento más grande (umbrales en `evT`; si se mueve casi toda la imagen, se ignora) y `evRepPaint` pinta la repetición con los fotogramas de `EVM.f`: **solo en memoria, se borran al volver la música; nunca en `S` ni en `gState`**.
- **Sigue la canción** (`sigue`, `S.sk`; prueba `tests/sigue.js`): suena una muestra de iTunes (canciones `SGD`, `sgMeta`), se corta, un sorteo elige quién canta el trozo que falta y luego se oye su voz encima.
  Usa Web Audio (no `SAUD`) para que todo vaya con el mismo reloj: `skRun` lleva las etapas con `ac().currentTime`, `skCuts` elige dónde cortar, `skCut` descuenta el retraso del altavoz y `S.sk.lag` guarda el ajuste a mano.
  La canción y la voz viven solo en `SKA` (memoria): ni se guardan ni se envían. No enseñar nunca la letra. Amazon Music no sirve: su API web está en beta cerrada y no reproduce.
- **Los diez de Nochebuena** (24-12-2026; todos con `TGK`/`tgClock`; prueba `tests/nuevos3.js`): La subasta (`subasta`, `S.su`, temas `SUD`), Mímica (`mimica`, `S.my`, `MYL`; mínimo 3),
  Dibuja lo que te digo (`dictado`, `S.dq`, figuras `DQF`; mínimo 3; los dibujos de los móviles no se reenvían), Cuatro en raya por equipos (`cuatro`, `S.cr`, preguntas `DAQ`), ¿Quién lo diría? (`quiendiria`, `S.ql`, `QLQ`; mínimo 3),
  La habitación cerrada (`habitacion`, `S.hc`; cada candado de `HCG` inventa su enunciado, pistas y solución, que nunca va a los móviles), El globo (`globo`, `S.gb`), El dragón duerme (`dragon`, `S.dg`, misiones `DGM`), Explota burbujas (`burbujas`, `S.bb`) y Pon esta cara (`caras`, `S.cx`, 50 caras `CXT` hechas con los gestos de `CXG`; fotos solo en `CXF`, en memoria).
  La partida va en `S.<xx>2`. Botones de la tablet: `nwOn(clave,{accion:(r,v)=>…})` con `data-nb="accion:valor"` (`nwB` los pinta).
  Micrófono: `MIC`, `micOn`, `micOff`, `micCal` (mide el ruido de la casa) y `micDb`. **Solo mide el volumen: no graba ni envía nada**, y así lo dice el aviso verde.
- **Cuadraditos** (`cuadros`, `S.cd`, partida en `S.cd2`; prueba en `tests/nuevos3.js`): puntos y rayas. Numeración de líneas y cuadrados en `cdXY`, `cdBx` y `cdSd`; el tablero es el SVG `cdBd`, igual en tablet y móviles.
- **El puzle a trozos** (`puzle`, `S.pz`, partida en `S.pz2`; prueba en `tests/nuevos3.js`): una foto (cámara, archivo o un dibujo de los juegos) partida en piezas. Con móviles, cada uno tiene las suyas (`r.H`); con tablet, por turnos.
  La foto vive solo en `PZF` (tablet) y `PZJ` (móvil), en memoria: ni en `S` ni en `gState`. El móvil la pide con `act('pzi')` y la tablet la envía una vez con `NET.one({pzimg,id})`. `pzEq` deja intercambiar piezas casi iguales (cielo, pared).
- **Dados mentirosos** (`dados`, `S.dm`), **¿Quién falta?** (`falta`, `S.fa`, dibujos de `ZOA`) y **El detector de mentiras** (`mentiras`, `S.mt`, preguntas `MTD` `[nivel, texto]`; mínimo 3) usan `TGK`/`tgClock`, con la partida en `S.<xx>2`. Prueba: `tests/nuevos4.js`.
- **¡Vaya cara!** (`vaya`, `S.vy`, partida en `S.vy2`; situaciones `VYD` `[emoción, texto]`; mínimo 3; prueba `tests/vaya.js`): uno pone la cara de una situación secreta y los demás la eligen entre varias. `vyOpts` escoge las opciones según el nivel (en fácil, sin emociones parecidas, `VYN`; en difícil, tres más de la misma). Usa `TGK`/`tgClock`. No usa la cámara. Las situaciones nuevas, al final de `VYD`.
- **Museo de caras** (`galeria`, `S.gc`, partida en `S.gc2`; mínimo 3; prueba en `tests/camara.js`): el hermano de ¡Vaya cara! con la cámara de cada uno; comparte `VYD`, `vyOpts` y el mazo. Todos se hacen la foto a la vez y los retratos salen de uno en uno. Las fotos usan lo de Foto misteriosa (`FMF`, `FMX`, `fmi`; `FMG` son los juegos que lo comparten): **solo en memoria, nunca en `S` ni en `gState`**. Si cambia a quién llegan, cambiar su aviso de privacidad.
- **Cine mudo** (`cine`, `S.ci`, partida también en `S.gc2`; prueba en `tests/camara.js`): Museo de caras con vídeos de 3 s y el mismo código (`gcV()` dice cuál de los dos es; textos en `gcT`). El vídeo son 30 fotogramas en una sola imagen (`ciFr` la hace, `gcPic` la reproduce) que viaja como una foto: sin formatos de vídeo ni sonido. Misma privacidad que las fotos.
- **¿Qué suena?** (`suena`, `S.qs`, ruidos `SOD` `[grupo, texto, emoji]`) y **¿Quién ha hablado?** (`voces`, `S.qh`, frases `VZD`, disfraces `VOX`): mismo código y misma partida, `S.qs2` (`qV()` dice cuál es; textos en `qT`); mínimo 3; prueba `tests/nuevos5.js`. `grRec` graba igual en la tablet y en el móvil; el sonido viaja en crudo (`adEnc`/`adDec`) porque iPhone y Android no comparten formato.
  Los sonidos viven solo en `AUD` y `JS.qs`, **en memoria: nunca en `S` ni en `gState`**. En ¿Quién ha hablado? no se puede saber quién es hasta el final: `a` viaja como -1, el marcador no lo señala y el autor también vota (no cuenta). Ruidos y frases nuevos, al final de su lista.
- **¿Qué ha cambiado?** (`cambiado`, `S.cb`, partida en `S.cb2`; prueba `tests/nuevos5.js`): foto de antes, cambios a escondidas y foto de después; se corrige de viva voz. Las fotos viven solo en `CBF` (tablet): **ni en `S` ni en `gState`, ni se envían**.
- **El espejo** (`espejo`, `S.ep`, partida en `S.ep2`; prueba `tests/nuevos5.js`): posturas con MediaPipe Pose Landmarker (mismo paquete que No te rías; el modelo lo guarda `sw.js` en `CARAS`). `epK` pasa los puntos al cuadrado del espejo, `epV` mide cada trozo del cuerpo en «torsos» y `epSc` da el parecido de 0 a 100. Sin detector, elegís vosotros la mejor copia. Fotos solo en `EPF` (tablet).
  Al probar el detector con imágenes sueltas, repetir cada una varios fotogramas: sigue a la persona de la imagen anterior.
- **La carta tapada** (`tapada`, `S.tp`, partida en `S.tp2`, cartas `TPC`), **Palabras en clave** (`clave`, `S.kv`, `S.kv2`, palabras `KVE` fáciles y `KVM`; equipos por posición par e impar; mínimo 4) y **Cinco dados** (`cinco`, `S.yz`, `S.yz2`, casillas `YZC`); prueba `tests/nuevos6.js`. Usan `TGK`/`tgClock`.
  La carta tapada solo viaja a los móviles cuando alguien la mira o ya está descubierta. En Palabras en clave la solución solo la pinta el móvil de quien está al mando.
- **Rondas: entrar tarde, remontada y ronda de prueba** (prueba `tests/mejoras.js`). `RND` lista los juegos en los que todos juegan cada ronda `[función que pasa de ronda, partida, opciones]` y `rndW` envuelve esa función. **Al añadir un juego así, ponerlo en `RND` y en la línea de `rndW`.**
  Quien entra con la partida empezada espera en `LATE` y `lateIn` lo mete en la ronda siguiente; en los demás juegos, en la partida siguiente (`NEW`). Remontada: `remIni`/`remFin`, a quien va último le vale doble la última ronda (mínimo 3 rondas; se quita en Ajustes, `S.fx.rem`).
  Ronda de prueba: `pracGo`/`pracEnd` con `S.prac`; no puntúa ni se apunta en el historial. Los avisos van en `#gtip`, dentro del marcador, con los pasos de `OPTS.<clave>.how`.
- **Pasar de ronda sola** (`asTick`, `S.fx.as`: 5, 10 o 0 segundos, en Ajustes; prueba `tests/solo.js`): con los resultados en el tablero, cuenta atrás en el botón de seguir (`asBtn` lo reconoce por su texto: «Siguiente…», «Ver resultados», «Sumar…», «Otra ronda»…) y se pulsa solo. «✋ Esperar» la para y tocar el tablero la reinicia. No cuenta en pausa, con ventanas abiertas ni en la ronda de prueba, y no corta a la voz.
  `ASL`: juegos en los que se corrige a mano, con 10 s más. **Al añadir un juego, usar uno de esos textos solo en la pantalla de resultados, y mirar si va en `ASL`.** En la velada manda su ritmo: `S.auto.rit` `'auto'` (también se eligen y empiezan solos los juegos: `ritTick`, y cuenta atrás en `#rplay` y en «Siguiente juego») o `'mod'` (nada pasa solo). Se elige en `#aur`, se cambia en el menú de la partida (`rit`) y se recuerda en `S.fx.rit`. Prueba: `tests/ritmo.js`.
- **Clasificación de la velada** (`velCl`, `clPaint`, `#ovc`; prueba en `tests/ritmo.js`): al acabar cada juego sale en el aviso final, con quién sube y baja y los totales por equipo; en el último no, para no destripar los trofeos. Va en `S.ov.cl`; los móviles reciben su puesto en `xcl`.
- **Velada por tiempo** (solo en el sorteo; `AU.mi`, `S.auto.min`; prueba en `tests/ritmo.js`): `vtFit` sortea juegos que quepan según los minutos de `META` y `velAj`, tras cada juego, quita o añade según el ritmo real, con 5 minutos guardados para los trofeos. Cuenta desde el primer juego (`S.auto.t0`). **Al añadir un juego, poner en `META` una duración realista.**
- **Comprobar línea y bingo** (`S.bg2.chk`; `bgCheck`, `bgVote`, `bgRes`; prueba `tests/bingo.js`): al cantar, el juego se para, los números salen en grande y cada uno confirma o impugna en su móvil; en la tablet, de viva voz. **Deciden los jugadores, no la app** (lo pidió el usuario): el premio se da solo si todos confirman. Si no están de acuerdo (`c.sp`), se marcan los números que han salido y se puede cambiar el voto; a los 45 s sin acuerdo, sigue el juego. Sin premio, no se vuelve a cantar hasta la bola siguiente (`r.no`).
- **Impugnar en ¡Pásala!** (`S.im`, última palabra pasada; `S.iv`, votación; `impGo`, `impVote`, `impRes`; prueba `tests/pasala.js`): la mecha se para, votan los demás (en la tablet se decide de viva voz) y, si no vale, `loseLife` quita una vida, igual que la bomba. El empate da la palabra por buena.
- **La marea** (final de ¡Dale al botón!): al acertar, la isla sube 26, 20 o 16 según el orden de respuesta y 14 a partir del cuarto (`r.up`); `daSea` toma la escala de las alturas de antes para que se vea subir.
- **¿Os ha gustado?** (`GUS`, `localStorage 'juegos-gusta'`): al acabar cada partida; orienta `progDraw` y «¿No sabes a qué jugar?». **Votar el siguiente juego** (`S.vt`, `voteGo`): en la velada con móviles, tres juegos y 25 s.
- **¿No sabes a qué jugar?** (tarjeta `#qpw` bajo la velada y ventana `#shq`; prueba en `tests/mejoras.js`): hasta nueve preguntas (`QPQ`) que cambian según lo contestado; `qpS(k)` puntúa cada juego y da los motivos que se enseñan. Los juegos se clasifican en `QPTI` (tipo; **todo juego nuevo tiene que estar en alguno**), `QPM` (con marcha), `QPP` (de pie), `QPR` (de reír) y `QPJ` (todos a una); la duración y la edad salen de `META`. Letra grande en el móvil: botón «Aa» (`#zjbig`, usa `S.fx.big`).
- **Contenido y repeticiones** (prueba `tests/contenido.js`): `seenPop(clave,mazo)` saca primero lo que no ha salido nunca en el aparato (`localStorage 'juegos-seen'`) y después lo más antiguo. Se guardan los **índices**: añadir siempre al final de cada lista, nunca en medio ni borrar.
  Las ampliaciones están juntas, justo antes de `pintado general`; `addL` añade a la vez el texto y su nivel (`CQT`, `QPT`, `WQT`…). Concurso (`ZQ`) y ¡Dale al botón! (`DAQ`) comparten banco y clave `'dale'`: las preguntas nuevas van a `DAQ`. Los precios (`PRD`) llevan siempre fuente y fecha reales.

### Portadas
El usuario quiere que todas tengan a la familia de las ilustraciones originales, no dibujos planos. `tools/portadas/` la recorta de las originales de fondo liso (`recorte.js`) y la monta sobre un fondo de rayos con los objetos del juego (`portadas.js`, una función por juego): `node tools/portadas/montar.js carpeta juego`.

### Cómo añadir un juego nuevo
Hay que registrarlo en varios sitios (busca `canta` o `geo` como ejemplo y sigue el patrón):
1. Tarjeta `.gcard` en `#home` + clase de color `.gNN` + imagen `img/<clave>.webp`.
2. `<section id="<clave>">` con su CSS.
3. Config por defecto en la inicialización de `S` (`xx:{net:0,...}`), y añadirla a las listas de cargar/guardar configuración (`juegos-cfg`).
4. `OPTS.<clave>` y `META.<clave>`.
5. Los mapas de despacho: `CFG()` · `NEW()` · lista de secciones en `render()` · `render*` · `gState` (`st*`) · móviles (`pad*`) · `onAct`.
6. Si tiene preguntas: `seenPop('<clave>', S.<mazo>)` para no repetir.
7. Añade el juego a `TCAT` (trofeos) si encaja en una categoría, y la imagen a `CORE` en `sw.js`.
8. Ejecuta las pruebas.

## Pruebas

```
npm install          # instala jsdom
npm test             # arranque de todos los juegos en modo tablet + todos con 3 móviles simulados
node tests/<archivo>.js
```
- `tablet.js`: abre todos los juegos con 2, 3 y 5 jugadores. Los juegos que por defecto usan móviles (Bingo, Teléfono, Sopa, ¡Cántala!, ¡Dale al botón!, Colorines, Dominó, Enlaza, Conquista, Desactivad la bomba, El sombrero, Historias encadenadas, Foto misteriosa, Museo de caras, Cine mudo, ¿Qué suena?, ¿Quién ha hablado?) salen como «FALLO» en este test: es esperado.
- `antiguos.js`: la portada responde en navegadores antiguos, con ajustes guardados rotos y si la app no arranca.
- `contenido.js`: preguntas de sobra en cada nivel, sin duplicados y dos partidas seguidas sin repetir.
- `nuevos3.js [juego]`: los diez de Nochebuena, de cinco en cinco.
- `moviles.js [juego1,juego2]` (sin argumentos se reparte en cuatro procesos: en uno no caben en memoria): lobby + 3 móviles simulados (PeerJS falso). Hombre lobo, El sombrero y Palabras en clave necesitan 4 jugadores y salen «FALLO» con 3: es esperado.
- `dale.js`: partidas completas de ¡Dale al botón! (3 móviles; tablet con 2, 5 y 12), con el reloj acelerado. Tarda un par de minutos; `node tests/dale.js moviles` y `… tablet` se pueden lanzar a la vez.
- `mesa.js`: reglas y partidas completas de Colorines, Dominó, Enlaza y Conquista (lanza varios procesos, menos de un minuto).
- `equipos.js`: en todos los juegos, los puntos por equipos (`teamBar()`, `#teambar`) van dentro del marcador `.side` o junto al botón Menú, nunca flotando.
- `ritmo.js`: velada automática y con moderador.
- `nuevos5.js [suena|voces|cambiado|espejo]`: los cuatro de micrófono y cámara.
- `nuevos6.js [tapada|clave|cinco]`: los tres de mesa y farol.
- `vaya.js`: ¡Vaya cara!
- `mensajes.js`: mensajes desde los móviles.
- `bingo.js`: comprobar línea y bingo entre todos.
- `pasala.js`: impugnar palabras.
- `solo.js`: las rondas pasan solas tras los resultados.
- `dibuja.js`: «Borrar todo» de Dibuja y adivina, en la tablet y desde el móvil (en el móvil, `data-jx` es solo para `accion:valor`: el botón lo usaba y no hacía nada).
- `ids.js`: ningún `id` creado por el código coincide con uno fijo de la página (cada juego reserva `x??` + `ic t p g f n w sc x`; «¡Lista!» de Foto misteriosa falló por eso).
- `inicio.js`: menú de juegos (buscador, filtros, contador de jugadores, ventanas, ficha y arranque).
- `velada-selector.js`: elegir los juegos de la velada (sorteo y a mano, con tablet y móviles). `menu.js`: menú de la partida.
- `geo-busca.js`: búsqueda de lugares de Geo 360 con Mapillary lento, vacío, caído o con la clave mala.
- El resto prueban partidas concretas. `cancion.js`, `cantala.js` y `geo.js` simulan Apple Music y Mapillary con datos falsos.
- jsdom no tiene canvas ni audio: los avisos «Not implemented» son normales.
- Para ver la interfaz de verdad, abre `index.html` en Chrome (o sírvela con `npx serve .`).

## Servicios externos
- **Música** (Adivina la canción, ¡Cántala!, Dímelo sin cantar): vistas previas oficiales de 30 s de la API de búsqueda de iTunes (`itunes.apple.com/search`, sin clave). Nunca reproducir letras de canciones.
  **No poner `media=music` en la búsqueda**: Apple redirige los iPhone (y los iPad con versión móvil) a `musics://` y falla. Con `entity=song` basta.
- **Geo 360**: fotos de Mapillary (API Graph + MapillaryJS 4.1.2 desde unpkg). El *Client Token* del proyecto va integrado en `MLYK` (es público, de solo lectura). Si alguien guarda otro en el juego (`localStorage 'juegos-mly'`) se usa ese y, si falla, se borra y se vuelve al integrado. Mantener la atribución del visor (licencia CC BY-SA).
  `ggFind()` pide 6 zonas pequeñas a la vez (`limit` bajo, 7 s por tanda, 3 tandas): las zonas grandes en ciudades densas tardan o fallan. La clave mala llega como error 190 con estado 400 o 500, no 401.
- **Mapas**: `img/mapa-mundo.svg` y `img/mapa-espana.svg`, generados de Natural Earth (dominio público) con `tools/mapas.py`. Si cambias el SVG de España, actualiza `MPES` en el JS (proyección y recuadro de Canarias).
- **Red**: PeerJS 1.5.4 y qrcodejs 1.0.0 por CDN.
- **TURN (Metered)**: los TURN de serie de PeerJS no responden, y sin TURN los iPhone y los móviles con datos no conectan
  (ni siquiera en la misma wifi si el router no ayuda). `TURNU` en `index.html` es la URL de credenciales de Metered
  (cuenta `doweplai` en dashboard.metered.ca, plan de prueba de 500 MB/mes; el de 20 GB pide tarjeta). La clave es pública
  a propósito. Si se agota o se abusa: crear otra credencial en el panel y cambiar `TURNU`. `iceCfg()` cae a solo STUN si no responde.
- **Diagnóstico de conexión**: el móvil muestra «Detalles: …» al fallar (vías de móvil/tablet, estado ICE, error de PeerJS);
  la sala de la tablet avisa en `#znet` solo si no consigue vía `relay`.

- **Buy Me a Coffee**: «¿Te gusta?» (`#bmc`, en la cabecera del inicio) baja hasta la frase `#hbmc`, sobre el pie, cuyo botón lleva a `https://buymeacoffee.com/edustick` (la misma página que el proyecto EduStick; si cambia allí, cambiarla aquí).

## Publicar
GitHub Pages desde la rama `main` del repositorio `doweplai-bot/do-we-plai` → https://doweplai-bot.github.io/do-we-plai/
(GitHub CLI en `C:\Program Files\GitHub CLI\gh.exe`). Tras cada cambio, sube la versión en `sw.js` (`const V='doweplai-vN'`),
haz commit y `git push`: Pages se reconstruye en un minuto. `og:image` ya apunta a la URL absoluta de `og.png`.
Si algo «sigue fallando» tras publicar, recarga la web en todos los dispositivos (pueden tener la versión anterior abierta).

## Ideas pendientes (propuestas y no hechas)
Las doce uvas (Nochevieja; el usuario la descartó el 24-12-2026),
Pack de Navidad, modo Nochevieja, modo daltónico (el usuario lo descartó el 24-12-2026), compartir el podio como imagen,
perfiles de familia con estadísticas, editor de contenido propio, copia de seguridad (exportar e importar), modo clase, versión en inglés.
