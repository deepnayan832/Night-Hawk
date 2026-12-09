## Summary
Describe the changes and motivation in this pull request.

## Verification
- [ ] `python -m compileall -q nighthawk-backend`
- [ ] `python -m unittest discover -s tests -v` (inside `nighthawk-backend`)
- [ ] `npm run build` (inside `nighthawk-ui`)
- [ ] `node --check nighthawk-backend/static/app.js` and `three-scene.js`
- [ ] Verified no sensitive local network exports or secrets were committed
