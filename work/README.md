# TechBase Production

Landing page responsiva em React, Vite e Tailwind CSS, com profundidade editorial leve em CSS (sem WebGL/Three.js). A paleta grafite e vermelha, conteúdos, galeria e formulário de briefing para WhatsApp preservam a identidade TechBase.

## Executar

Na raiz do workspace, rode:

```powershell
npm.cmd run dev
```

Ou dentro desta pasta: `npm.cmd run dev`. O Vite mostrará o endereço local (normalmente <http://localhost:5173/>).

Para gerar a versão de produção, rode `npm.cmd run build`. Para servir a pasta compilada, rode `npm.cmd run preview`.

## Estrutura

- `index.html`: entrada Vite.
- `src/main.jsx`: componentes React, navegação, galeria e envio do briefing ao WhatsApp.
- `src/style.css`: utilitários Tailwind e estilos responsivos, incluindo parallax e perspectiva 3D CSS.
- `public/assets/`: imagens e favicon da TechBase publicados junto com o build.
