# Mundo de Tramas — Livro de Regras Digital Interativo 3D

Experiência web tridimensional e interativa para consulta do **Livro de Regras de Mundo de Tramas**, construída com Next.js, React Three Fiber, Three.js, shaders GLSL customizados de deformação de páginas, GSAP, Zustand e Tailwind CSS.

## Principais Recursos

- **Capa 3D oficial preservada** com mapas PBR derivados da arte original, brilho metálico reativo ao cursor e mesa medieval em carvalho escuro sob luz de velas.
- **Engine de Page Flip realista (GLSL + Spring-Damper Physics)** com curvatura cilíndrica/Bézier, arraste em tempo real, cancelamento suave de viradas parciais, dobra antecipatória nos cantos e sombra projetada dinâmica.
- **Legibilidade prioritária em 3D e 2D:** texturas de alta resolução, anisotropia máxima de GPU, micro-unsharp adaptativo, enquadramento `ESQ. | DUAS | DIR.`, zoom/pan direto no 3D e Modo de Leitura Focada em tela cheia.
- **Ferramentas de Mesa de RPG:** Índice interativo na Página 01, Visão Geral com miniaturas, busca aproximada (Fuse.js), fitas marcadoras 3D persistentes, anotações rápidas por página (IndexedDB + localStorage), Rolador de Dados na Escala de Passos (`1d4 → 1d12+1`) e Calculadora Oficial de Recursos (Página 02).
- **Áudio procedural (Web Audio API)** sem reprodução automática de música e **fallback acessível 2D** com transcrição completa das regras.

## Comandos

```bash
npm install
npm run dev        # ambiente de desenvolvimento
npm run build      # build de produção
npm run start      # servidor de produção (porta 3000)
npm run typecheck  # verificação TypeScript
npm run lint       # ESLint
npm test           # testes unitários (Vitest)
npm run test:e2e   # testes E2E desktop + mobile (Playwright)
```
