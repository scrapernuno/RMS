# RMS Deploy Guide (automated)

## Goal
Push the repository to GitHub and deploy the stack to DigitalOcean using the provided scripts and GitHub Actions.

## Steps (summary)

1. Ensure you have these CLIs installed locally:
   - git
   - gh (GitHub CLI) and logged in (`gh auth login`)
   - doctl (DigitalOcean CLI) and logged in (`doctl auth init -t <TOKEN>`)

2. Create a GitHub repository and push:
   ```bash
   ./create_github_and_push.sh my-rms-repo "RMS deployment"
   ```

3. On GitHub, set these repository secrets:
   - `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` (for image push)
   - `DIGITALOCEAN_ACCESS_TOKEN` (for doctl in Actions)
   - Optionally `DROPLET_ID` to allow GitHub Action to SSH into an existing droplet

4. To create a new droplet from your machine and deploy:
   ```bash
   ./create_do_deploy.sh my-rms-droplet nyc3 s-1vcpu-1gb <ssh-key-fingerprint>
   ```

5. Alternatively, use GitHub Actions: push to `main` branch and the workflow `.github/workflows/ci-cd.yml` will build Docker images, push to DockerHub, and (if `DROPLET_ID` is set) trigger `doctl` to update the droplet.

## Notes
- The Compose file in `docker/docker-compose.yml` was updated to use your real backend (copied into `backend_real`). Review database credentials and environment variables before deploying.
- Ensure the `api/Dockerfile` in your original backend builds correctly. If migrations are needed, add them to the Compose or entrypoint.
