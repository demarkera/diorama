import { expect, it } from 'vitest';
import { isSoftware } from '../src/stage/device.js';

it('knows a browser without a graphics card by the name it gives, and takes no real card for one', () => {
  const none = ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', 'llvmpipe (LLVM 15.0.7, 256 bits)', 'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)'];
  const cards = ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'Apple GPU', 'Adreno (TM) 740', 'Mali-G78', 'WebKit WebGL'];
  expect(none.map(isSoftware)).toEqual([true, true, true]);
  expect(cards.filter(isSoftware)).toEqual([]);
});
