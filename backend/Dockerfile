FROM shuofangsuliaocailiaopeifang-backend:latest

WORKDIR /app

ENV NODE_VERSION_DIR=/opt/nodejs
ENV PATH=/opt/nodejs/bin:$PATH

ENTRYPOINT []

COPY .cache/node-v20.19.4-linux-x64.tar.gz /tmp/node.tar.gz
RUN tar -xzf /tmp/node.tar.gz -C /opt && mv /opt/node-v20.19.4-linux-x64 /opt/nodejs && rm -f /tmp/node.tar.gz

COPY backend/package*.json ./
RUN npm config set registry https://registry.npmmirror.com && npm ci

COPY backend/prisma ./prisma
RUN npx prisma generate

COPY backend/src ./src

EXPOSE 8000
CMD ["sh", "-c", "npx prisma db push && node prisma/seed.js && node src/server.js"]
