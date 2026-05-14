# Sécurité de l’authentification et protection de l’application

## Choix de la base de données

Pour ce projet, j’ai choisi d’utiliser **MySQL avec WampServer** comme système de gestion de base de données.

Ce choix permet de travailler avec une base de données relationnelle simple à installer, facile à administrer localement et bien adaptée à une application web de gestion. MySQL permet de stocker les utilisateurs, les rôles, les refresh tokens, les tentatives de connexion et les autres données métier du projet.

La base de données est utilisée avec **Entity Framework Core** afin de faciliter la création des tables, les migrations et les interactions entre l’API ASP.NET Core et MySQL.

---

# Fonctionnement de l’Access Token et du Refresh Token

L’application utilise un système d’authentification basé sur deux types de tokens :

- **Access Token**
- **Refresh Token**

Ce mécanisme permet de sécuriser l’accès aux routes protégées de l’API tout en évitant à l’utilisateur de devoir se reconnecter trop souvent.

## 1. Connexion de l’utilisateur

Lorsqu’un utilisateur se connecte, il envoie son adresse e-mail et son mot de passe depuis l’interface React vers l’API ASP.NET Core.

L’API vérifie d’abord si les identifiants sont corrects avec **ASP.NET Identity**. Si les informations sont valides, l’API génère deux tokens :

- un **access token**
- un **refresh token**

L’access token est retourné au frontend dans la réponse JSON. Le refresh token est envoyé dans un cookie sécurisé.

## 2. Access Token

L’access token est un token JWT utilisé pour accéder aux routes protégées de l’API.

Il contient certaines informations utiles sur l’utilisateur, comme :

- son identifiant ;
- son e-mail ;
- son nom ;
- son prénom ;
- son rôle ;
- son statut de compte.

Le frontend React conserve l’access token dans un `useState`, à travers le `AuthContext`.

Ensuite, lorsqu’une requête doit accéder à une route protégée, React envoie l’access token dans l’en-tête HTTP :

