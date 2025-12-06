// Track which keys are currently pressed
const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    space: false,
    pause: false,
    mute: false
};

// Track single-press keys (for actions that shouldn't repeat)
const keysPressed = {
    space: false,
    pause: false,
    mute: false
};

function handleKeyDown(e) {
    switch (e.code) {
        case 'ArrowLeft':
            keys.left = true;
            break;
        case 'ArrowRight':
            keys.right = true;
            break;
        case 'ArrowUp':
            keys.up = true;
            break;
        case 'ArrowDown':
            keys.down = true;
            break;
        case 'Space':
            if (!keys.space) {
                keysPressed.space = true;
            }
            keys.space = true;
            e.preventDefault();
            break;
        case 'KeyP':
            if (!keys.pause) {
                keysPressed.pause = true;
            }
            keys.pause = true;
            break;
        case 'KeyM':
            if (!keys.mute) {
                keysPressed.mute = true;
            }
            keys.mute = true;
            break;
    }
}

function handleKeyUp(e) {
    switch (e.code) {
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case 'ArrowUp':
            keys.up = false;
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case 'Space':
            keys.space = false;
            break;
        case 'KeyP':
            keys.pause = false;
            break;
        case 'KeyM':
            keys.mute = false;
            break;
    }
}

export function initInput() {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
}

export function getKeys() {
    return keys;
}

export function consumeKeyPress(key) {
    const wasPressed = keysPressed[key];
    keysPressed[key] = false;
    return wasPressed;
}
