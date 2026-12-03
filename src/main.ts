import "./style.css";
import { createRangeControl } from "./components/RangeControl";

type PhysicsModule = {
  Ball: new () => {
    step(
      deltaTime: number,
      gravity: number,
      floorY: number,
      restitution: number,
    ): boolean;
    getY(): number;
  };
};

type PhysicsFactory = () => Promise<PhysicsModule>;

const app = document.querySelector("#app");

if (!app) {
  throw new Error("Element #app was not found.");
}

const controls = document.createElement("section");
controls.className = "controls";

const soundButton = document.createElement("button");
soundButton.type = "button";
soundButton.textContent = "Enable sound";
controls.append(soundButton);

let restitution = 0;
let gravity = 0;
let audioContext: AudioContext | null = null;

soundButton.addEventListener("click", async () => {
  audioContext ??= new AudioContext();
  await audioContext.resume();
  soundButton.textContent = "Sound enabled";
  soundButton.disabled = true;
});

const restitutionControl = createRangeControl(
  {
    id: "restitution",
    label: "Elasticity",
    min: 0,
    max: 1,
    step: 0.05,
    value: 0.8,
    precision: 2,
  },
  (value) => (restitution = value),
);

const gravityControl = createRangeControl(
  {
    id: "gravity",
    label: "Gravity",
    min: 0,
    max: 2000,
    step: 50,
    value: 900,
    precision: 0,
  },
  (value) => (gravity = value),
);

controls.append(restitutionControl.element, gravityControl.element);

const canvas = document.createElement("canvas");
canvas.id = "scene";
canvas.setAttribute("aria-label", "Physics sandbox canvas");

app.replaceChildren(controls, canvas);

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Canvas 2D is not supported by this browser.");
}

restitution = restitutionControl.getValue();
gravity = gravityControl.getValue();

function playCollisionSound() {
  if (!audioContext || audioContext.state !== "running") {
    return;
  }

  const time = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(180, time);
  oscillator.frequency.exponentialRampToValueAtTime(70, time + 0.08);

  gain.gain.setValueAtTime(0.12, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(time);
  oscillator.stop(time + 0.08);
}

function drawScene(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  ballY: number,
) {
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);

  context.beginPath();
  context.arc(width / 2, ballY, 36, 0, Math.PI * 2);
  context.fillStyle = "#22d3ee";
  context.fill();
}

const physicsModuleUrl = new URL("/wasm/physics.js", window.location.origin)
  .href;

const physicsScript = (await import(/* @vite-ignore */ physicsModuleUrl)) as {
  default: PhysicsFactory;
};

const physicsModule = await physicsScript.default();
const ball = new physicsModule.Ball();

function startAnimation(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  let previousTime: number | null = null;

  function animate(timestamp: number) {
    let wasColliding = false;

    const deltaTime =
      previousTime === null
        ? 0
        : Math.min((timestamp - previousTime) / 1000, 0.05);

    previousTime = timestamp;

    const { height } = canvas.getBoundingClientRect();
    const collided = ball.step(deltaTime, gravity, height, restitution);

    drawScene(canvas, context, ball.getY());

    if (collided && !wasColliding) {
      playCollisionSound();
    }

    wasColliding = collided;

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

startAnimation(canvas, context);
