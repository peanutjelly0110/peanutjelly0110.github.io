# Yu-Chieh (Jay) Lee · Robotics and controls

Personal portfolio for [peanutjelly0110.github.io](https://peanutjelly0110.github.io/).

## Running locally

Open `index.html` directly, or run `python3 -m http.server 8000` in the repository and visit `http://localhost:8000`. There is no build step, package manager, analytics, or third-party script.

## Editing the site

- The homepage, project cards and the inline SVG arm are in `index.html`.
- Each write-up in `projects/` has its own permanent URL. Link to it from the homepage and keep the navigation in sync across pages.
- `assets/site.css` controls the layout. Locally hosted DM Sans and DM Mono include their SIL Open Font Licenses.
- `assets/arm.js` computes two-link inverse kinematics along the drawn path. The wrist stays vertical. This is an illustrative planar model using SVG units.
- `assets/projects.js` filters the cards by their space-separated `data-topics` values. The page still shows all projects if JavaScript is off.
- Project thumbnails are illustrations. The two measured-data plots on the velocity estimation page are the original figures from the linked report.

## Review

Check the home and project pages on narrow and wide displays. Exercise the path button and slider, project filters, expandable sections and PDF link. Review changes in a branch before merging into the publishing branch.

The eye robot page separates the control simulation from the lab setup. The image viewer displays the plots from the team poster. The CT page uses a synthetic test image generated locally in `assets/ct.js`. Its slider illustrates the effect of changing the intensity cutoff. The reported recall comes from the project report, independently of this illustration.
