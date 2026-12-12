# Netforge

Learn industrial networking through 30 interactive lessons and a browser-based factory simulator. The course includes Ethernet, the OSI model, subnetting, VLANs, routing, firewall policies, SCADA, MES and PLC integration.

## Lesson format

Each lesson includes a worked example, an evidence table, a troubleshooting question with feedback for every choice, and a follow-up problem with a solution. The extra practice is optional. The existing lab and quiz still determine completion.

## Bridging, rings and video

- [Ethernet bridging](https://netforgelab.vercel.app/#bridging) covers MAC learning, flooding and filtering.
- [Loops and RSTP](https://netforgelab.vercel.app/#loops) and [EPSR](https://netforgelab.vercel.app/#epsr) include a four-switch ring. Break a link and compare converged forwarding paths. Timings are illustrative.
- [RTSP and RTP](https://netforgelab.vercel.app/#rtsp) covers session control, UDP media and TCP interleaving. The [multicast](https://netforgelab.vercel.app/#multicast) and [bandwidth](https://netforgelab.vercel.app/#bandwidth) exercises extend the video module.
- Open [Simulator](https://netforgelab.vercel.app/#simulator) and choose Ring simulator, or select the RTSP camera preset from Load design. The builder tests control traffic only. The RTSP lesson simulates the media negotiation.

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

- app.jsx, course.js, Labs.jsx and Advanced.jsx contain the course and exercises.
- Lesson.jsx renders readings.json in the same stable ID order as course.js. Each troubleshooting question stores its correct answer first. The interface rotates the choices.
- Art.jsx and Factory.jsx render the devices and factory workspace.
- network.mjs and ring.mjs implement the simulated flows. Run npm test for routing and fault checks.
- dist contains the static HTML, CSS, font and generated JavaScript. Run npm run build after editing the React components.

## Deployment and storage

Vercel builds from the repository root and serves dist. No API keys or external systems are needed. Progress, bookmarks and saved designs stay in local storage on the current browser and origin.

The simulator models /24 networks with a single router or firewall. It does not send traffic or control industrial equipment. Use isolated training hardware for supervised commissioning practice.
