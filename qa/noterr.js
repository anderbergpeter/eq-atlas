// the same view without the made landscape
const t = atlas.terrain; let n = 0; const hide = () => { atlas.scene.traverse((o) => { if (o.isMesh && (o.material === t.mat || o.material === t.matH || o.material === t.dmat)) { o.visible = false; n++; } }); }; hide(); await Q.draw(1500); hide(); await Q.draw(300);
return 'hidden ' + n;
