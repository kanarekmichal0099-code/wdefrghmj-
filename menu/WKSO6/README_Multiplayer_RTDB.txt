GREAT THEFT AUTO - REALTIME DATABASE EDITION (v21 - BIG 3D WORLD)

FILES - upload ALL of them to your site, in the same folder
- Great_Theft_Auto_Multiplayer.html   the game
- three.min.js                        the 3D engine (Three.js r128). If it is missing, the game tries to load it from the cdnjs CDN.
- realtime-database.rules.json        Firebase rules (UPDATED in v21 - the map is bigger, see below)

FIREBASE SETUP (one time)
1. Authentication -> Sign-in method -> enable Anonymous.
2. Realtime Database -> create a database if you do not have one yet.
3. Realtime Database -> Rules -> paste the whole realtime-database.rules.json -> Publish.
   !! v21 has a 1.5x bigger map, so the position limit in the rules went from 4096 to 8192.
   !! You MUST paste and Publish the new rules once, otherwise other players freeze when they walk far from the centre.
4. Run the game through an HTTP server / HTTPS hosting (e.g. `python -m http.server`, then http://localhost:8000).
   To see a second player, open the game in another tab or device and click PLAY in both.
   The game finds the database URL itself; if yours is different, paste it under "Online settings".

MULTIPLAYER SCOPE
Position, heading, driving state and looks are synced. Players only see each other in the same city.
NPCs, police, traffic, bullets, health and cash are local to each player.
Other players are drawn in 3D too. Nothing changed in the data that is sent, so v19 and v20 players can play together.

WHAT'S NEW IN v21 - BIGGER MAP, HILLS, WATER, SHOPS IN 3D
- The map is 1.5x bigger per side (2.25x the area) with real HILLS and slopes: roads climb and fall, cars tilt with the terrain,
  slopes slow you down uphill and speed you up downhill. Residential hills have parks and houses on levelled plots.
- Better water: a real sea / river surface with depth colour, waves, sky reflection, sun glint and foam on the shore.
  Bridges are real decks with railings and pillars over the river. The sea bed slopes away from the beach.
- TREES AND PROPS HAVE COLLISION: cars and people stop at trees, palms, pines and lamp posts.
  Hydrants, bins and mailboxes can be smashed (hydrants spray water). Benches and bus stops are solid too.
- Less "generated look": natural building colours and window facades, parapets, awnings, street furniture, grass by altitude,
  rock on steep slopes, sand on beaches. Trees are different per city (broadleaf/pines in Liberty, palms in the sunny cities).
- More car colours (30 realistic and bright paints), 4 body shapes (sedan, hatchback, coupe, SUV) and two-tone roofs.
- More and more varied people: skin tones, hair styles (bald, mohawk, afro, ponytail...), outfits (suits, shorts, hoodies,
  dresses, workers), hats, glasses, backpacks and different heights. More pedestrians and traffic around you.
- SHOPS, BANK, BAR, CASINO, AMMU-NATION, APARTMENTS AND WAREHOUSES ARE NOW 3D INSIDE (E at the door).
  Walk with WASD, E uses the highlighted item.
- ROBBERY like in GTA 3: walk to the cashier of a 24H store with a weapon and press E. The clerk puts his hands up,
  the register opens, money flies, the alarm starts and the police are after you when you leave. The vault in the bank can still be robbed.
  Doors are locked while you are wanted.
- CAR JUMPS (new): cars now leave the ground. There are 14 STUNT RAMPS (wedges on straight east-west roads) per city,
  and big crests of hills can launch you too. Air time over 0.7 s gives a STUNT JUMP bonus; hard landings hurt the car.
  The terrain is also smoother now (rounded hills, no bumpy noise).
- HIDDEN PACKAGES (new): 50 gold gift boxes with a faint light column are hidden in every city (more of them on hills and
  in parks). Walk or drive into one: $1,500 x the earnings multiplier. 10 packages = full ammo, 25 = a big bonus and the
  police forget you, all 50 = a huge bonus and a Get Out Of Jail Free card. Sparkles show when one is near. Progress is saved
  in the browser (per city).

WHAT'S NEW IN v20 - FULL 3D VIEW (GTA 3 style)
The whole game is now drawn in 3D with a chase camera. Gameplay, missions, police, gangs, saves and multiplayer are the same as in v19.
- Low-poly 3D city: buildings with lit windows and roof props, trees, street lamps, neon signs, roads with lane markings and
  crosswalks, river, parks, a train, spike strips, pickups, payphones and PAY'N'SPRAY garages.
- 3D cars (sedans, buses, taxis, ambulances, fire trucks, army trucks, tanks, motorcycles...), pedestrians with weapons,
  police, SWAT, helicopters with a search beam, sharks.
- Day / night cycle with headlights, rain with lightning, explosions, fire, smoke, tyre smoke, skid marks, dents, camera shake.
- The camera follows from behind, widens the view when you drive fast and slides in when a building is in the way.

3D CONTROLS
- On foot: W/S (or arrows) move, A/D turn, SHIFT run, SPACE or CLICK fire, E use / enter / exit, 1-7 or Q weapon.
  AUTO-AIM locks onto the nearest enemy, police or mission target in front of you (a pink bracket shows the target).
- MOUSE LOOK: click the game once (the mouse gets locked, ESC releases it). Then WASD moves relative to the camera
  and the mouse turns the camera. Right mouse button + drag also turns the camera.
- In a car: W/S gas and brake, A/D steer, SPACE brake / handbrake, SHIFT drift, T radio, H high beams, L time of day, R rain.
- Z / X: turn the camera around you.
- V: switch between the 3D and the classic 2D view at any time.
- Phones and tablets: the joystick moves, drag on an empty part of the screen to turn the camera, buttons as in v19.
- Building interiors (E at doors) are 3D too. In the classic 2D view they are drawn in 2D.

3D PERFORMANCE AND OPTIONS
- The picture resolution adapts to your computer automatically. Add to the page address:
    ?q=0.7       fixed render scale (lower = faster, 1.5 = sharper)
    ?noadapt     turn the automatic scale off
    ?view=2d     start in the classic 2D view
  Example: Great_Theft_Auto_Multiplayer.html?q=0.8&noadapt
- If WebGL is not available, three.min.js cannot be loaded, or the graphics driver drops the 3D context,
  the game keeps running in the 2D view by itself.

WHAT'S NEW IN v14-v19
- Graphics: soft building shadows, detailed roads (crosswalks, wear), curbs, grass tufts, animated water, richer car sprites,
  roof beacons, bloom and film grain, rain with lightning ([R] toggles), skid marks, tyre/damage smoke, car dents.
- Crashes shake the camera and throw sparks.
- Car radio: [T] while driving switches NEON FM / MIDNIGHT WAVE / TURBO BEATS / off.
- Earnings are x1,000,000 (big numbers are shown as K/M/B/T).
- TOUCH CONTROLS on phones and tablets: joystick (left), MAP / WPN / RADIO / USE, RUN (DRIFT in a car), FIRE (BRAKE in a car).
  Tap the screen to shoot at that point (2D view).

WHAT'S NEW IN v13
- The whole game is translated to English.
- One unified UI style: the same neon panels, bars and chips on the HUD, in interiors, on the map and on the death screen.
- New city map [M]: shaded water, colored building footprints, parks, river, district labels, grid, player heading,
  legend, status and gang respect. The minimap is bigger and shows phones, garages, police, objectives and other players.

GTA 1 PACK (v12)
- MISSIONS: answer ringing payphones with [E]: kill a gang boss, steal the gold car, or deliver a bomb car.
  Taxi fares start when you drive a taxi. An arrow points to the objective.
- SCORE, MULTIPLIER (up to x10), LIVES; each city has a score goal (Liberty City > San Andreas > Vice City).
  Press 1/2/3 on the title screen to pick a city.
- BONUSES: health, bribe, jail card, multiplier, extra life, kill frenzy, 12 hidden packages per city.
- VEHICLES: buggy, pickup, bus, taxi, ambulance, fire truck, motorcycle, army truck, tank (LMB or F to fire), and a train.
- WEAPONS: 6 flamethrower, 7 Molotov (ammo at Ammu-Nation).
- GANGS: Zaibatsu, Rednecks, Scientists, Elvises, Krishnas with territories and respect; the army arrives at 5 stars.
- PAY'N'SPRAY garages: $50 for a repair, new color and losing the cops (when nobody sees you).

EARLIER FEATURES
Water and sharks, sound effects (N mutes), character creator [C], big 256x256 map with river and districts,
smart police (helicopters, SWAT, roadblocks, spike strips), day/night cycle with headlights (L, H),
building interiors (E at doors): store, Ammu-Nation, bar, apartment, bank, casino, warehouse,
explosions and fire effects, drifting (SHIFT while driving), correct Y-sorting of trees, lamps, cars and people.
