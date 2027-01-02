FROM node:22-slim AS model
ADD https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 /m.tar.bz2
RUN apt-get update && apt-get install -y --no-install-recommends bzip2 && mkdir /model && tar xjf /m.tar.bz2 -C /model --strip-components=1

FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY --from=model /model /model
COPY service.js synth.js ./
USER node
ENV NODE_ENV=production MODEL_DIR=/model PORT=8090
EXPOSE 8090
HEALTHCHECK --interval=60s --timeout=5s CMD node -e "fetch('http://127.0.0.1:8090/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "service.js"]
