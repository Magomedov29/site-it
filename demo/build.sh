#!/bin/sh
# Собирает демо для Netlify в dist/: сайт, noindex и отступ под плашку Netlify.
set -e
cd "$(dirname "$0")/.."
mkdir -p dist
cp -r index.html css js fonts kaf.svg kaf-180.png favicon.ico demo/_headers demo/netlify.toml dist/
cat demo/extra.css >> dist/css/site.css
