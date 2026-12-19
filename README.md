# samsad35.github.io

Personal academic website of **Samir Sadok** — postdoctoral researcher at INRIA Grenoble.
Live at <https://samsad35.github.io/>.

## Structure

- `index.html` — the whole site (HTML, CSS and JS in one file).
- `images/web/` — web-optimized images and videos actually used by the page
  (resized JPG/WebP, animated GIFs converted to MP4). Originals stay in `images/<project>/`.
- `data/SamirSadok-CV.pdf` — CV.

## Adding a publication

Copy an `<article class="pub-card">` block in the Research section.
Add `data-favorite="true"` to show it under **My Selection**.
Optimize the images first, e.g.:

```bash
magick input.png -resize '640x>' -strip -quality 82 images/web/name.webp
ffmpeg -i anim.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 26 -an images/web/name.mp4
```

Layout originally derived from [Jon Barron's template](https://github.com/jonbarron/jonbarron_website).
