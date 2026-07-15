(function () {
    function buildImageKeyBytes(key) {
        const normalized = String(key || 'zcrypt-image-key');
        const bytes = [];

        for (let i = 0; i < normalized.length; i++) {
            bytes.push(normalized.charCodeAt(i));
        }

        while (bytes.length < 64) {
            bytes.push((bytes.length * 29 + 17) & 255);
        }

        return bytes;
    }

    function generateRandomImageKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let key = '';
        const length = 100;
        const randomValues = new Uint32Array(length);
        window.crypto.getRandomValues(randomValues);
        for (let i = 0; i < length; i++) {
            key += chars[randomValues[i] % chars.length];
        }
        return key;
    }

    function transformByte(value, state, keyByte, round, pixel, channel, mode) {
        const delta = (state + keyByte + round + pixel + channel + 1) & 255;
        const nextState = (state + delta + keyByte + 3) & 255;
        const transformedValue = mode === 'encrypt'
            ? (value + delta) & 255
            : (value - delta + 256) & 255;

        return {
            value: transformedValue,
            state: nextState
        };
    }

    function transformImageData(imageData, key, mode = 'encrypt', steps = 50) {
        const data = imageData.data;
        const result = new Uint8ClampedArray(data);
        const keyBytes = buildImageKeyBytes(key);
        const width = imageData.width;
        const height = imageData.height;
        const totalPixels = width * height;
        const rounds = Math.max(1, Number(steps) || 50);

        for (let round = 0; round < rounds; round++) {
            let state = (keyBytes[round % keyBytes.length] + round * 17 + width + height) & 255;

            for (let pixel = 0; pixel < totalPixels; pixel++) {
                const baseIndex = pixel * 4;

                for (let channel = 0; channel < 3; channel++) {
                    const index = baseIndex + channel;
                    const keyByte = keyBytes[(index + round + state) % keyBytes.length];
                    const transformed = transformByte(result[index], state, keyByte, round, pixel, channel, mode);
                    result[index] = transformed.value;
                    state = transformed.state;
                }

                result[baseIndex + 3] = 255;
            }
        }

        return new ImageData(result, width, height);
    }

    window.ZCryptImageCrypto = {
        buildImageKeyBytes,
        generateRandomImageKey,
        transformImageData
    };
})();
