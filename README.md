# I

I is a neutral line between people, belonging to no one. This is its core interface: a glowing white line on black, and a quiet chat. It was made by Kalob Carson.

The page is static. A visitor types on the line. On enter the line becomes a visual of what was asked, then folds back. No words are shown after send. A serverless function at `/api/chat` is ready for a later reading that needs the model. The API key stays in the server environment. It is not in the page, and it is not in this repository.

At rest the mark is one vertical line.

## Deploy on Vercel

The Hobby tier is enough. Import this repository and deploy it as it is. There is no build step.

1. Sign in at [vercel.com](https://vercel.com) and choose **Add New**, then **Project**.
2. Import the GitHub repository `GodsKing777/I`.
3. Leave the framework preset as **Other**. The root directory is the repository root. Leave the build command empty. Leave the output directory empty. There are no dependencies to install.
4. Add environment variables before the first deploy:
   - `XAI_API_KEY` (required). Create the key in the xAI console. Paste it only into Vercel. Do not put it in a file, a commit, or the page.
   - Optional caps, if you want different limits than the defaults below. The names are `XAI_MODEL`, `XAI_REASONING_EFFORT`, `XAI_MAX_TOKENS`, `XAI_MAX_HISTORY`, `XAI_MAX_INPUT_CHARS`, `XAI_RATE_PER_MINUTE`, `XAI_RATE_PER_DAY`, `XAI_DAILY_CAP`, `XAI_TIMEOUT_MS`, and `ALLOWED_ORIGINS`.
5. Deploy. Open the deployment URL. You should see only the line on the black ground. Tap it, or start typing. The words sit on the line while you type, then vanish when you send, and the line becomes the picture.
6. In the xAI console, set a hard spend limit as well. The function caps each running instance. A limit at xAI is what stops a bill if several instances are up at once.

If `XAI_API_KEY` is missing, or xAI does not answer, the line says so in the talk. Nothing the visitor wrote is stored or written to the logs.

## GitHub Pages

Pages can keep serving the page at `https://godsking777.github.io/I/`. Pages cannot run the function, so the page has to call the Vercel deployment.

1. Deploy to Vercel using the steps above, and copy the deployment origin, such as `https://your-project.vercel.app`. No path on the end.
2. In `index.html`, set the `i-api-base` meta content to that origin.
3. Commit and push so Pages updates.

Leave `i-api-base` empty when the page and the function are on the same host. The page then calls `/api/chat` on its own origin. `https://godsking777.github.io` is already allowed to call the function. Add any other site in `ALLOWED_ORIGINS`, separated by commas.

## Local testing

Node 22.

```bash
node dev-server.js
```

Open `http://127.0.0.1:8787`. With no key in the environment, the page still loads. A message gets a calm reply, and nothing is sent to xAI.

To try the same check from the shell:

```bash
curl -s http://127.0.0.1:8787/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"stream":false,"messages":[{"role":"user","content":"Hello"}]}'
```

For a real reply, pass the key only in the environment:

```bash
XAI_API_KEY=your_key node dev-server.js
```

You can put the same names in a local `.env` file and load them yourself. `.env` is gitignored. `.env.example` lists the names with empty values.

The function tests cover a missing key, a mocked key, the caps, and a reply that must not leak the key or the visitor's words:

```bash
node --test test/chat.test.js
```

The talk in the browser is streamed. `"stream": false` in the curl body returns one JSON object instead, which is the easier local check.

## Environment variables

| Name | Default | What it does |
| --- | --- | --- |
| `XAI_API_KEY` | none | Required for a live reply. If it is missing, the line says nothing is connected. |
| `XAI_MODEL` | `grok-4.7` | Model id sent to `https://api.x.ai/v1/chat/completions`. |
| `XAI_REASONING_EFFORT` | `low` | One of `none`, `low`, `medium`, `high`, `xhigh`. `low` avoids the flagship default of `high`. `none` is sent only for models that accept it, such as `grok-4.3`. On `grok-4.7` it is lowered to `low` so the request is not rejected. |
| `XAI_MAX_TOKENS` | `400` | Cap on output tokens. Values are clamped from 16 to 800. |
| `XAI_MAX_HISTORY` | `6` | How many earlier messages are sent with the new one. Clamped from 1 to 12. |
| `XAI_MAX_INPUT_CHARS` | `500` | A longer new message is refused. Clamped from 40 to 2000. The box on the page allows up to 2000 characters so a lower cap can still answer with the refusal. |
| `XAI_RATE_PER_MINUTE` | `4` | Per address, per minute. Clamped from 1 to 30. |
| `XAI_RATE_PER_DAY` | `20` | Per address, per UTC day. Clamped from 1 to 200. |
| `XAI_DAILY_CAP` | `60` | Accepted talks per UTC day for this running instance. Clamped from 1 to 500. There is no unlimited setting. |
| `XAI_TIMEOUT_MS` | `20000` | How long the function waits on xAI. Clamped from 3000 to 25000. The function itself stops at 30 seconds. |
| `ALLOWED_ORIGINS` | `https://godsking777.github.io` | Extra browser origins, comma separated. Localhost is allowed for local testing. |

The function does not send tools, web search, or images. A visitor message is not written to a log, a cookie, or a database. The talk lives in the browser tab until the tab is closed.

## Cost

Each reply is bounded by the token cap, the history cap, and the daily cap. The defaults are small on purpose. Output tokens on the current flagship include reasoning tokens, and the flagship thinks at `high` effort unless you set `XAI_REASONING_EFFORT`. This project sets `low`.

For the lowest cost, set `XAI_MODEL` to `grok-4.3` and `XAI_REASONING_EFFORT` to `none`. That model can answer without reasoning tokens. `grok-4.7` is the current flagship and cannot turn reasoning off.

The daily cap is counted in the memory of each running instance. Two instances can each allow a full day of requests. Keep the cap low, and keep a spend limit in the xAI console. A call that never reaches xAI, including a missing key or a refused message, does not count toward that cap. A call xAI accepts does.
