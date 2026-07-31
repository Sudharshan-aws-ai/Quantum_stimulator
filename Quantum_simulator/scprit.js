// Define Complex number math
class Complex {
    constructor(r = 0, i = 0) {
        this.r = r;
        this.i = i;
    }

    add(c) { return new Complex(this.r + c.r, this.i + c.i); }
    sub(c) { return new Complex(this.r - c.r, this.i - c.i); }
    mul(c) { return new Complex(this.r * c.r - this.i * c.i, this.r * c.i + this.i * c.r); }
    mulScalar(s) { return new Complex(this.r * s, this.i * s); }
    mag2() { return this.r * this.r + this.i * this.i; }
    conj() { return new Complex(this.r, -this.i); }
}

const I = new Complex(0, 1);
const One = new Complex(1, 0);
const Zero = new Complex(0, 0);
const SQRT2_INV = 1 / Math.sqrt(2);

// Application State
let alpha = new Complex(1, 0); // |0> component
let beta = new Complex(0, 0);  // |1> component

function updateStateDisplay() {
    const formatComplex = (c) => {
        let r = c.r.toFixed(2);
        let i = c.i.toFixed(2);
        if (Math.abs(c.r) < 0.01) r = "0.00";
        if (Math.abs(c.i) < 0.01) i = "0.00";
        if (r === "0.00" && i === "0.00") return "0";
        if (i === "0.00") return r;
        if (r === "0.00") return `${i}i`;
        return `${r} ${c.i >= 0 ? '+' : '-'} ${Math.abs(c.i).toFixed(2)}i`;
    };

    let aStr = formatComplex(alpha);
    let bStr = formatComplex(beta);

    let stateStr = '';
    if (aStr !== "0") stateStr += `${aStr}|0⟩`;
    if (bStr !== "0") {
        if (stateStr !== '') stateStr += ' + ';
        stateStr += `${bStr}|1⟩`;
    }
    if (stateStr === '') stateStr = '0';

    document.getElementById('state-vector').innerText = stateStr;
}

function getBlochVector(a, b) {
    // x = 2 Re(a* b)
    const x = 2 * (a.r * b.r + a.i * b.i);
    // y = 2 Im(a* b)
    const y = 2 * (a.r * b.i - a.i * b.r);
    // z = |a|^2 - |b|^2
    const z = a.mag2() - b.mag2();
    return new THREE.Vector3(x, y, z).normalize();
}

// Three.js Setup
const wrapper = document.getElementById('canvas-wrapper');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, wrapper.clientWidth / wrapper.clientHeight, 0.1, 100);
camera.position.set(3, 4, 2);
camera.up.set(0, 0, 1);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(wrapper.clientWidth, wrapper.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
wrapper.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 2;
controls.maxDistance = 10;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.0;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xffffff, 0.8);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// Bloch Sphere
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const sphereMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x1f6feb,
    transparent: true,
    opacity: 0.15,
    wireframe: false,
    roughness: 0.1,
    transmission: 0.9,
});
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
scene.add(sphere);

const wireframeMaterial = new THREE.MeshBasicMaterial({ color: 0x30363d, wireframe: true, transparent: true, opacity: 0.2 });
const wireframeSphere = new THREE.Mesh(sphereGeometry, wireframeMaterial);
scene.add(wireframeSphere);

// Axes
const createAxis = (color, endPoint) => {
    const points = [new THREE.Vector3(0, 0, 0), endPoint];
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineDashedMaterial({ color, dashSize: 0.05, gapSize: 0.05 });
    const line = new THREE.Line(geom, mat);
    line.computeLineDistances();
    return line;
};
scene.add(createAxis(0xff5555, new THREE.Vector3(1.2, 0, 0))); // X
scene.add(createAxis(0x55ff55, new THREE.Vector3(0, 1.2, 0))); // Y
scene.add(createAxis(0x5555ff, new THREE.Vector3(0, 0, 1.2))); // Z
scene.add(createAxis(0xff5555, new THREE.Vector3(-1.2, 0, 0))); // -X
scene.add(createAxis(0x55ff55, new THREE.Vector3(0, -1.2, 0))); // -Y
scene.add(createAxis(0x5555ff, new THREE.Vector3(0, 0, -1.2))); // -Z

// Axis Labels
const addLabel = (text, position, color = '#ffffff') => {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Add text shadow for clarity
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    ctx.fillText(text, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture, depthTest: false }); // Always visible
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.position.copy(position);
    sprite.scale.set(0.6, 0.6, 0.6);
    scene.add(sprite);
};
addLabel('X', new THREE.Vector3(1.4, 0, 0), '#ff5555');
addLabel('Y', new THREE.Vector3(0, 1.4, 0), '#55ff55');
addLabel('|0⟩ (Z)', new THREE.Vector3(0, 0, 1.4), '#88aaff');
addLabel('|1⟩ (-Z)', new THREE.Vector3(0, 0, -1.4), '#88aaff');

// State Vector Arrow
let arrowDir = getBlochVector(alpha, beta);
const origin = new THREE.Vector3(0, 0, 0);
const arrowHelper = new THREE.ArrowHelper(arrowDir, origin, 1, 0x58a6ff, 0.15, 0.1);
scene.add(arrowHelper);

