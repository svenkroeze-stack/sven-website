import { blend, createCharacter, stand, walk, wave, type Pose } from "./character";
import { createEngine } from "./engine";
import { createMinecraft } from "./minecraft";
import { clamp, mix, mix3, mixCamera, move, mul, norm, rotY, rotZ, size, span, viewProjection, type Camera, type V3 } from "./math";
import { createStudio, LID, PAPER, SKY } from "./studio";

/**
 * Decides what is on screen at every second of the story.
 * The times here match the chapters in components/useStory.ts.
 */
export type Frame = { time: number; width: number; height: number; drag: number; jumpedAt: number; quality: number };

const FOV = 0.34; // studio lens
const TAU = Math.PI * 2;
/** AI, 3D modelling, 3D printing, YouTube: [where, when the walk there starts, when it ends] */
const STATIONS = [[20, 20.5, 23], [31, 27, 29.5], [42, 33.5, 36], [53, 40, 42.5]];

export function createDirector(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
  if (!gl) return null;
  const engine = createEngine(gl);
  const character = createCharacter(engine);
  const world = createMinecraft(engine);
  const studio = createStudio(engine);
  const monitor = engine.target();
  const shownAt = [-1, -1, -1, -1];

  return (frame: Frame, clock: number) => {
    const { time: t, width, height } = frame;
    if (width < 2 || height < 2) return;
    const ratio = Math.min(window.devicePixelRatio || 1, frame.quality);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const aspect = width / height;
    const wide = aspect > 1.05;
    const short = height < 500;
    const mcTan = wide ? 0.5 : 0.62;
    /** Text sits on the left of wide screens and at the top of tall ones; the scene moves out of its way. */
    const card = { x: wide ? 0.3 : 0, y: wide ? 0.07 : -0.16, w: wide ? 0.64 : 0.94, h: wide ? (short ? 0.72 : 0.8) : 0.6 };
    const bare = { x: 0, y: 0.06, w: 0.92, h: short ? 0.7 : 0.76 };

    /** A camera far enough away that a box of halfW × halfH around `target` fits in the free space. */
    const fit = (target: V3, from: V3, halfW: number, halfH: number, area: typeof card, tan = FOV): Camera => {
      const distance = Math.max(halfH / (tan * area.h), halfW / (tan * aspect * area.w));
      const d = norm(from);
      return { target, eye: [target[0] + d[0] * distance, target[1] + d[1] * distance, target[2] + d[2] * distance], tan, shiftX: area.x, shiftY: area.y };
    };
    const turned = (cam: Camera, angle: number): Camera => {
      const x = cam.eye[0] - cam.target[0], z = cam.eye[2] - cam.target[2];
      return { ...cam, eye: [cam.target[0] + x * Math.cos(angle) + z * Math.sin(angle), cam.eye[1], cam.target[2] - x * Math.sin(angle) + z * Math.cos(angle)] };
    };
    const facing = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
    const hop = clamp((clock - frame.jumpedAt) / 0.7);
    const bounce = hop < 1 ? Math.sin(hop * Math.PI) : 0;

    // ---------------- The block world ----------------
    const arrive: Camera = { eye: [3.6, 2.9, 7], target: [0, 1.15, -1], tan: mcTan, shiftX: 0, shiftY: 0 };
    const worldScene = (at: number) => {
      const meet = fit(wide ? [-0.55, 1.1, -0.7] : [-0.25, 1.15, -0.3], [0.42, 0.25, 1], wide ? 2.15 : 1.55, wide ? 1.8 : 1.65, card, mcTan);
      let pos: V3 = [0, 0, 0];
      let yaw = facing(pos, wide ? meet.eye : arrive.eye);
      let pose: Pose = stand(clock);
      if (at < 7.35) {
        // He walks in from behind the camera, then turns to face it
        const k = clamp((at - 6.45) / 1.1);
        pos = [0, 0, (1 - span(k, 0, 1)) * 3.2];
        pose = blend(walk(at * 9), stand(clock), span(k, 0.75, 1));
        yaw = mix(Math.PI, yaw, span(k, 0.72, 1));
      } else if (at < 12.5) {
        const squash = Math.sin(clamp((at - 7.35) / 0.45) * Math.PI);
        pose = { ...blend(stand(clock), wave(clock, 1), span(at, 7.9, 8.3) * (1 - span(at, 8.9, 9.25))), body: squash * 0.25 };
        // Sword out, then two swings
        const holding = span(at, 9.7, 10);
        let swing = -0.3;
        for (const start of [10.5, 11.35]) {
          const k = clamp((at - start) / 0.7);
          if (k > 0 && k < 1) swing = k < 0.45 ? mix(-0.3, -2.7, span(k, 0, 0.45)) : k < 0.65 ? mix(-2.7, -0.15, span(k, 0.45, 0.65)) : mix(-0.15, -0.3, span(k, 0.65, 1));
        }
        if (holding > 0) pose = { ...pose, armR: [mix(pose.armR[0], swing, holding), pose.armR[1]], body: pose.body + Math.max(0, -swing - 0.3) * -0.03 };
      } else {
        const first = clamp((at - 12.9) / 2.6), second = clamp((at - 18) / 2.3);
        pos = [(first - second) * 0.75, 0, first * -7.6 + second * -3.9];
        yaw = mix(yaw, yaw > 0 ? Math.PI : -Math.PI, span(at, 12.5, 13));
        const moving = (first > 0 && first < 1) || (second > 0 && second < 1);
        pose = moving ? walk(pos[2] * 3.4) : stand(clock);
        pose = { ...pose, armR: [pose.armR[0] * 0.5 - 0.3, pose.armR[1]] };
      }
      pos = [pos[0], pos[1] + bounce * 0.7, pos[2]];
      return () => {
        if (at < 6.45) return;
        studio.shadow(pos[0], pos[2], 1.5, 1.2, 0.42 * clamp(1 - pos[1] / 3), 0.03);
        character(mul(move(...pos), rotY(yaw)), pose, clamp((at - 9.05) / 0.85));
      };
    };
    const worldCamera = (at: number): Camera => {
      const meet = fit(wide ? [-0.55, 1.1, -0.7] : [-0.25, 1.15, -0.3], [0.42, 0.25, 1], wide ? 2.15 : 1.55, wide ? 1.8 : 1.65, card, mcTan);
      const gate = fit([0, 1.45, -10.5], [0.14, 0.31, 1], 2.5, 2.6, card, mcTan);
      const inside: Camera = { eye: [0.05, 1.75, -9.1], target: [0, 1.45, -12], tan: mcTan, shiftX: 0, shiftY: 0 };
      let cam = mixCamera(arrive, meet, span(at, 8, 10));
      cam = mixCamera(cam, gate, span(at, 12.7, 16));
      return mixCamera(cam, inside, span(at, 18.2, 20.5));
    };
    const drawWorld = (camera: Camera, shape: number, at: number) => {
      const actors = worldScene(at);
      world(camera, viewProjection(camera, shape), clock, actors);
    };

    if (t >= 8 && t < 20.5) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      drawWorld(turned(worldCamera(t), frame.drag), aspect, t);
      if (t > 19.3) engine.veil(span(t, 19.3, 20.45));
      return;
    }

    // ---------------- The studio ----------------
    const place = {
      char: (wide ? [-2.15, 0, 0.75] : [-0.85, 0, 2.05]) as V3,
      laptop: [0.85, 0, 0] as V3,
    };
    const land = span(t, 0.15, 1.75);
    const settle = Math.sin(clamp((t - 1.75) / 0.4) * Math.PI) * 0.06;
    const laptopAt = mul(
      move(mix(9.5, place.laptop[0], land), (1 - land) * 2.6 + Math.sin(land * Math.PI) * 0.9 + settle, mix(-1.5, 0, land)),
      rotY(mix(TAU * 2, -0.14, land)), rotZ(Math.sin(land * Math.PI) * 0.35),
    );
    const lid = mix(Math.PI / 2, -0.14, span(t, 2.15, 3.35));
    const spot = studio.screenSpot(laptopAt, lid);

    // Where the camera is in the studio
    const hello = fit([0, 1.08, 0], [0, 0.06, 1], aspect < 0.75 ? 1.08 : 0.8, 1.16, bare);
    const desk = fit(wide ? [-0.3, 1.0, 0.2] : [0.45, 1.05, 0.4], [0.1, 0.27, 1], wide ? 3.05 : 2.35, wide ? 1.55 : 1.7, { x: 0, y: short ? 0.14 : 0.03, w: 0.94, h: short ? 0.72 : 0.78 });
    const cover = Math.min(LID.height / 2 / FOV, LID.width / 2 / (FOV * aspect)) * 0.995;
    const into: Camera = { target: spot.middle, eye: [spot.middle[0] + spot.normal[0] * cover, spot.middle[1] + spot.normal[1] * cover, spot.middle[2] + spot.normal[2] * cover], tan: FOV, shiftX: 0, shiftY: 0 };
    let camera = mixCamera(hello, desk, span(t, 0, 1.6));
    camera = mixCamera(camera, into, span(t, 6.05, 8));

    const stationCamera = (i: number): Camera => {
      const x = STATIONS[i][0];
      return fit([x + (wide ? -0.05 : 0.1), 1.5, 0], [0.04, 0.13, 1], wide ? 2.7 : 1.9, wide ? 1.75 : 1.95, wide ? card : { ...card, y: -0.09 });
    };
    if (t >= 20.5) {
      camera = mixCamera({ ...stationCamera(0), shiftX: 0, shiftY: 0, tan: FOV * 0.8 }, stationCamera(0), span(t, 20.5, 23));
      for (let i = 1; i < STATIONS.length; i++) camera = mixCamera(camera, stationCamera(i), span(t, STATIONS[i][1], STATIONS[i][2]));
    }
    if (t >= 20.5 || t < 5) camera = turned(camera, frame.drag);

    // The game running on the laptop and video screens, drawn off screen first
    const needsGame = (t > 2.8 && t < 8) || t > 38;
    if (needsGame) {
      const fill = Math.min(1, 1.6 / aspect);
      const th = Math.round(Math.min(t > 38 ? 576 : h / fill, 1280));
      monitor.resize(Math.round(th * 1.6), th);
      monitor.bind();
      if (t > 38) drawWorld({ ...arrive, tan: 0.5 }, 1.6, 10.5);
      else drawWorld({ ...arrive, tan: mcTan * Math.max(1, aspect / 1.6) }, 1.6, t);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    engine.begin({ viewProjection: viewProjection(camera, aspect), eye: camera.eye, time: clock, fog: PAPER, range: [60, 90] });
    engine.sky(SKY, -0.1);

    if (t < 8) {
      if (t > 0.15) {
        studio.shadow(mix(9.5, place.laptop[0], land), 0, 5.2, 3.6, 0.32 * land);
        studio.laptop(laptopAt, lid, needsGame ? monitor.texture : null, needsGame ? span(t, 2.9, 3.6) : 0.03);
      }
      if (t > 1.5) studio.cable(place.laptop[0] + 1.74, -0.5, span(t, 1.6, 2.15));
      // The character: steps aside, runs up, jumps into the screen
      const aside = span(t, 0.05, 1.35), run = clamp((t - 5) / 0.75), jump = clamp((t - 5.75) / 0.75);
      const start: V3 = [0, 0, 0];
      const front: V3 = [place.laptop[0] - 0.15, 0, 1.75];
      let pos = mix3(start, place.char, aside);
      let yaw = mix(0.42, 0, span(t, 0, 0.3)) + Math.sin(aside * Math.PI) * -1.1 + span(t, 1.5, 2.3) * (wide ? 0.75 : 1.05);
      let pose = stand(clock);
      if (aside > 0 && aside < 1) pose = walk(aside * 12);
      if (run > 0) {
        pos = mix3(place.char, front, run);
        yaw = mix(yaw, facing(place.char, front), span(t, 5, 5.2));
        pose = walk(run * 11);
      }
      let scale = 1;
      if (jump > 0) {
        // He walks up to the screen, turns his back to us and steps in
        const into: V3 = [spot.middle[0], spot.middle[1] - 0.45, spot.middle[2]];
        pos = mix3(front, into, jump);
        pos[1] = into[1] * Math.pow(span(jump, 0.3, 1), 1.5) + Math.abs(Math.sin(jump * 15)) * 0.05 * (1 - jump);
        yaw = mix(facing(place.char, front), Math.PI, span(jump, 0, 0.3));
        pose = walk(jump * 15);
        scale = 1 - span(jump, 0.3, 1) * 0.78;
      }
      if (t < 0.05) pose = blend(pose, wave(clock, 1), clamp((clock % 7) - 1.5) * (1 - clamp((clock % 7) - 3.6)));
      pos = [pos[0], pos[1] + bounce * 0.6, pos[2]];
      if (jump < 1) {
        studio.shadow(pos[0], pos[2], 1.7, 1.25, 0.5 * clamp(1 - pos[1] / 2));
        character(mul(move(...pos), rotY(yaw), move(0, scale, 0), move(0, -scale, 0), size(scale)), pose);
      }
    } else {
      const near = (x: number) => Math.abs(camera.target[0] - x) < 9.5;
      const age = STATIONS.map(([, , end], i) => {
        if (t < end - 0.8 || (i < 3 && t > STATIONS[i + 1][2])) shownAt[i] = -1;
        else if (shownAt[i] < 0) shownAt[i] = clock;
        return shownAt[i] < 0 ? 0 : clock - shownAt[i];
      });
      const [aiX, modelX, printX, videoX] = STATIONS.map((s) => s[0]);
      if (near(aiX)) {
        studio.shadow(aiX + (wide ? 1.1 : 0.4), -0.35, 3.8, 1.5, 0.2);
        studio.chatPanel(wide ? mul(move(aiX + 1.05, 1.68 + Math.sin(clock) * 0.025, -0.2), rotY(-0.2)) : mul(move(aiX + 0.4, 2.35, -0.5), rotY(-0.06), size(0.96)), age[0]);
      }
      if (near(modelX)) studio.modelling(modelX + (wide ? 0.85 : 0.3), wide ? 1.5 : 1.95, -0.2, wide ? 1.05 : 0.9, age[1], clock, (at, wire, grown) => {
          if (grown > 0) character(mul(at, size(0.5 + 0.5 * grown)), { ...stand(clock), armL: [0, 0.35], armR: [0, -0.35] }, 1, wire);
          else if (wire > 0) character(at, stand(clock), 0, wire);
        });
      if (near(printX)) studio.printer(printX + (wide ? 1.05 : 0.5), -0.35, age[2], clock);
      if (near(videoX)) {
        studio.shadow(videoX + (wide ? 1.0 : 0.3), -0.4, 4.2, 1.4, 0.24);
        studio.video(mul(move(videoX + (wide ? 1.05 : 0.3), (wide ? 1.65 : 2.4) + Math.sin(clock * 1.1) * 0.025, -0.4), rotY(-0.16), size(wide ? 1 : 0.9)), monitor.texture, clock);
      }
      // The character walks out of the portal, then from scene to scene
      const spotOf = (x: number): V3 => (wide ? [x - 1.6, 0, 0.55] : [x - 0.98, 0, 1.15]);
      let from: V3 = [aiX - 3.6, 0, -2], pos = from, moving = 0, heading = 0;
      STATIONS.forEach(([x, begin, end]) => {
        const k = span(t, begin + 0.05, end - 0.25);
        if (k > 0) { pos = mix3(from, spotOf(x), k); moving = k < 1 ? k : 0; heading = facing(from, spotOf(x)); }
        from = spotOf(x);
      });
      const rest = wide ? 0.5 : 0.35;
      let yaw = rest, pose = stand(clock);
      pose = { ...pose, head: [pose.head[0] - 0.08, 0.35] };
      if (moving) {
        const turn = clamp(Math.min(moving, 1 - moving) * 6);
        yaw = mix(rest, heading, turn);
        pose = blend(pose, walk(pos[0] * 3.3 + pos[2] * 3), turn);
      }
      if (t > 42.6) { pose = blend(pose, wave(clock, 1), span(t, 42.8, 43.4)); yaw = mix(yaw, 0.15, span(t, 42.6, 43.2)); }
      pos = [pos[0], pos[1] + bounce * 0.6, pos[2]];
      studio.shadow(pos[0], pos[2], 1.7, 1.25, 0.5);
      character(mul(move(...pos), rotY(yaw)), pose);
      if (t < 22) engine.veil(1 - span(t, 20.6, 21.9));
    }
  };
}
