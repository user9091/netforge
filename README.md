# Netforge

Learn industrial networking through 24 interactive lessons and a browser-based factory simulator. The course includes Ethernet, the OSI model, subnetting, VLANs, routing, firewall policies, SCADA, MES and PLC integration.

## Run locally

Use Node.js 22 or newer and npm.

```sh
npm ci
npm test
npm run build
python3 -m http.server 3000 --directory dist
```

Open http://localhost:3000/ for the course or http://localhost:3000/#simulator to start with Line 7. The bundled site also works by opening dist/index.html directly.

## Structure

- app.jsx, course.js and Labs.jsx contain the course and exercises.
- Art.jsx and Factory.jsx render the devices and factory workspace.
- network.mjs implements the simulated flows. Run npm test for routing and fault checks.
- dist contains the static HTML, CSS, font and generated JavaScript. Run npm run build after editing the React components.

## Deployment and storage

Vercel builds from the repository root and serves dist. No API keys or external systems are needed. Progress, bookmarks and saved designs stay in local storage on the current browser and origin.

The simulator models /24 networks with a single router or firewall. It does not send traffic or control industrial equipment. Use isolated training hardware for supervised commissioning practice.