// Equator Circle
const equatorGeom = new THREE.BufferGeometry().setFromPoints(
    new THREE.Path().absarc(0, 0, 1, 0, Math.PI * 2).getSpacedPoints(64)
);
const equatorMat = new THREE.LineBasicMaterial({ color: 0x8b949e, transparent: true, opacity: 0.5 });
const equator = new THREE.Line(equatorGeom, equatorMat);
scene.add(equator);

// Animation State
let animating = false;
let startVector = new THREE.Vector3();
let targetVector = new THREE.Vector3();
let animationProgress = 0;

const gateDescriptions = {
    'X': { name: 'Pauli-X Gate', desc: 'Acts as a quantum NOT gate. It flips the state of a qubit from |0⟩ to |1⟩ and vice versa by rotating the Bloch sphere by 180° around the X-axis.' },
    'Y': { name: 'Pauli-Y Gate', desc: 'Rotates the Bloch sphere by 180° around the Y-axis. It adds a phase shift along with flipping the qubit state.' },
    'Z': { name: 'Pauli-Z Gate', desc: 'Acts as a phase flip gate. It leaves |0⟩ unchanged but flips the sign of |1⟩ by rotating the sphere 180° around the Z-axis.' },
    'H': { name: 'Hadamard Gate (H)', desc: 'Creates superposition. It transforms the basis states |0⟩ and |1⟩ into equal superpositions of both by rotating 180° around an axis diagonally between X and Z.' },
    'S': { name: 'Phase Gate (S)', desc: 'Applies a 90° (π/2) rotation around the Z-axis. It adds a phase shift to the |1⟩ state without affecting probability amplitudes.' },
    'T': { name: 'T Gate (T)', desc: 'Applies a 45° (π/4) rotation around the Z-axis. Also known as the π/8 gate, used to create complex quantum states.' },
    'RESET': { name: 'Reset to |0⟩', desc: 'Resets the quantum bit back to its initial ground state, |0⟩.' }
};

// Apply Gates
function applyGate(gate) {
    if (animating) return;

    let newA, newB;

    switch (gate) {
        case 'X':
            newA = new Complex(beta.r, beta.i);
            newB = new Complex(alpha.r, alpha.i);
            break;
        case 'Y':
            newA = new Complex(beta.i, -beta.r);
            newB = new Complex(-alpha.i, alpha.r);
            break;
        case 'Z':
            newA = new Complex(alpha.r, alpha.i);
            newB = new Complex(-beta.r, -beta.i);
            break;
        case 'H':
            newA = alpha.add(beta).mulScalar(SQRT2_INV);
            newB = alpha.sub(beta).mulScalar(SQRT2_INV);
            break;
        case 'S':
            newA = new Complex(alpha.r, alpha.i);
            newB = new Complex(-beta.i, beta.r); // i * beta
            break;
        case 'T':
            newA = new Complex(alpha.r, alpha.i);
            // e^(i*pi/4) * beta = (1+i)/sqrt(2) * beta
            const tPhase = new Complex(SQRT2_INV, SQRT2_INV);
            newB = tPhase.mul(beta);
            break;
        case 'RESET':
            newA = new Complex(1, 0);
            newB = new Complex(0, 0);
            const thetaInput = document.getElementById('theta-input');
            const phiInput = document.getElementById('phi-input');
            if (thetaInput) thetaInput.value = 0;
            if (phiInput) phiInput.value = 0;
            if (document.getElementById('alpha-r')) {
                document.getElementById('alpha-r').value = 1;
                document.getElementById('alpha-i').value = 0;
                document.getElementById('beta-r').value = 0;
                document.getElementById('beta-i').value = 0;
            }
            break;
    }

    // Normalize to prevent drift
    const mag = Math.sqrt(newA.mag2() + newB.mag2());
    alpha = newA.mulScalar(1 / mag);
    beta = newB.mulScalar(1 / mag);

    startVector.copy(arrowDir);
    targetVector.copy(getBlochVector(alpha, beta));

    // Check if vectors are antiparallel
    if (startVector.dot(targetVector) < -0.999) {
        // Find a perpendicular vector to rotate around instead of straightforward slerp issue
        let ortho = new THREE.Vector3(1, 0, 0);
        if (Math.abs(startVector.x) > 0.9) ortho.set(0, 1, 0);
        ortho.cross(startVector).normalize();
        // Just wiggle it slightly to avoid NaN in slerp
        startVector.addScaledVector(ortho, 0.01).normalize();
    }

    updateStateDisplay();

    // Update gate description
    const infoPanel = document.getElementById('gate-info-panel');
    if (gateDescriptions[gate] && infoPanel) {
        document.getElementById('gate-name').innerText = gateDescriptions[gate].name;
        document.getElementById('gate-desc').innerText = gateDescriptions[gate].desc;
        infoPanel.classList.remove('hidden');
    }

    animating = true;
    animationProgress = 0;
}

