# Netforge

Learn industrial networking through 170 interactive lessons across 40 modules and a browser-based factory simulator. The course includes Ethernet, the OSI model, subnetting, VLANs, routing, firewall policies, SCADA, MES and PLC integration.

## Course

| Level | Lessons | Topics |
| --- | ---: | --- |
| [Networking basics](https://netforgelab.vercel.app/#how-networks-work) | 40 | OSI, TCP/IP, binary, subnetting, IPv6, IOS, name resolution and bridging |
| [Switching and wireless](https://netforgelab.vercel.app/#campus-layers) | 40 | VLANs, STP, LACP, inter-VLAN and static routing, DHCP, Wi-Fi and access control |
| [Enterprise networks](https://netforgelab.vercel.app/#link-state-routing) | 40 | OSPF, forwarding, ACLs, NAT, WANs, monitoring, automation, security and design |
| [Industrial networking](https://netforgelab.vercel.app/#plc-hmi-scada) | 50 | Physical media, industrial protocols, timing, resilience, segmentation, MES data and acceptance testing |

Use Learning path in the course menu to change levels. Pass a lesson's lab and quiz to record completion. Review tests draw ten questions from the chosen level and link answers to lessons for further study. Each level saves its best score separately. Exercises include guided configuration, matching records to concepts, numerical field tasks, case reviews, simulations and a capstone.

This independent course gives practice with networking concepts. It does not confer a Cisco credential, reproduce a vendor syllabus or qualify someone to commission a plant.

## Visual exercises

Each lesson opens with an illustration or model that you can change. Use the arrows to follow traffic, the orange action to change a condition and Reset to compare with the original state. The diagrams illustrate a specific case independently of the saved network in Simulator. They require no external services. The visual exercises are ungraded.

- [Follow an HTTP request through the OSI layers](https://netforgelab.vercel.app/#the-seven-layers) using Play or selecting a layer.
- [Watch the packaging cell](https://netforgelab.vercel.app/#plc-hmi-scada) to see local control and publishing to the operator display.
- [Break a ring link](https://netforgelab.vercel.app/#epsr) to see how the forwarding path changes after recovery.
- [Toggle binary weights](https://netforgelab.vercel.app/#decimal-to-binary) to build an octet.

## Simulator walkthrough

1. In [Simulator](https://netforgelab.vercel.app/#simulator), choose **Load design → OSPF failover**. Run **Test flow**. Scrub the packet inspector and compare the IP, TTL, MAC and VLAN fields of both directions.
2. Choose R1, disable the R2 transit link and repeat. Look for R3 and an additional TTL decrement. Re-enable the direct path and raise its cost to 30. The two links of cost 10 still win.
3. Select the access switch and open **Switch console**. Try `show interfaces status` or `?`. This guided IOS-style subset affects only the local simulated links. Use Undo to recover from edits.
4. Choose **Protocol player** and step through ARP, DHCP, IPv6 ND, TCP, DNS, OSPF, OPC UA, MQTT or RTSP. These illustrative exchanges run independently of the network builder.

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

- app.jsx, course.js, Labs.jsx and Advanced.jsx contain the main interface and original exercises.
- catalog.js maps legacy lesson IDs and curriculum.json units into the four levels. Program.jsx implements case studies, field tasks, the course directory and review tests.
- visuals.js stores scenes indexed by stable lesson ID. VisualLab.jsx renders the interactive comparisons with hardware illustrations from Art.jsx. The introductory packet lab remains in app.jsx.
- Equipment.jsx implements the switch console, routes and packet inspector. Protocols.jsx provides animated exchanges.
- Lesson.jsx renders readings.json in the same stable ID order as course.js. Each troubleshooting question stores its correct answer first. The interface rotates the choices.
- Art.jsx and Factory.jsx render the devices and factory workspace.
- network.mjs and ring.mjs implement the simulated flows. Run npm test for routing and fault checks.
- dist contains the static HTML, CSS, font and generated JavaScript. Run npm run build after editing the React components.

## Deployment and storage

Vercel builds from the repository root and serves dist. No API keys or external systems are needed. Progress, bookmarks and saved designs stay in local storage on the current browser and origin.

The builder supports IPv4 LANs with /1 through /30 host prefixes, multiple routers, static routes, stateful permits and a simplified single-area OSPF calculation. It models the converged path, using shared link settings, illustrative device MAC labels and transit costs. IPv6 is covered in lessons and protocol playback. The builder has no IPv6 forwarding engine. It does not send traffic or control industrial equipment. Use isolated training hardware for supervised commissioning practice.
