import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";

export const Test3D: React.FC = () => {
  const f = useCurrentFrame();
  const [src, setSrc] = useState<string | null>(null);
  const [handle] = useState(() => delayRender("three-render"));

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(1080, 1920, false);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0d1321");
    const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 100);
    cam.position.set(0, 1.5, 4);
    cam.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dir = new THREE.DirectionalLight(0xffffff, 1.8);
    dir.position.set(3, 5, 4);
    scene.add(dir);

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.4, 1.4),
      new THREE.MeshToonMaterial({ color: "#ff5a36" })
    );
    mesh.rotation.set(0.4, f * 0.1, 0);
    scene.add(mesh);

    renderer.render(scene, cam);
    const gl = renderer.getContext();
    const px = new Uint8Array(4);
    gl.readPixels(540, 960, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    console.log("CENTER_PIXEL:", Array.from(px), "RENDERER:", gl.getParameter(gl.RENDERER));
    const url = canvas.toDataURL("image/png");
    console.log("URL_LEN:", url.length);
    renderer.dispose();
    setSrc(url);
  }, [f]);

  return (
    <AbsoluteFill style={{ background: "#0d1321" }}>
      {src ? <img src={src} onLoad={() => continueRender(handle)} onError={() => continueRender(handle)} style={{ width: 1080, height: 1920 }} /> : null}
    </AbsoluteFill>
  );
};
