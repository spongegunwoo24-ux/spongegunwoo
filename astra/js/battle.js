'use strict';
/* ===== 결투 모드: 싸움 장면만 모아서 ===== */
const STORY = LEVELS.splice(0);
const GOLEM = STORY.find(l => l.name === '유리 수호자'), NOX = STORY.find(l => l.name === '거울의 주인');

/* 결투 1: 잉크 그림자 연전 */
LEVELS.push({ name: '잉크 그림자 연전', env: ARENA_ENV, async run(lv) {
  music('battle'); buildArchive(lv);
  P.pos.set(0, 0, 12); P.face = P.yaw = Math.PI; G.ctl = false; G.cine = { pos: new V3(0, 9, 21), look: new V3(0, 1, 0) };
  await fade(0); await card('결투 1', '잉크 그림자 연전'); cineOff(); G.ctl = true;
  const waves = [4, 6, 9]; let shootT = 3;
  for (let w = 0; w < waves.length; w++) {
    toast(`${w + 1}번째 물결!`, 1.4); sfx('roar'); G.shake = 0.3;
    const bl = [];
    for (let i = 0; i < waves[w]; i++) {
      const a = i / waves[w] * TAU + rand(0.3), r = rand(11, 16), x = Math.sin(a) * r, z = Math.cos(a) * r;
      emit(new V3(x, 0.5, z), 30, { color: 0x7a2cff, speed: 4, life: 0.8 }); bl.push(spawnBlob(lv, x, z, 34 + w * 14));
    }
    const fire = dt => { // 2번째 물결부터 그림자가 잉크 방울을 쏜다
      if (w === 0) return; shootT -= dt; if (shootT > 0) return; shootT = rand(1.2, 2.4) / w;
      const live = bl.filter(b => !b.off); if (!live.length) return; const b = pick(live), s = b.pos.clone().setY(1);
      shoot(s, _v.copy(P.pos).setY(1.1).sub(s).normalize().multiplyScalar(11).clone(), { dmg: 7, color: 0xb04cff, r: 0.2, src: b }); sfx('shoot');
    };
    lv.upd.push(fire);
    await until(() => { const n = bl.filter(b => !b.off).length; objective('잉크 그림자 연전', `물결 ${w + 1}/${waves.length} · 남은 그림자 ${n}`); return n === 0; });
    lv.upd.splice(lv.upd.indexOf(fire), 1); sfx('good'); G.hp = Math.min(100, G.hp + 30); toast('체력 회복!', 1); await wait(1.4);
  }
  objective(''); toast('연전 승리!', 2); sfx('chime'); await wait(2); await fade(1);
} });

