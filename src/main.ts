import "./style.css";

type PhysicsModule = {
  Ball: new () => {
    step(
      deltaTime: number,
      gravity: number,
      floorY: number,
      restitution: number,
    ): void;
    getY(): number;
  };
};

type PhysicsFactory = () => Promise<PhysicsModule>;

const app = document.querySelector("#app");

if (!app) {
  throw new Error("Element #app was not found.");
}

app.innerHTML = `
  <section class="controls">
    <label for="restitution">
      Elasticity
      <output id="restitution-value" for="restitution">0.80</output>
    </label>
    <input
      id="restitution"
      type="range"
      min="0"
      max="1"
      step="0.05"
      value="0.8"
    />
  </section>
  <canvas id="scene" aria-label="Physics sandbox canvas"></canvas>
`;

const canvas = document.querySelector("#scene");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Canvas element was not found.");
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Canvas 2D is not supported by this browser.");
}

const restitutionSlider = document.querySelector("#restitution");

if (!(restitutionSlider instanceof HTMLInputElement)) {
  throw new Error("Restitution slider was not found");
}

const restitutionOutput = document.querySelector("#restitution-value");

if (!(restitutionOutput instanceof HTMLOutputElement)) {
  throw new Error("Restitution value output was not found.");
}

let restitution = Number(restitutionSlider.value);

function updateRestitution(
  restitutionSlider: HTMLInputElement,
  restitutionOutput: HTMLOutputElement,
) {
  restitution = Number(restitutionSlider.value);
  restitutionOutput.value = restitution.toFixed(2);
}

restitutionSlider.addEventListener("input", () =>
  updateRestitution(restitutionSlider, restitutionOutput),
);
updateRestitution(restitutionSlider, restitutionOutput);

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
    const deltaTime =
      previousTime === null
        ? 0
        : Math.min((timestamp - previousTime) / 1000, 0.05);

    previousTime = timestamp;

    const { height } = canvas.getBoundingClientRect();
    ball.step(deltaTime, 900, height, restitution);
    drawScene(canvas, context, ball.getY());

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

startAnimation(canvas, context);
