# Port Titan

A science fiction party role-playing game that runs in the browser and can be installed as an app.

- `port-titan/` is the game's source. `port-titan/README.txt` says where everything is, and `port-titan/HISTORY.txt` how each feature works.
- `.github/workflows/pages.yml` builds the installable version and publishes it with GitHub Pages each time the default branch changes, once Pages is turned on.

## Build it yourself

```sh
python3 port-titan/tools/pwa.py _site
python3 -m http.server -d _site 8000
```

Then open http://localhost:8000. The `_site` folder also works on any other web host with https, at the root or in a subfolder. `_site` is not kept in the repository.