// Bind Buttons
document.querySelectorAll('.gate-btn').forEach(btn => {
    if (btn.id === 'set-angle-btn' || btn.id === 'set-amp-btn') return;
    btn.addEventListener('click', () => {
        applyGate(btn.dataset.gate);
    });
});

const applyStateChange = (newA, newB, desc) => {
    alpha = newA;
    beta = newB;
    
    startVector.copy(arrowDir);
    targetVector.copy(getBlochVector(alpha, beta));
    
    if (startVector.dot(targetVector) < -0.999) {
        let ortho = new THREE.Vector3(1, 0, 0);
        if (Math.abs(startVector.x) > 0.9) ortho.set(0, 1, 0);
        ortho.cross(startVector).normalize();
        startVector.addScaledVector(ortho, 0.01).normalize();
    }
    
    updateStateDisplay();
    
    const infoPanel = document.getElementById('gate-info-panel');
    if (infoPanel) {
        document.getElementById('gate-name').innerText = 'Initial State Set';
        document.getElementById('gate-desc').innerText = desc;
        infoPanel.classList.remove('hidden');
    }
    
    animating = true;
    animationProgress = 0;
};

document.getElementById('set-angle-btn').addEventListener('click', () => {
    if (animating) return;
    
    const thetaDeg = parseFloat(document.getElementById('theta-input').value) || 0;
    const phiDeg = parseFloat(document.getElementById('phi-input').value) || 0;
    
    const thetaD = Math.max(0, Math.min(360, thetaDeg));
    const phiD = Math.max(0, Math.min(360, phiDeg));

    document.getElementById('theta-input').value = thetaD;
    document.getElementById('phi-input').value = phiD;
    
    const theta = thetaD * Math.PI / 180;
    const phi = phiD * Math.PI / 180;
    
    const newA = new Complex(Math.cos(theta / 2), 0);
    const sinTheta2 = Math.sin(theta / 2);
    const newB = new Complex(Math.cos(phi) * sinTheta2, Math.sin(phi) * sinTheta2);
    
    // Update amplitude inputs
    document.getElementById('alpha-r').value = newA.r.toFixed(2);
    document.getElementById('alpha-i').value = newA.i.toFixed(2);
    document.getElementById('beta-r').value = newB.r.toFixed(2);
    document.getElementById('beta-i').value = newB.i.toFixed(2);

    applyStateChange(newA, newB, `State explicitly set to θ=${thetaD}°, φ=${phiD}°.`);
});

document.getElementById('set-amp-btn').addEventListener('click', () => {
    if (animating) return;
    
    let ar = parseFloat(document.getElementById('alpha-r').value) || 0;
    let ai = parseFloat(document.getElementById('alpha-i').value) || 0;
    let br = parseFloat(document.getElementById('beta-r').value) || 0;
    let bi = parseFloat(document.getElementById('beta-i').value) || 0;
    
    ar = Math.max(-1, Math.min(1, ar));
    ai = Math.max(-1, Math.min(1, ai));
    br = Math.max(-1, Math.min(1, br));
    bi = Math.max(-1, Math.min(1, bi));
    
    let newA = new Complex(ar, ai);
    let newB = new Complex(br, bi);
    
    const mag = Math.sqrt(newA.mag2() + newB.mag2());
    if (mag > 0.0001) {
        newA = newA.mulScalar(1 / mag);
        newB = newB.mulScalar(1 / mag);
    } else {
        newA = new Complex(1, 0);
        newB = new Complex(0, 0);
    }
    
    document.getElementById('alpha-r').value = newA.r.toFixed(2);
    document.getElementById('alpha-i').value = newA.i.toFixed(2);
    document.getElementById('beta-r').value = newB.r.toFixed(2);
    document.getElementById('beta-i').value = newB.i.toFixed(2);
    
    // Convert to theta and phi to update angle inputs
    let phaseA = Math.atan2(newA.i, newA.r);
    let rotA = newA.mul(new Complex(Math.cos(-phaseA), Math.sin(-phaseA)));
    let rotB = newB.mul(new Complex(Math.cos(-phaseA), Math.sin(-phaseA)));
    
    let cosTheta2 = Math.min(1, Math.max(0, rotA.r)); 
    let theta = 2 * Math.acos(cosTheta2);
    let phi = Math.atan2(rotB.i, rotB.r);
    if (phi < 0) phi += 2 * Math.PI;
    
    document.getElementById('theta-input').value = (theta * 180 / Math.PI).toFixed(1);
    document.getElementById('phi-input').value = (phi * 180 / Math.PI).toFixed(1);

    applyStateChange(newA, newB, `State set from amplitudes. Normalized values applied.`);
});

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = wrapper.clientWidth / wrapper.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(wrapper.clientWidth, wrapper.clientHeight);
});

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    if (animating) {
        animationProgress += 0.012; // animation speed (slower)
        if (animationProgress >= 1) {
            animating = false;
            arrowDir.copy(targetVector);
        } else {
            // Spherical linear interpolation for smooth rotation on the sphere
            arrowDir.copy(startVector).lerp(targetVector, animationProgress).normalize();
        }
        arrowHelper.setDirection(arrowDir);
    }

    controls.update();
    renderer.render(scene, camera);
}

// Init
updateStateDisplay();
animate();