# Sondages en direct

Dépôt Git : https://github.com/idflxw0/TP-WEB-SOCKET

## Lancement

```bash
docker compose up --build -d
```

Puis ouvrir http://localhost:3000

Token de test de l'animateur : `test-token`

## Événements socket.io

| Nom                | Sens             | Données                                                          |
| ------------------ | ---------------- | ---------------------------------------------------------------- |
| connexion (`auth`) | client → serveur | `{ pseudo }`                                                     |
| `connect_error`    | serveur → client | `Error` avec la raison du refus                                  |
| `room:list`        | serveur → client | `string[]` : les salles                                          |
| `room:join`        | client → serveur | `room: string`, réponse `{ ok: true }` ou `{ ok: false, error }` |

## Exigences

Terminées : F1, F2

Non terminées : F3 à F10, B1 à B4
