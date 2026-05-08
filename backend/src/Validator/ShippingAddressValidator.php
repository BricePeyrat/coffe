<?php

declare(strict_types=1);

namespace App\Validator;

/**
 * Validate the shape of a shipping/billing address payload before it gets
 * json_encoded into Order.shipping_address / billing_address.
 *
 * The DB stores it as TEXT JSON for legacy reasons; this guard ensures we
 * don't persist arbitrary client input there.
 */
final class ShippingAddressValidator
{
    /** @var string[] */
    private const REQUIRED_FIELDS = ['firstname', 'lastname', 'address', 'city', 'zipCode', 'country', 'email'];

    private const MAX_LEN = 255;

    /**
     * @return string[] error messages — empty array means valid.
     */
    public static function validate(mixed $address): array
    {
        $errors = [];

        if (!is_array($address)) {
            return ['shippingAddress must be an object'];
        }

        foreach (self::REQUIRED_FIELDS as $field) {
            $value = $address[$field] ?? null;
            if (!is_string($value) || trim($value) === '') {
                $errors[] = sprintf('%s is required', $field);
                continue;
            }
            if (mb_strlen($value) > self::MAX_LEN) {
                $errors[] = sprintf('%s exceeds %d characters', $field, self::MAX_LEN);
            }
        }

        if (isset($address['email']) && is_string($address['email'])
            && !filter_var($address['email'], FILTER_VALIDATE_EMAIL)) {
            $errors[] = 'email is invalid';
        }

        // Optional fields with format constraints
        if (isset($address['zipCode']) && is_string($address['zipCode'])
            && !preg_match('/^[A-Za-z0-9 \-]{2,12}$/', $address['zipCode'])) {
            $errors[] = 'zipCode is invalid';
        }

        return $errors;
    }
}
