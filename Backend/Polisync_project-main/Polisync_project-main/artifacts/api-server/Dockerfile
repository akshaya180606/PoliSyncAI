FROM node:24-alpine
WORKDIR /app
COPY . .
RUN corepack enable && pnpm install --frozen-lockfile
ENV PORT=8080
ENV NODE_ENV=production
EXPOSE 8080
CMD ["pnpm", "--filter", "@workspace/api-server", "run", "dev"]