/* 결투 2: 카이와의 결투 */
LEVELS.push({ name: '카이와의 결투', env: ARENA_ENV, async run(lv) {
  music('mystery'); buildArchive(lv);
  const kai = castChar('rival'); kai.position.set(0, 0, -8); lv.world.add(kai); const ku = kai.userData;
  const MAX = 380; let hp = MAX, dead = false, dir = 1, cast = false;
  const T = { pos: new V3(), r: 0.85, off: true, hit(d, pt) { if (T.off) return; hp -= d; if (Math.random() < 0.4) emit(pt, 3, { color: 0x6ad8ff, speed: 5, life: 0.4 }); bossBar('카이', hp / MAX); if (hp <= 0) dead = true; } };
  lv.targets.push(T); const kcol = { x: 0, z: -8, r: 0.5 }; lv.colliders.push(kcol); const ktip = new V3();
  lv.upd.push(dt => {
    const dx = P.pos.x - kai.position.x, dz = P.pos.z - kai.position.z, d = Math.hypot(dx, dz) || 1;
    kai.rotation.y += angDiff(kai.rotation.y, Math.atan2(dx, dz)) * Math.min(1, 8 * dt);
    let sp = 0;
    if (!dead && !T.off && !G.cine && !G.talking) { sp = 3.8; const rad = d < 7 ? -0.7 : d > 13 ? 0.7 : 0; kai.position.x += (-dz / d * dir + dx / d * rad) * sp * dt; kai.position.z += (dx / d * dir + dz / d * rad) * sp * dt; if (Math.random() < dt * 0.45) dir = -dir; collide(kai.position, 0.5); }
    kcol.x = kai.position.x; kcol.z = kai.position.z; T.pos.copy(kai.position).y += 1.1;
    animChar(kai, dt, sp * 0.5, cast, 0); if (dead) ku.body.rotation.x = 0.5;
    kai.updateMatrixWorld(true); ku.tip.getWorldPosition(ktip);
  });
  P.pos.set(0, 0, 10); P.face = P.yaw = Math.PI; G.ctl = false; G.cine = { pos: new V3(2.5, 2.2, 12.5), look: new V3(0, 1.4, -8) };
  await fade(0); await card('결투 2', '카이와의 결투');
  await camTo(1.5, 1.9, -4, 0, 1.5, -8, 1.4);
  await talk([['카이', '루카. 별고리 경주 이후로 계속 기다렸어.'], ['카이', '정식으로 결투하자. 봐주지 않을 거야!']]);
  cineOff(); G.ctl = true; T.off = false; music('battle'); bossBar('카이', 1);
  objective('카이와의 결투', '파란 마법은 방패로 되받아치기 · 2번 폭발탄은 큰 피해');
  while (!dead) {
    await wait(rand(0.9, 1.5)); if (dead) break;
    const r = Math.random(); cast = true; await wait(0.4); if (dead) break;
    if (r < 0.45) { for (let i = 0; i < 3 && !dead; i++) { shoot(ktip.clone(), _v.copy(P.pos).setY(1.1).sub(ktip).normalize().multiplyScalar(15).clone(), { dmg: 9, color: 0x6ad8ff, src: T }); sfx('shoot'); await wait(0.3); } }
    else if (r < 0.8) { const base = Math.atan2(P.pos.x - ktip.x, P.pos.z - ktip.z); for (let i = -2; i <= 2; i++) { const a = base + i * 0.2; shoot(ktip.clone(), new V3(Math.sin(a) * 12, 0, Math.cos(a) * 12), { dmg: 8, color: 0x6ad8ff, src: T }); } sfx('shoot'); }
    else { for (let i = 0; i < 2 && !dead; i++) { shoot(ktip.clone().setY(2.2), new V3(rand(-2, 2), 3, rand(-2, 2)), { dmg: 12, color: 0x9a6aff, r: 0.3, homing: 1.6, life: 5, src: T }); sfx('shoot'); await wait(0.35); } }
    cast = false;
  }
  T.off = true; cast = false; bossBar(null); objective(''); lv.projs.forEach(p => killProj(p)); G.ctl = false; PB.off(); sfx('boom'); flash(0.5, 0.6);
  emit(T.pos, 80, { color: 0x6ad8ff, speed: 8, life: 1 }); music('calm');
  await camTo(kai.position.x + 2, 1.8, kai.position.z + 3.5, kai.position.x, 1, kai.position.z, 1);
  await say('카이', '…인정할게. 네가 이겼어. 다음엔 내가 이긴다!');
  await fade(1);
} });

/* 결투 3 · 4: 이야기 모드의 보스전 그대로 */
LEVELS.push(GOLEM, NOX);

/* 마무리 */
LEVELS.push({ name: '모든 결투 승리', staff: true, env: { bg: 0x4a6ac8, fog: 0xffc8a0, fogD: 0.008, hemi: 1.0, skyC: 0xfff0e0, gndC: 0x6a6a5a, sunC: 0xffd8a0, sunI: 1.3, sunP: [22, 20, -8], exp: 1.15 }, async run(lv) {
  music('calm'); buildCourt(lv, 'dawn');
  P.pos.set(0, 0, 12); P.face = P.yaw = Math.PI; G.ctl = false; G.cine = { pos: new V3(0, 3, 22), look: new V3(0, 14, -27) };
  const boomAt = p => { emit(p, 90, { color: pick([0xffd76a, 0xff8fb0, 0x8fd0ff, 0x9fffb0, 0xc79fff]), speed: 11, life: 1.6, grav: 3, size: 0.3, drag: 1.2 }); sfx('pop'); };
  let fw = 0; lv.upd.push(dt => { fw -= dt; if (fw <= 0) { fw = rand(0.3, 0.9); boomAt(new V3(rand(-30, 30), rand(18, 34), rand(-30, -5))); } if (P.firing && P.aim.y > 7 && Math.random() < dt * 5) boomAt(P.aim.clone()); });
  await fade(0, 1.2);
  $('cardh').textContent = '모든 결투 승리!'; $('cardp').textContent = '아스트라 결투장'; $('card').style.opacity = 1; await wait(4); $('card').style.opacity = 0; await wait(0.6);
  cineOff(); G.ctl = true; try { localStorage.setItem(window.SAVE_KEY, '0'); } catch (e) {}
  objective('자유 시간', '하늘에 광선을 쏘면 불꽃 · 성문에서 E로 처음 화면');
  let back = false; addInteract(lv, new V3(0, 0, -23), 3, '처음 화면으로', async () => { back = true; });
  await until(() => back); await fade(1); G.running = false; $('title').hidden = false; $('bars').hidden = true; objective(''); $('cross').hidden = true; $('prompt').hidden = true; $('help').hidden = true; $('spells').hidden = true; if (document.exitPointerLock) document.exitPointerLock();
  $('fade').style.opacity = 0.35; await new Promise(() => {});
} });
boot();
