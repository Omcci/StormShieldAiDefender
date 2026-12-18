# TODO: production image — nothing decided yet.
#
# Target shape once the stack is chosen (Vite SPA -> dist -> nginx):
#   Stage 1 (deps):       node:20-alpine, COPY package.json + lock, npm ci
#   Stage 2 (build):      node:20-alpine, COPY . ., npm run build -> /app/dist
#   Stage 3 (production): nginx:stable-alpine, COPY dist -> /usr/share/nginx/html,
#                         COPY nginx.conf, EXPOSE 80
#
# Reminder: npm ci requires a committed package-lock.json.
