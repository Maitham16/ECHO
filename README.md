# ECHO

**Can strangers understand a signal they learned in isolation?** Explore two floating islands of 500 artificial creatures, watch their calls converge, then listen, translate and test them. ECHO runs locally in the browser. The four creature sounds are generated from equations in `voice.js`. No accounts, model downloads, data collection, build tools or network access are required.

## Try it

Download the [complete source](https://github.com/Maitham16/ECHO/archive/refs/heads/main.zip), extract the folder and open `index.html` in a recent WebGL 2 browser. The [starter ZIP](https://github.com/Maitham16/ECHO/archive/refs/tags/starter.zip) is for following the coding film and contains only the interface and graphics dependency.

1. Click the four waveforms to hear Pip, Trill, Whoop and Croak. Select a gate. The small bodies change color according to which call they would use. The two large characters are close-ups of one pair.
2. **Train** each island against its own neighbors. Pause, advance one generation or jump straight to 1,000. Enter a lower generation to replay the same world from the beginning. Read the percentages beside each call to see how strongly the speakers agree. The home graph measures successful guesses.
3. **Send call** across the water. Try another gate or another pair. Switch direction, tick **Translate** and listen again. Drag to orbit, scroll to zoom, and tap the stages or camera buttons to change views.
4. **Run 10,000 exchanges** for a matched comparison. Rows of the heat map are the hidden gates and columns are the direct guesses. Click the two ends of each translation to hear the difference. The **Ear test** plays five calls from Dawn and hides the dictionary. It enables sound when started.
5. Export the history using **CSV** before changing the seed. Repeat with world 11. Different seeds can produce different, identical or incomplete codes. No result is guaranteed.

## Rules and measurements

Each agent is an evolutionary policy with 32 weights. Four rows choose a call for a gate and four rows choose a guess for a call. Each row picks its largest weight. There is no supplied vocabulary. The listener receives only a symbol from 0 to 3. Audio is a human-readable rendering of that symbol. This is a four-symbol signaling game with artificial agents, not speech recognition or human language acquisition.

Each generation starts with 500 agents per island. Each agent speaks 16 times, four times per gate, to random local listeners excluding itself. A correct answer earns both participants one point. Four-way tournaments choose parents with replacement. A child inherits both roles and independently replaces each weight with probability 1.5% by default. Some agents are sampled as listeners more often than others. Learning happens through selection across generations. The random streams are separate, and cross-island measurements never affect fitness.

The two home figures are exact over distinct speaker and listener pairs and all four gates. The CSV also records the exact cross-island rates as fractions. `east` means Dawn to Dusk and `west` is the reverse. Only the current tested generation contains sampled trial counts in the last columns. Those are hits out of 10,000 rather than rates.

**Translation** uses the first 16 agents of each island as calibrators. The most common call for each known gate in the source sample maps to its counterpart on the other island. Ties take the first call. If multiple gates map to a single call, the first gate wins. Calls missing from calibration pass through. The translator has access to labeled examples during calibration, never to the hidden gate of a test trial.

**First contact** excludes all 32 calibrators. It draws 10,000 speaker/listener pairs with replacement, balanced over four gates. It reuses the same trials for direct messages, a shuffled bag of those messages and the calibrated translation. It has a separate repeatable random stream. The listener never receives a reward during testing.

| World at generation 1,000 | Direct | Shuffled | Translated |
| --- | ---: | ---: | ---: |
| 73 · Dawn → Dusk | 142 | 2,486 | 9,528 |
| 73 · Dusk → Dawn | 107 | 2,447 | 9,635 |
| 11 · Dawn → Dusk | 9,525 | 2,493 | 9,525 |

Trying several worlds illustrates possible outcomes. The film uses 73 as its starting seed and 11 as a deliberately selected counterexample. These examples do not estimate how often a shared code will appear.

## Develop and verify

Use a current Node.js release from the extracted full source directory.

```sh
node check.js
node check.js 0
node check.js 5
node check.js 1000 11
node --test tests.cjs
```

For a complete headless exam, run `node -e "const E=require('./echo.js'); console.log(E.exam(E.run(E.world(73),1000)))"`.

| File | Role |
|---|---|
| echo.js | Training, independent random streams, accuracy and experimental controls |
| voice.js | Waveform synthesis and browser playback |
| islands.js | Instanced 3D terrain, crowds, characters and animated messages |
| lab.js | Controls, live dictionaries, dashboard, listening quiz and CSV export |
| check.js, tests.cjs | Terminal examples and regression tests |

ECHO is MIT licensed. The offline rendering library contains selected exports from [Three.js](https://threejs.org/) 0.187.0 under its [MIT license](assets/THREE-LICENSE.txt).
