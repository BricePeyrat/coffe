<?php

declare(strict_types=1);

namespace App\Http;

use Symfony\Component\HttpFoundation\Exception\BadRequestException;
use Symfony\Component\HttpFoundation\Request;

/**
 * Decode a request body as JSON object. Throws BadRequestException on malformed
 * input, which the framework converts to HTTP 400.
 */
final class JsonRequestParser
{
    /**
     * @return array<string, mixed>
     */
    public static function decode(Request $request): array
    {
        $raw = $request->getContent();
        if ($raw === '') {
            throw new BadRequestException('Request body is empty');
        }

        try {
            $data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $e) {
            throw new BadRequestException('Invalid JSON: ' . $e->getMessage());
        }

        if (!is_array($data)) {
            throw new BadRequestException('JSON body must be an object');
        }

        return $data;
    }
}
