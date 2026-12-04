# Sondages en direct

Dépôt Git : https://github.com/idflxw0/TP-WEB-SOCKET

## Lancement
```bash
docker compose up --build -d
```
Puis ouvrir http://localhost:3000

Token de test de l'animateur : `test-token`

## Événements socket.io
| Nom | Sens | Données |
|---|---|---|
| connexion (`auth`) | client → serveur | `{ pseudo }` |
| `connect_error` | serveur → client | `Error` avec la raison du refus |

## Exigences
Terminées : F1