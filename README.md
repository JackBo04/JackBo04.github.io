# Huangbo Zou

My academic website, with interactive research figures, experiment notes and photography.

[**Homepage**](https://jackbo04.github.io/) · [Research](https://jackbo04.github.io/#research) · [Notes](https://jackbo04.github.io/blog/) · [Photography](https://jackbo04.github.io/misc/)

[![DeepFinder and TomoDETR predictions on the same four-particle region](assets/tomodetr-comparison.png)](https://jackbo04.github.io/#research)

*Drag to rotate both views on the [live site](https://jackbo04.github.io/#research). The figure shows one selected region of the CZII tomogram TS_89_8.*

## Site guide

| Page | Content | Interaction |
| --- | --- | --- |
| [Homepage](index.html) | Profile, research, software and education | [Particle comparison](assets/home.js) and [object rotation](assets/rotation.js) |
| [Notes](blog/blog.html) | Research demonstrations and experiment reports | Links to the original projects |
| [Photography](misc/misc.html) | Six photographs and their captions | [Gallery](assets/photography.js) with keyboard and touch controls |

The pages share [one layout](_layouts/default.html) and [stylesheet](assets/home.css). The [TomoDETR project page](https://github.com/JackBo04/TomoDETR/tree/main/site) is maintained separately.

## Preview locally

With Ruby 3.2 and Bundler installed, run the following from the repository root.

```sh
bundle install
bundle exec jekyll serve
```

Open [localhost:4000](http://localhost:4000/). The [Pages workflow](.github/workflows/jekyll.yml) builds and deploys the site on pushes to `master`.

## Figure sources

The 3D comparison uses [recorded foreground faces](https://github.com/JackBo04/TomoDETR/blob/4963dca1d6b327b507f61d6005f4d9775cf6b744/site/assets/stages/surface.json) and [center coordinates](https://github.com/JackBo04/TomoDETR/blob/4963dca1d6b327b507f61d6005f4d9775cf6b744/site/assets/volume/scene.json). The [compact data](assets/ts-89-8.json) stores each exposed voxel face by its minimum corner and signed normal axis. Both cameras use the same projection. The rings are reference positions, crosses are unmatched predictions, and green dots are matches at a 3 nm tolerance. [Data provenance](https://github.com/JackBo04/TomoDETR/blob/main/site/assets/volume/PROVENANCE.md)

The dice illustrate a rotation about a vertical axis. They are an interactive illustration created for the site.

The original site drew on [Jon Barron’s homepage](https://jonbarron.info/) and [Jekyll Now](https://github.com/barryclark/jekyll-now).
