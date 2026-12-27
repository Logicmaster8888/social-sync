# SocialSync — Local Kubernetes & Flux CD GitOps Deployment

SocialSync is a Node.js (Express, EJS) application backed by MongoDB Atlas, containerized and deployed locally on a `k3d` (`k3s`) cluster using **Flux CD** for GitOps reconciliation and **Traefik** for ingress.

## Architecture Overview

- **Application:** Express server (`server.js`), EJS views, `/healthz` readiness endpoint on port `9000`.
- **Database:** MongoDB Atlas via Kubernetes `Secret` (`socialsync-secrets` -> `MONGODB_URI`).
- **Cluster & Registry:** `k3d` cluster `project2-flux` (`k3s v1.35.5+k3s1`) + local registry `k3d-project2-registry.localhost:5111`.
- **Ingress:** Traefik (`Ingress` `socialsync-profile`) on `http://localhost:9000`.
- **GitOps:** Flux CD (`flux-v2.10.2` in `flux-system`).

## Local Setup & Verification

1. Create the registry and cluster, then install Flux controllers:
   `k3d registry create project2-registry.localhost --port 5111`
   `k3d cluster create project2-flux --servers 1 --registry-use k3d-project2-registry.localhost:5111 --port "9000:80@loadbalancer" --wait`
   `kubectl config use-context k3d-project2-flux && flux install && flux check`
2. Build and push `localhost:5111/project2:v5` (with `/healthz` registered before `app.listen`).
3. Apply `socialsync-secrets` (never commit secrets or `.env`).
4. Apply `k8s/socialsync/` (`Recreate` strategy, no `rollingUpdate`), wait for rollout, and verify `curl -i http://localhost:9000/healthz` and `curl -i http://localhost:9000/`.

## Flux GitOps Reconciliation

- Bootstrap Flux against your GitHub repo (`flux bootstrap github --owner="$GITHUB_USER" --repository=social-sync --branch=main --path=clusters/project2-flux --personal`).
- Commit `clusters/project2-flux/socialsync-gitops.yaml` (`GitRepository` + `Kustomization` pointing to `./k8s/socialsync` with `prune: true`).
- Trigger syncs with `flux reconcile kustomization socialsync --with-source`.

## Troubleshooting

- **`Forbidden: rollingUpdate` on `Recreate`:** Omit `spec.strategy.rollingUpdate`.
- **Stuck `Terminating` pod after sleep/wake:** Restart `k3d-project2-flux-server-0`, wait for `Ready`, then re-check rollout status.
- **Atlas `MongoParseError` / `EBADNAME`:** Verify `MONGODB_URI` has no placeholders, URL-encodes special characters, and resolves SRV records inside the container.
