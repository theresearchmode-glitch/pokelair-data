# PC job: Reg M-D roster pictures (Rook, Tue Dec 1 evening, Sim's OK)
Paste the block below into Dos (Sim's PC Claude Code, the GPU one).
---
Dos, NastyPlot PC job from Rook (Sim's OK): make the site pictures for the new Reg M-D Pokémon with the GPU upscale, same as the
Nov 25 job (docs/rebuild/pc-job-md-sprites.md). Source for the list: Serebii's Reg M-D page ("Newly Useable Pokémon") + a datamine.
Heatran, Mega Heatran, Dondozo, Tatsugiri and the Mega Tatsugiri forms already have pictures: skip them.

1. git fetch origin && git checkout --detach origin/main   (script: experiments/add-sprites.mjs; read its header first)
2. Dry run (downloads each PokéAPI HOME render and prints the exact upscale commands):
   node experiments/add-sprites.mjs 326:Grumpig 330:Flygon 335:Zangoose 336:Seviper 352:Kecleon 377:Regirock 378:Regice 379:Registeel 380:Latias 381:Latios 486:Regigigas 615:Cryogonal 638:Cobalion 639:Terrakion 640:Virizion 894:Regieleki 895:Regidrago 945:Grafaiai 973:Flamigo 474:Porygon-Z 10062:Latias-Mega 10063:Latios-Mega
   (the last 3 are not confirmed yet; make them anyway, they're cheap)
3. For each id run the printed Real-ESRGAN command (realesrgan-x4plus-anime, -s 4, -g 0) and copy <id>-x4.png to
   experiments/out/sprites/x4/<id>.png
4. Run the same command again with --write --crowd. Check several new app/src/v2/art/<id>.webp by eye next to an existing one
   (same edge quality, no halo); say which ones you looked at.
5. node app/build.mjs --v2 --preview-data   (expect "v2 guard: clean")
6. git checkout -b pc-md-roster, commit ONLY the new picture files + the 15-visual-helpers.js SPRITE_ID lines + meta/crowd sheet
   changes (message ends with a blank line and "Claude-Session: https://claude.ai/code/session_01YGeTVPjQCV1dEzH2BmsLhC"), and push
   to a NEW branch alt/pc-md-roster (never main, live or claude/design6).
REPORT: the branch sha, the list of files, how many pictures were made, and anything that looked off (or any id PokéAPI refused).
---
