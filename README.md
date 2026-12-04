# Sondages en direct

Dépôt Git : https://github.com/idflxw0/TP-WEB-SOCKET

## Lancement

```bash
docker compose up --build -d
```

- Participants : http://localhost:3000
- Animateur : http://localhost:3000/admin.html

Token de test de l'animateur : `test-token` (variable d'environnement
`ADMIN_TOKEN`, voir `.env.example`)

## Événements socket.io

| Nom                | Sens             | Données                                                          |
| ------------------ | ---------------- | ---------------------------------------------------------------- |
| connexion (`auth`) | client → serveur | `{ pseudo }`                                                     |
| connexion `/admin` (`auth`) | animateur → serveur | `{ token }`                                          |
| `connect_error`    | serveur → client | `Error` avec la raison du refus                                  |
| `room:list`        | serveur → client | `string[]` : les salles                                          |
| `room:join`        | client → serveur | `room: string`, réponse `{ ok: true }` ou `{ ok: false, error }` |
| `room:presence`    | serveur → salle  | `{ room, pseudos: string[] }` : les présents de la salle         |
| `poll:open`        | animateur → serveur | `{ room, question, choices: string[] }` (2 à 4 choix), réponse `{ ok: true }` ou `{ ok: false, error }` |
| `poll:close`       | animateur → serveur | `room: string`, réponse `{ ok: true }` ou `{ ok: false, error }` |
| `poll:state`       | serveur → salle et animateur | `{ poll, results: { choice, count }[] }`             |
| `poll:vote`        | client → serveur | `{ pollId, choice }`, réponse `{ ok: true }` ou `{ ok: false, error }` (sondage clos, choix inconnu, hors de la salle, déjà voté) |

`room:list` est aussi envoyé à l'animateur à sa connexion, ainsi qu'un
`poll:state` par sondage existant.

`poll:state` est envoyé à la salle et à l'animateur à l'ouverture, à chaque
vote accepté et à la clôture d'un sondage, et au seul arrivant quand il rejoint
une salle qui a un sondage (ouvert ou clos).

## Exigences

Terminées : F1 à F10

Non terminées : B1 à B4
