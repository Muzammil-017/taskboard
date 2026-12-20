# Official Node.js 22 (LTS) image on Alpine
FROM node:22-alpine

# Run in production mode
ENV NODE_ENV=production

WORKDIR /app

# Copy only the package files first, so the dependency layer is cached
COPY package.json package-lock.json ./

# Clean install without dev dependencies, then clear the npm cache
RUN npm ci --omit=dev && npm cache clean --force

# Copy the source code, owned by the non-root "node" user
COPY --chown=node:node . .

# Run as the non-root user that comes with the official image
USER node

EXPOSE 5000

# Start with node directly, not npm
CMD ["node", "src/server.js"]