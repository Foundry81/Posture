# Posture
![Posture Screenshot](./readme-assets/screenshot-posture.png)
A local-first Reddit post composer and layout previewer. It does not connect to Reddit, publish posts, or require API credentials. Generated w/ OpenAI GPT-6.

## Features

- Live Markdown rendering with HTML disabled and sanitized output
- New Reddit-style, Old Reddit-style, and mobile preview modes
- Text, link, image, and video post layouts
- Optional subreddit and flair fields
- Local browser draft autosave
- Copy-ready post text
- Responsive layout
- Docker deployment

## Run with Docker

```bash
docker compose up -d --build
```

Open `http://YOUR-HOST:8088`.

To change the port, edit the left side of the port mapping in `docker-compose.yml`.

## Run locally for development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the address printed by Vite (usually `http://localhost:5173`).

## Important limitations

This is an editorial preview, not an exact replica of Reddit's production UI. Reddit's appearance changes over time and can vary by account, experiment, subreddit, device, and post type. Old Reddit is represented as a simplified classic layout. Video URLs are shown as link placeholders rather than embedded or played. Image previews require a browser-accessible image URL.

The app stores the draft in the current browser's local storage. It does not send draft content to a server. External image URLs are loaded by the browser when entered.

## Project structure

```text
reddit-preview/
├── Dockerfile
├── docker-compose.yml
├── index.html
├── package.json
├── README.md
├── vite.config.js
└── src/
    ├── main.jsx
    └── styles.css
```

## License

MIT
