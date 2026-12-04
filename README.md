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

## Exigences

Terminées : F1, F2, F3, F4

Non terminées : F5 à F10, B1 à B4