```http
Authorization: Bearer access_token
````

L’API vérifie alors :

* la signature du token ;
* l’émetteur du token ;
* l’audience du token ;
* la date d’expiration ;
* les rôles de l’utilisateur si la route est protégée par rôle.

Si le token est valide, l’accès est autorisé.
Si le token est absent, invalide ou expiré, l’API retourne une erreur `401 Unauthorized`.

## 3. Refresh Token

Le refresh token sert à générer un nouvel access token lorsque l’ancien access token expire.

Contrairement à l’access token, le refresh token n’est pas stocké dans React. Il est stocké dans un cookie sécurisé avec les propriétés suivantes :

```text
HttpOnly = true
Secure = true
SameSite = None
```

Grâce à `HttpOnly`, le refresh token n’est pas accessible par JavaScript. Cela réduit le risque de vol du token côté navigateur.

Dans la base de données MySQL, le refresh token brut n’est jamais stocké. Seul son hash est enregistré dans la table `RefreshTokens`.

La table `RefreshTokens` contient notamment :

* l’identifiant du token ;
* l’identifiant de l’utilisateur ;
* le hash du refresh token ;
* la date de création ;
* la date d’expiration ;
* la date de révocation ;
* l’adresse IP de création ;
* l’adresse IP de révocation.

## 4. Renouvellement automatique du token

Lorsque React appelle une route protégée et que l’access token est expiré, l’API retourne `401 Unauthorized`.

Dans ce cas, le frontend appelle automatiquement l’endpoint :

```http
POST /api/auth/refresh-token
```

Le navigateur envoie automatiquement le cookie contenant le refresh token.

L’API effectue alors les vérifications suivantes :

* le refresh token existe ;
* le refresh token est bien présent en base sous forme de hash ;
* le refresh token n’est pas expiré ;
* le refresh token n’est pas révoqué ;
* l’utilisateur associé existe encore ;
* le compte utilisateur n’est pas suspendu.

Si tout est valide, l’API génère :

* un nouvel access token ;
* un nouveau refresh token.

L’ancien refresh token est révoqué et remplacé par le nouveau.
Ce mécanisme s’appelle la **rotation du refresh token**.

Cela permet d’éviter qu’un même refresh token soit réutilisé plusieurs fois.

## 5. Déconnexion

Lorsqu’un utilisateur se déconnecte, React appelle :

```http
POST /api/auth/logout
```

L’API récupère le refresh token depuis le cookie, le hash, puis recherche ce hash dans la base de données.

Si le token existe, il est marqué comme révoqué grâce au champ :

```text
RevokedAt
```

Ensuite, le cookie `refreshToken` est supprimé côté navigateur et React vide son état d’authentification.

Ainsi, après déconnexion, l’utilisateur ne peut plus renouveler son access token.

---

# Fonctionnement de la protection contre le brute force

Pour limiter les attaques par force brute sur la page de connexion, j’ai ajouté un système de contrôle des tentatives échouées.

Une attaque brute force consiste à essayer plusieurs mots de passe jusqu’à trouver le bon. Pour réduire ce risque, le système bloque temporairement une adresse IP après plusieurs échecs.

## 1. Table LoginAttempts

J’ai créé une table `LoginAttempts` dans MySQL.

Cette table contient :

```text
Id
IpAdresse
AttemptCount
LastAttemptAt
LockedUntil
```

## 2. Rôle des champs

### Id

Identifiant unique de la tentative.

### IpAdresse

Adresse IP du client qui tente de se connecter.

### AttemptCount

Nombre de tentatives échouées pour cette adresse IP.

### LastAttemptAt

Date et heure de la dernière tentative.

### LockedUntil

Date et heure jusqu’à laquelle l’adresse IP est bloquée.

## 3. Règle de blocage

Le nombre maximum de tentatives autorisées est fixé à :

```text
3 tentatives
```

Cette valeur est définie dans `appsettings.json` :

```json
"Security": {
  "MaxLoginAttempts": 3,
  "LockoutMinutes": 15,
  "LoginAttemptsRetentionDays": 7
}
```

Après 3 tentatives échouées, l’adresse IP est bloquée pendant 15 minutes.

## 4. Déroulement lors d’une tentative de connexion

Avant de vérifier l’e-mail et le mot de passe, l’API vérifie d’abord si l’adresse IP est bloquée.

Si l’adresse IP est bloquée, l’API retourne :

```http
429 Too Many Requests
```

avec un message indiquant que trop de tentatives ont échoué.

Si l’adresse IP n’est pas bloquée, l’API vérifie les identifiants.

En cas d’échec :

* le compteur `AttemptCount` est augmenté ;
* la date `LastAttemptAt` est mise à jour ;
* si le compteur atteint 3, le champ `LockedUntil` est renseigné.

En cas de réussite :

* le compteur est remis à zéro ;
* le champ `LockedUntil` est vidé ;
* l’utilisateur reçoit normalement son access token et son refresh token.

## 5. Message côté frontend

Côté React, l’interface de connexion affiche clairement :

* le message d’erreur ;
* le nombre de tentatives restantes ;
* l’heure de fin du blocage si l’adresse IP est temporairement bloquée.

Cela permet à l’utilisateur de comprendre pourquoi la connexion est refusée.

## 6. Nettoyage des anciennes tentatives

Un nettoyage automatique a aussi été prévu pour éviter que la table `LoginAttempts` grossisse inutilement.

Les anciennes tentatives non bloquées peuvent être supprimées après un nombre de jours défini dans la configuration :

```json
"LoginAttemptsRetentionDays": 7
```

---

# Fonctionnement de la protection contre les attaques XSS

J’ai également mis en place une protection contre les attaques **XSS**.

Une attaque XSS consiste à injecter du code HTML ou JavaScript dans une application afin qu’il soit exécuté dans le navigateur d’un autre utilisateur.

Dans ce projet, les utilisateurs n’ont pas besoin d’écrire du HTML. Les champs comme le nom, le prénom, la ville, les annonces, les messages ou les signalements doivent rester du texte simple.

## 1. Protection côté backend

Côté ASP.NET Core, j’ai créé une validation personnalisée appelée :

```text
NoHtmlAttribute
```

Cette validation permet de refuser les champs contenant du HTML ou du JavaScript.

Elle bloque par exemple :

```html
<script>alert(1)</script>
```

```html
<img src=x onerror=alert(1)>
```

```html
<a href="javascript:alert(1)">Cliquer</a>
```

Cette validation est appliquée sur les champs texte qui ne doivent pas contenir de code, par exemple :

* prénom ;
* nom ;
* téléphone ;
* ville.

Elle pourra aussi être appliquée plus tard aux DTO des annonces, messages et signalements.

Exemple d’utilisation :

```csharp
[NoHtml(ErrorMessage = "Le prénom ne doit pas contenir de code HTML ou JavaScript.")]
public string Prenom { get; set; } = string.Empty;
```

Si une valeur dangereuse est envoyée, l’API retourne une erreur `400 Bad Request`.

## 2. Protection côté frontend React

Côté React, les données utilisateur sont affichées comme du texte simple.

Par exemple :

```jsx
<p>{user.nom}</p>
```

React échappe automatiquement le contenu affiché de cette manière.
Ainsi, si une valeur contient une balise HTML, elle n’est pas exécutée comme du code.

Une règle importante du projet est donc :

```text
Ne pas utiliser dangerouslySetInnerHTML avec des données venant des utilisateurs.
```

## 3. Nettoyage des données avant envoi

Le frontend peut également nettoyer les valeurs avant de les envoyer au backend, par exemple en supprimant les espaces inutiles avec `trim()`.

Cependant, la protection principale reste côté backend, car le frontend peut toujours être contourné par une requête envoyée directement à l’API.

## 4. Principe retenu

Pour ce projet, le choix de sécurité est simple :

```text
Les champs utilisateur sont du texte simple.
Le HTML et le JavaScript sont refusés.
Les données sont validées côté backend.
Les données sont affichées normalement dans React sans HTML dynamique.
```

Cette approche permet de réduire fortement le risque d’attaque XSS dans l’application.

---

# Résumé des protections mises en place

| Protection             | Emplacement                   | Objectif                                           |
| ---------------------- | ----------------------------- | -------------------------------------------------- |
| Access token           | React useState + API JWT      | Accéder aux routes protégées                       |
| Refresh token          | Cookie HttpOnly + MySQL hashé | Renouveler l’access token                          |
| Rotation refresh token | Backend ASP.NET Core          | Empêcher la réutilisation du même refresh token    |
| Logout sécurisé        | Backend + React               | Révoquer le refresh token et vider la session      |
| Anti brute force       | Table LoginAttempts           | Bloquer les tentatives répétées                    |
| Anti-XSS               | Backend + React               | Refuser le HTML et empêcher l’exécution de scripts |
| MySQL WampServer       | Base de données               | Stocker les utilisateurs, tokens et tentatives     |

