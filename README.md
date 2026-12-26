# AI Playbook

Twenty-two chapters from "what is AI?" to running it safely in production, plus an enterprise kit. Built with MkDocs Material and a custom 3D layer.

## What is inside

| Section | Contents |
|---|---|
| 22 chapters | An incident, an interactive 3D scene, a sequence diagram, a design diagram, what it solves, a runnable lab, a production checklist, questions and answers |
| Enterprise kit | Reference architecture, security, incident runbook, governance templates, cost and capacity |
| `labs/` | One small Python program per chapter. The site shows their real output |

## Run it

```bash
pip install -r requirements.txt
```

```bash
mkdocs serve
```

Then open http://127.0.0.1:8000. To run the labs and refresh the output shown on the site:

```bash
pip install -r requirements-labs.txt && python labs/run_all.py
```

## Publish it

**GitHub Pages:** each push to `main` runs the labs, builds in strict mode and publishes the result to the `gh-pages` branch. Once, in the repository settings, open Pages, set the source to "Deploy from a branch", choose `gh-pages` and `/ (root)`, and save. Do not edit `gh-pages` by hand, because each release replaces it. The published site may be public even when the repository is private, so check its visibility first.

**Your own servers:**

```bash
docker build -f deploy/Dockerfile -t ai-playbook . && docker run -p 8080:8080 ai-playbook
```

## Change it

- A 3D scene is `<div class="stage" data-scene="descent"></div>`. Scenes live in `docs/javascripts/scenes.js`.
- A diagram is a normal `mermaid` code block. `docs/javascripts/diagrams.js` sizes it, colours it and adds the step player.
- three.js, Mermaid and the fonts are stored in the repository, so pages load nothing from other hosts.

## Good to know

- Meridian and its incidents are fictional.
- MkDocs Material's maintainers announced its end of life for 5 May 2027, and name Zensical as the successor. Versions are pinned here. Plan the move before that date.
- Laws and prices change. Check the governance and cost pages against your own situation.
