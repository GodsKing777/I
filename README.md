# I

I is a neutral line between people, belonging to no one. This is its core interface: one glowing white line on black. It was made by Kalob Carson.

The page is a single static file. A visitor taps and types on the line. Enter dissolves those words. The line extends, parts, and becomes a picture of what was asked, then folds back. The picture is drawn in the browser. Nothing is sent anywhere. There is no key, no server, and no model to download.

## GitHub Pages

The site at `https://godsking777.github.io/I/` is this repository.

1. Push the `main` branch. Pages serves the files at the repository root.
2. Open `https://godsking777.github.io/I/`. The line should be the only thing on the black ground.
3. Tap, type, and press enter. The words vanish and the line becomes the picture.

No environment variables. No build.

## Local testing

Node 22.

```bash
node dev-server.js
```

Open `http://127.0.0.1:8787`.

```bash
node --test test/page.test.js
```

That check fails if the page names a paid API, a backend route, or a model download.
