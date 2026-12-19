# samsad35.github.io

Personal academic website of **Samir Sadok**, postdoctoral researcher at INRIA Grenoble.
Live at <https://samsad35.github.io/>.

## Pages

| File              | Content                                         |
|-------------------|-------------------------------------------------|
| `index.html`      | About, news, selected publications              |
| `research.html`   | All publications (search + filters), PhD thesis |
| `experience.html` | Experience & education                          |
| `blog.html`       | Blog posts (links to the interactive write-ups) |
| `art.html`        | Drawings, with a full-screen viewer             |

Shared files: `assets/style.css` (design), `assets/main.js` (behaviour),
`assets/publications.js` (**the list of papers**).

## Adding a publication

Edit only `assets/publications.js`: copy a block, put it at the right place (newest first).
`selected: true` puts it on the home page. `themes` links it in the research map
(theme list at the bottom of the same file) and in "Themes over the years".
Every page updates automatically.

Optimize images first and put them in `images/web/`:

```bash
magick input.png -resize '640x>' -strip -quality 82 images/web/name.webp
ffmpeg -i anim.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 26 -an images/web/name.mp4
```

## Adding news

Add an `<li>` at the top of the News list in `index.html`.
