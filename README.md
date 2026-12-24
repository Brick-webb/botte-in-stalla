# Botte in Stalla

Picchiaduro 2D in pixel art per 1-4 giocatori, sullo stesso PC o online, ispirato alla Stalla di Blur. Gira nel browser, senza installare niente.

![Schermata iniziale](immagini/titolo.png)

## Come si gioca

**[Gioca subito nel browser](https://brick-webb.github.io/botte-in-stalla/)** con Chrome o Edge, oppure scarica `index.html` e aprilo sul PC. Al primo avvio parte il tutorial. Meglio a schermo intero (F11).

| Azione | Tastiera 1 + mouse | Tastiera 2 | Controller (Xbox / PlayStation) |
|---|---|---|---|
| Muoviti | A / D | Frecce | Levetta |
| Salta | Spazio | Freccia su | A / Croce |
| Attacca | Click sinistro | J o Num 1 | X / Quadrato |
| Para | Click destro | K o Num 2 | LB / L1 |
| Schiva | Shift sinistro | L o Num 3 | B / Cerchio |
| Speciale | Q | U o Num 4 | Y / Triangolo |
| Mossa finale | R | I o Num 5 | RB / R1 |

Esc mette in pausa, M toglie l'audio. In 3 o 4 sullo stesso PC servono uno o due controller; online ognuno usa i propri tasti.

## Cosa c'è dentro

- 9 lottatori, ognuno con combo, speciale, finale, vittoria e sconfitta diverse
- Online da 2 a 4 giocatori: crei una stanza e mandi il link o il codice agli amici
- Combattimento libero, 2 contro 2, giocatori contro CPU, arcade, allenamento e tutorial

![Selezione](immagini/selezione.png)
![Rissa in quattro](immagini/rissa.png)
![Online](immagini/online.png)

## Modificare il gioco

Il codice è in `src/`. Dopo una modifica esegui `python3 build.py`: ricrea `index.html`.
In `personaggi/` ci sono gli script usati per disegnare i lottatori; per rieseguirli servono anche i modelli base di MakeHuman, non inclusi.

## Crediti

- Modelli di partenza dei corpi e dei vestiti: MakeHuman (CC0)
- Collegamento online: PeerJS (licenza MIT, vedi `librerie/PEERJS-LICENSE.txt`)
- Caratteri Jersey 10 e Jersey 25 (SIL Open Font License, vedi `font/OFL.txt`)

Progetto amatoriale fatto da un fan. Non è ufficiale: i creator a cui si ispira non lo hanno realizzato né approvato.
