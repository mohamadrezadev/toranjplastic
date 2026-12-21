import { Readable } from 'node:stream';
import type { Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { PublicMediaController } from './public-media.controller.js';
import type { MediaService } from './media.service.js';

describe('PublicMediaController', () => {
  it('sets X-Robots-Tag: noindex, nofollow on public media variant responses', async () => {
    const publicVariant = vi.fn().mockResolvedValue({
      etag: 'abc123',
      stream: Readable.from([Buffer.from('webp')]),
    });
    const controller = new PublicMediaController({
      publicVariant,
    } as unknown as MediaService);
    const setHeader = vi.fn();
    const response = { setHeader } as unknown as Response;

    await controller.variant(
      { id: 'media-1', variant: 'detail' },
      response,
    );

    expect(setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff');
    expect(setHeader).toHaveBeenCalledWith('X-Robots-Tag', 'noindex, nofollow');
  });
});
