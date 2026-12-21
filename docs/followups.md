# Follow-ups

## zDesk repository

Apply each documentation change in English, Simplified Chinese and Traditional Chinese.

- [ ] Align version selection in `docs/install*.md` with the README quick start. The native examples download `latest`, while the README asks users to pin a release. Use the same version placeholder for all four package formats and explain how to substitute the release number. Link to the upgrade checks.
- [ ] Mark the configuration copy commands in `README*.md` and `docs/install*.md` as first-install steps. The Unix `install` commands and Windows `Copy-Item` can overwrite a live configuration. Direct existing installations to the upgrade section before those commands.
- [ ] Qualify the “anything with a browser” claim in `README*.md`. Link to the server and browser support table and mention the secure-context requirement. Include the SSH tunnel option alongside HTTPS in the served gateway quick start.
- [ ] In the README quick start, explain how to replace the sample address and abbreviated secrets. Show the full section layout with `[master]`, `[passwords]` and a matching `password_ref` so readers can place the command outputs without guessing.
