# Wall Garage

See it live: https://yashwanthgowdanm.github.io/wall-garage/

A static site that maps a wall of Hot Wheels and Matchbox cars and LEGO pieces. No build step.

## Put it on GitHub Pages

1. Create a public repository, for example `wall-garage`.
2. Upload everything in this folder to the top level of the repository, folders included.
3. Go to Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. The site appears at `https://<username>.github.io/<repository>/` after a minute or so.

## Fix a name

Edit `garage.js`. Each item is one line. Names marked `"check": true` are best guesses from the photos.
Add `?check` to the site address to see only those. Remove `"check": true` once a name is right.

## Add or swap a car

1. Add a line to `garage.js` with a new `bay`: shelf unit (A to H), shelf from the top, place from the left. The keychain pins are `P1` to `P3`. `A18` is unit A, top shelf, eighth place.
2. Save its cutout as `img/cars/A18.webp`: transparent background, 440 by 550 pixels, wheels at the bottom edge.
3. Set `at` to where it sits in the shelf photo, in percent: left, top, width, height.

## Change the front row

The seven cars under the lights are listed by bay in `app.js`, just below "The front row under the lights".

## Change the prices

The store prices and full-size car prices are at the bottom of `garage.js`. All totals and charts recalculate from there.

The Archivo typeface is included under the SIL Open Font License (`fonts/LICENSE-archivo.txt`).
Fan-made personal collection. Not affiliated with Mattel or the LEGO Group.
