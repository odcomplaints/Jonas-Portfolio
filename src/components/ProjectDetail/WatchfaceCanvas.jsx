import { useMemo } from 'react';
import './WatchfaceCanvas.css';
import p5Url from '../InfinitMenu/projects/MagenticWatchFacesRepo/libraries/p5.js?url';
import matterUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/libraries/matter.js?url';
import blockCoreUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/classes/BlockCore.js?url';
import blockUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/classes/Block.js?url';
import ballUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/classes/Ball.js?url';
import stackUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/classes/Stack.js?url';
import mouseUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/classes/Mouse.js?url';
import magnetUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/classes/Magnet.js?url';
import watchface2Source from '../InfinitMenu/projects/MagenticWatchFacesRepo/WatchFace2.js?raw';
import watchface3Source from '../InfinitMenu/projects/MagenticWatchFacesRepo/WatchFace3.js?raw';
import circleFrameUrl from '../InfinitMenu/projects/MagenticWatchFacesRepo/Kreisframe.svg?url';

const scriptTags = (sources) => sources.map((src) => `<script src="${src}"></script>`).join('');

const legacyScripts = [p5Url, matterUrl, blockCoreUrl, blockUrl, ballUrl, stackUrl, mouseUrl, magnetUrl];

const canvases = {
  2: {
    title: 'Magentic 2 · Magnetisches Stoffnetz',
    source: watchface2Source,
    scripts: [matterUrl],
    module: true,
  },
  3: {
    title: 'Magentic 3 · Physikalische Zeiger',
    source: watchface3Source.replace("loadImage('Kreisframe.svg')", `loadImage(${JSON.stringify(circleFrameUrl)})`),
    scripts: legacyScripts,
    module: false,
  },
};

const createDocument = ({ source, scripts, module }) => `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { box-sizing: border-box; }
    html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; background: #f5f5f4; }
    body { display: grid; place-items: center; }
    canvas { display: block; width: 100% !important; height: auto !important; max-height: 100%; object-fit: contain; touch-action: none; }
  </style>
</head>
<body>
  ${module ? '<canvas id="clockCanvas" width="960" height="960"></canvas>' : ''}
  <script>
    window.addEventListener('error', event => {
      document.documentElement.dataset.watchfaceError = JSON.stringify({
        message: event.message,
        line: event.lineno,
        column: event.colno,
        source: event.filename,
      });
    });
    window.addEventListener('unhandledrejection', event => {
      document.documentElement.dataset.watchfaceError = String(event.reason);
    });
  </script>
  ${scriptTags(scripts)}
  <script${module ? ' type="module"' : ''}>${source}</script>
</body>
</html>`;

const WatchfaceCanvas = ({ variant }) => {
  const canvas = canvases[variant];
  const srcDoc = useMemo(() => (canvas ? createDocument(canvas) : ''), [canvas]);

  if (!canvas) return null;

  return (
    <iframe
      className="watchface-fullpage-frame"
      title={canvas.title}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
    />
  );
};

export default WatchfaceCanvas;
