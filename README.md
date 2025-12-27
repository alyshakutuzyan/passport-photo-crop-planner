# Passport and ID photo crop planner (runs in your browser)

Given where the head is in a photo, compute the crop for a standard passport photo size, and find out if the picture is even big enough.

Passport and ID photos have to put the head at a particular size inside a particular frame. Face detectors give you the head position and the standard gives you the ratios, so the crop is a few lines of arithmetic. Doing it up front also tells you when the original photo does not have enough room around the head, which is the thing users want to hear before they submit.

## Quick start

Open `index.html` through any static server. ES modules do not load from `file://`, so from the repository folder:

```bash
cd passport-photo-crop-planner
python -m http.server 8000
# then open http://localhost:8000
```

Everything runs in the browser and nothing is uploaded. To host it, publish the repo with GitHub Pages (Settings, Pages, deploy from the main branch).

## Example

The logic lives in `src/core.js` and has no DOM dependency, so you can import it into your own page or bundler too:

```js
import { planCrop } from "./src/core.js";

const result = planCrop(
  {
    "crown_y": 400,
    "chin_y": 900,
    "center_x": 600
  },
  {
    "width": 1200,
    "height": 1600
  },
  "icao",
  600,
);
console.log(result);
```

## Under the hood

- Input is the crown and chin y positions, the horizontal centre of the face and the image size, all in pixels.
- The standard sets the frame aspect ratio and the target head height as a share of the frame: ICAO 35x45 mm at 75 percent, US 2x2 inch at 60 percent and UK 35x45 mm at 70 percent, all inside the allowed ranges.
- The crop height follows from the head height, and 40 percent of the free space goes above the head.
- Returns the crop rectangle, the output size in pixels at your dpi and any warnings, for example when the crop runs outside the image.

## Before you rely on it

- The ratios are the commonly published ones, but rules change and some authorities add conditions. Check the current requirements of the authority you submit to.
- This computes the geometry. It does not detect faces, and background colour, expression and lighting rules are not checked.

## Checking it works

Run `node --test`. The cases in `test/cases.json` come from published examples where those exist and from hand-checked values otherwise.

## Going further

A face detector gives you the head position. FaceOnLive's face recognition SDK returns the face box, landmarks, pose angles and a face quality score.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
